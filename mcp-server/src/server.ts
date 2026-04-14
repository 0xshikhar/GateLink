import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { decodeEventLog } from "viem";

import {
  abi,
  auditGetSchema,
  auditGetShape,
  auditListSchema,
  auditListShape,
  deployment,
  eventNames,
  getPolicyGateAddress,
  getRegistryAddress,
  getWalletClient,
  policyConfigSchema,
  policyConfigShape,
  policyListSchema,
  policyListShape,
  policyLookupSchema,
  policyLookupShape,
  publicClient,
  validateActionSchema,
  validateActionShape,
} from "./contracts";
import { formatPolicy, stringify } from "./format";
import { env } from "./env";

const LOG_CHUNK_SIZE = BigInt(100);
const LOG_BATCH_SIZE = 24;
const DEFAULT_START_BLOCK = BigInt(27660807);

function getScanStartBlock() {
  const rawStartBlock = env.START_BLOCK;
  return Number.isFinite(rawStartBlock) && rawStartBlock > 0 ? BigInt(rawStartBlock) : DEFAULT_START_BLOCK;
}

export const registryToolNames = [
  "policy_get",
  "policy_list",
  "policy_validate",
  "policy_create",
  "policy_update",
  "policy_pause",
  "policy_revoke",
  "audit_list",
  "audit_get",
  "registry_status",
] as const;

type PolicyRecord = Awaited<ReturnType<typeof readPolicy>>;

async function getChunkedContractEvents(
  params: Parameters<typeof publicClient.getContractEvents>[0] & {
    direction?: "forward" | "backward";
    stopAfter?: number;
  }
) {
  const latestBlock = await publicClient.getBlockNumber();
  const fromBlock = typeof params.fromBlock === "bigint" ? params.fromBlock : getScanStartBlock();
  const events: any[] = [];
  const ranges: Array<{ fromBlock: bigint; toBlock: bigint }> = [];

  if (params.direction === "backward") {
    for (let end = latestBlock; end >= fromBlock; end -= LOG_CHUNK_SIZE) {
      const start = end >= fromBlock + LOG_CHUNK_SIZE - BigInt(1) ? end - LOG_CHUNK_SIZE + BigInt(1) : fromBlock;
      ranges.push({ fromBlock: start, toBlock: end });

      if (start === fromBlock) {
        break;
      }
    }

    for (let index = 0; index < ranges.length; index += LOG_BATCH_SIZE) {
      const batch = ranges.slice(index, index + LOG_BATCH_SIZE);
      const batchEvents = await Promise.all(
        batch.map((range) =>
          publicClient.getContractEvents({
            ...(params as any),
            fromBlock: range.fromBlock,
            toBlock: range.toBlock,
          })
        )
      );

      for (const chunk of batchEvents) {
        events.push(...chunk);
      }

      if (params.stopAfter && events.length >= params.stopAfter) {
        break;
      }
    }

    return events;
  }

  for (let start = fromBlock; start <= latestBlock; start += LOG_CHUNK_SIZE) {
    const end = start + LOG_CHUNK_SIZE - BigInt(1) > latestBlock ? latestBlock : start + LOG_CHUNK_SIZE - BigInt(1);
    ranges.push({ fromBlock: start, toBlock: end });
  }

  for (let index = 0; index < ranges.length; index += LOG_BATCH_SIZE) {
    const batch = ranges.slice(index, index + LOG_BATCH_SIZE);
    const batchEvents = await Promise.all(
      batch.map((range) =>
        publicClient.getContractEvents({
          ...(params as any),
          fromBlock: range.fromBlock,
          toBlock: range.toBlock,
        })
      )
    );

    for (const chunk of batchEvents) {
      events.push(...chunk);
    }
  }

  return events;
}

async function readPolicy(agentWallet: `0x${string}`) {
  try {
    const policy = (await publicClient.readContract({
      address: getRegistryAddress(),
      abi,
      functionName: "getPolicy",
      args: [agentWallet],
    })) as any;

    return policy as {
      owner: `0x${string}`;
      agentWallet: `0x${string}`;
      tokenAllowlist: `0x${string}`[];
      protocolAllowlist: `0x${string}`[];
      allowedActions: `0x${string}`[];
      maxAmountPerTx: bigint;
      dailySpendCap: bigint;
      currentDaySpend: bigint;
      lastResetDay: bigint;
      validUntil: bigint;
      subDelegationAllowed: boolean;
      active: boolean;
      exists: boolean;
    };
  } catch {
    return null;
  }
}

async function listPolicies(owner: `0x${string}`, limit: number) {
  const events = await getChunkedContractEvents({
    address: getRegistryAddress(),
    abi,
    eventName: eventNames.policyCreated,
    args: { owner },
    direction: "backward",
    stopAfter: limit,
  });

  const agentWallets = Array.from(
    new Set(
      events
        .sort((a, b) => Number(b.blockNumber - a.blockNumber) || Number(b.logIndex - a.logIndex))
        .map((event: any) => event.args.agentWallet)
    )
  ).slice(0, limit);
  const policies = await Promise.all(
    agentWallets.map(async (agentWallet) => {
      const policy = await readPolicy(agentWallet as `0x${string}`);
      if (!policy) return null;
      return {
        agentWallet,
        active: policy.active,
        exists: policy.exists,
        owner: policy.owner,
        validUntil: policy.validUntil.toString(),
      };
    })
  );

  return stringify({
    owner,
    count: policies.filter(Boolean).length,
    policies: policies.filter(Boolean),
  });
}

async function listAudit(agentWallet: `0x${string}` | undefined, limit: number) {
  const [validated, blocked] = await Promise.all([
    getChunkedContractEvents({
      address: getRegistryAddress(),
      abi,
      eventName: eventNames.actionValidated,
      args: agentWallet ? { agentWallet } : undefined,
      direction: "backward",
      stopAfter: limit,
    }),
    getChunkedContractEvents({
      address: getRegistryAddress(),
      abi,
      eventName: eventNames.actionBlocked,
      args: agentWallet ? { agentWallet } : undefined,
      direction: "backward",
      stopAfter: limit,
    }),
  ]);

  const merged = [...validated, ...blocked]
    .sort((a, b) => Number(a.blockNumber - b.blockNumber) || Number(a.logIndex - b.logIndex))
    .slice(-limit)
    .map((event: any) => ({
      event: event.eventName,
      agentWallet: event.args.agentWallet,
      actionHash: event.args.actionHash,
      amount: "amount" in event.args ? String(event.args.amount) : undefined,
      reason: "reason" in event.args ? event.args.reason : undefined,
      txHash: event.transactionHash,
      blockNumber: event.blockNumber?.toString(),
    }));

  return stringify({
    registry: getRegistryAddress(),
    count: merged.length,
    events: merged,
  });
}

async function getAuditByTxHash(txHash: `0x${string}`) {
  const receipt = await publicClient.getTransactionReceipt({ hash: txHash });
  const decodedLogs = receipt.logs
    .filter((log) => log.address.toLowerCase() === getRegistryAddress().toLowerCase())
    .map((log) => {
      try {
        const decoded = decodeEventLog({
          abi,
          data: log.data,
          topics: log.topics,
        });
        return {
          eventName: decoded.eventName,
          args: decoded.args,
        };
      } catch {
        return null;
      }
    })
    .filter(Boolean);

  return stringify({
    txHash,
    status: receipt.status,
    blockNumber: receipt.blockNumber.toString(),
    gasUsed: receipt.gasUsed.toString(),
    events: decodedLogs,
  });
}

async function writePolicy(
  method: "createPolicy" | "updatePolicy",
  input: z.infer<typeof policyConfigSchema>
) {
  const walletClient = getWalletClient();
  const hash = await walletClient.writeContract({
    address: getRegistryAddress(),
    abi,
    functionName: method,
    account: walletClient.account,
    args: [
      {
        agentWallet: input.agentWallet,
        tokenAllowlist: input.tokenAllowlist,
        protocolAllowlist: input.protocolAllowlist,
        allowedActions: input.allowedActions as `0x${string}`[],
        maxAmountPerTx: input.maxAmountPerTx,
        dailySpendCap: input.dailySpendCap,
        validUntil: input.validUntil,
        subDelegationAllowed: input.subDelegationAllowed,
      },
    ],
  });

  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  const decodedPolicyEvent = receipt.logs
    .filter((log) => log.address.toLowerCase() === getRegistryAddress().toLowerCase())
    .map((log) => {
      try {
        return decodeEventLog({
          abi,
          data: log.data,
          topics: log.topics,
        });
      } catch {
        return null;
      }
    })
    .find((event) => event && (event.eventName === eventNames.policyCreated || event.eventName === eventNames.policyUpdated)) as
    | { eventName: string; args: { policyId?: `0x${string}` } }
    | undefined;

  return stringify({
    transactionHash: hash,
    status: receipt.status,
    policyId: decodedPolicyEvent?.args?.policyId,
    agentWallet: input.agentWallet,
    registry: getRegistryAddress(),
    policyGate: getPolicyGateAddress(),
  });
}

async function writeSingleAction(method: "pausePolicy" | "revokePolicy", agentWallet: `0x${string}`) {
  const walletClient = getWalletClient();
  const hash = await walletClient.writeContract({
    address: getRegistryAddress(),
    abi,
    functionName: method,
    account: walletClient.account,
    args: [agentWallet],
  });

  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  const decodedPolicyEvent = receipt.logs
    .filter((log) => log.address.toLowerCase() === getRegistryAddress().toLowerCase())
    .map((log) => {
      try {
        return decodeEventLog({
          abi,
          data: log.data,
          topics: log.topics,
        });
      } catch {
        return null;
      }
    })
    .find((event) => event && (event.eventName === eventNames.policyPaused || event.eventName === eventNames.policyRevoked)) as
    | { eventName: string; args: { policyId?: `0x${string}` } }
    | undefined;

  return stringify({
    transactionHash: hash,
    status: receipt.status,
    policyId: decodedPolicyEvent?.args?.policyId,
    agentWallet,
    registry: getRegistryAddress(),
    policyGate: getPolicyGateAddress(),
  });
}

export function createRegistryMcpServer() {
  const server = new McpServer({
    name: "agent-delegation-registry-mcp",
    version: "0.1.0",
  });

  server.tool(
    "policy_get",
    "Fetch the full policy for one agent wallet.",
    policyLookupShape,
    async (args) => {
      const input = policyLookupSchema.parse(args);
      const policy = await readPolicy(input.agentWallet as `0x${string}`);

      if (!policy) {
        return {
          content: [
            {
              type: "text",
              text: stringify({
                exists: false,
                agentWallet: input.agentWallet,
                registry: getRegistryAddress(),
                policyGate: getPolicyGateAddress(),
              }),
            },
          ],
        };
      }

      const allowance = (await publicClient.readContract({
        address: getRegistryAddress(),
        abi,
        functionName: "getRemainingAllowance",
        args: [input.agentWallet as `0x${string}`],
      })) as readonly [bigint, bigint];

      return {
        content: [
          {
            type: "text",
            text: formatPolicy(policy, {
              registry: getRegistryAddress(),
              policyGate: getPolicyGateAddress(),
              remainingDailyAllowance: allowance[0].toString(),
              remainingTxAllowance: allowance[1].toString(),
            }),
          },
        ],
      };
    }
  );

  server.tool(
    "policy_list",
    "List policies created by an owner wallet.",
    policyListShape,
    async (args) => ({
      content: [
        {
          type: "text",
          text: await listPolicies(
            policyListSchema.parse(args).owner as `0x${string}`,
            policyListSchema.parse(args).limit
          ),
        },
      ],
    })
  );

  server.tool(
    "policy_validate",
    "Preview whether an action would be approved by the registry.",
    validateActionShape,
    async (args) => {
      const input = validateActionSchema.parse(args);
      const result = (await publicClient.readContract({
        address: getRegistryAddress(),
        abi,
        functionName: "validateAction",
        args: [
          input.agentWallet,
          input.token,
          input.target,
          input.actionSelector as `0x${string}`,
          input.amount,
        ],
      })) as readonly [boolean, string, bigint, bigint];

      return {
        content: [
          {
            type: "text",
            text: stringify({
              approved: result[0],
              reason: result[1],
              remainingDailyAllowance: result[2].toString(),
              remainingTxAllowance: result[3].toString(),
              registry: getRegistryAddress(),
              policyGate: getPolicyGateAddress(),
            }),
          },
        ],
      };
    }
  );

  server.tool(
    "policy_create",
    "Create a delegation policy onchain.",
    policyConfigShape,
    async (args) => ({
      content: [
        {
          type: "text",
          text: await writePolicy("createPolicy", policyConfigSchema.parse(args)),
        },
      ],
    })
  );

  server.tool(
    "policy_update",
    "Update an existing delegation policy onchain.",
    policyConfigShape,
    async (args) => ({
      content: [
        {
          type: "text",
          text: await writePolicy("updatePolicy", policyConfigSchema.parse(args)),
        },
      ],
    })
  );

  server.tool(
    "policy_pause",
    "Pause an existing delegation policy.",
    policyLookupShape,
    async (args) => ({
      content: [
        {
          type: "text",
          text: await writeSingleAction("pausePolicy", policyLookupSchema.parse(args).agentWallet as `0x${string}`),
        },
      ],
    })
  );

  server.tool(
    "policy_revoke",
    "Revoke an existing delegation policy.",
    policyLookupShape,
    async (args) => ({
      content: [
        {
          type: "text",
          text: await writeSingleAction("revokePolicy", policyLookupSchema.parse(args).agentWallet as `0x${string}`),
        },
      ],
    })
  );

  server.tool(
    "audit_list",
    "List recent approval and block events from the registry.",
    auditListShape,
    async (args) => ({
      content: [
        {
          type: "text",
          text: await listAudit(
            auditListSchema.parse(args).agentWallet as `0x${string}` | undefined,
            auditListSchema.parse(args).limit
          ),
        },
      ],
    })
  );

  server.tool(
    "audit_get",
    "Inspect registry events contained in a transaction receipt.",
    auditGetShape,
    async (args) => ({
      content: [
        {
          type: "text",
          text: await getAuditByTxHash(auditGetSchema.parse(args).txHash as `0x${string}`),
        },
      ],
    })
  );

  server.tool(
    "registry_status",
    "Return the current registry and PolicyGate addresses for the active deployment.",
    {},
    async () => ({
      content: [
        {
          type: "text",
          text: stringify({
            registry: getRegistryAddress(),
            policyGate: getPolicyGateAddress(),
            chainId: env.CHAIN_ID,
            deployment: deployment,
          }),
        },
      ],
    })
  );

  return server;
}
