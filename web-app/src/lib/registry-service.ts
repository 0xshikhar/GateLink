import { createPublicClient, http, type Address, type Hex } from "viem";

import deployment from "../deployments/xlayerTestnet.json";

import { contractABIs, contractAddresses } from "./contracts";
import { xLayerTestnet } from "./customChain";

const rpcUrl = xLayerTestnet.rpcUrls.default.http[0] ?? "https://xlayertestrpc.okx.com/terigon";

const publicClient = createPublicClient({
  chain: xLayerTestnet,
  transport: http(rpcUrl),
});

const LOG_CHUNK_SIZE = BigInt(100);

type RawPolicy = {
  owner: Address;
  agentWallet: Address;
  tokenAllowlist: Address[];
  protocolAllowlist: Address[];
  allowedActions: Hex[];
  maxAmountPerTx: bigint;
  dailySpendCap: bigint;
  currentDaySpend: bigint;
  lastResetDay: bigint;
  validUntil: bigint;
  subDelegationAllowed: boolean;
  active: boolean;
  exists: boolean;
};

export type PolicySummary = {
  owner: Address;
  agentWallet: Address;
  tokenAllowlist: Address[];
  protocolAllowlist: Address[];
  maxAmountPerTx: string;
  dailySpendCap: string;
  currentDaySpend: string;
  lastResetDay: string;
  allowedActions: Hex[];
  validUntil: string;
  subDelegationAllowed: boolean;
  active: boolean;
  exists: boolean;
  tokenLabels: string[];
  protocolLabels: string[];
};

export type AuditEvent = {
  event: string;
  agentWallet?: Address;
  owner?: Address;
  actionHash?: Hex;
  reason?: string;
  amount?: string;
  txHash: Hex;
  blockNumber: string;
  timestamp?: string;
};

function shorten(address: string) {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

function labelForAddress(address: string) {
  if (address.toLowerCase() === deployment.mockUSDC.toLowerCase()) {
    return "MockUSDC";
  }

  if (address.toLowerCase() === deployment.mockProtocol.toLowerCase()) {
    return "MockProtocol";
  }

  return shorten(address);
}

async function getChunkedContractEvents<TEventName extends string>(params: {
  address: Address;
  abi: typeof contractABIs.delegationRegistry;
  eventName: TEventName;
  args?: Record<string, Address | undefined>;
  fromBlock?: bigint;
  toBlock?: bigint | "latest";
}) {
  const latestBlock =
    params.toBlock === "latest"
      ? await publicClient.getBlockNumber()
      : typeof params.toBlock === "bigint"
        ? params.toBlock
        : await publicClient.getBlockNumber();

  const fromBlock = params.fromBlock ?? BigInt(0);
  const events: any[] = [];

  for (let start = fromBlock; start <= latestBlock; start += LOG_CHUNK_SIZE) {
    const end = start + LOG_CHUNK_SIZE - BigInt(1) > latestBlock ? latestBlock : start + LOG_CHUNK_SIZE - BigInt(1);
    const chunk = await publicClient.getContractEvents({
      address: params.address,
      abi: params.abi,
      eventName: params.eventName,
      args: params.args as any,
      fromBlock: start,
      toBlock: end,
    });
    events.push(...chunk);
  }

  return events;
}

function formatPolicy(policy: RawPolicy): PolicySummary {
  return {
    ...policy,
    maxAmountPerTx: policy.maxAmountPerTx.toString(),
    dailySpendCap: policy.dailySpendCap.toString(),
    currentDaySpend: policy.currentDaySpend.toString(),
    lastResetDay: policy.lastResetDay.toString(),
    validUntil: policy.validUntil.toString(),
    tokenLabels: policy.tokenAllowlist.map(labelForAddress),
    protocolLabels: policy.protocolAllowlist.map(labelForAddress),
  };
}

export async function getPoliciesForOwner(owner: Address): Promise<PolicySummary[]> {
  const createdEvents = await getChunkedContractEvents({
    address: contractAddresses.delegationRegistry as Address,
    abi: contractABIs.delegationRegistry,
    eventName: "PolicyCreated",
    args: { owner },
  });

  const agentWallets = Array.from(
    new Set(createdEvents.map((event) => (event as any).args.agentWallet as Address))
  );

  const policies = await Promise.all(
    agentWallets.map(async (agentWallet) => {
      try {
        const policy = (await publicClient.readContract({
          address: contractAddresses.delegationRegistry as Address,
          abi: contractABIs.delegationRegistry,
          functionName: "getPolicy",
          args: [agentWallet as Address],
        })) as RawPolicy;

        if (policy.owner.toLowerCase() !== owner.toLowerCase()) {
          return null;
        }

        return formatPolicy(policy);
      } catch {
        return null;
      }
    })
  );

  return policies.filter((policy): policy is PolicySummary => Boolean(policy));
}

export async function getAuditTrail(agentWallet?: Address, limit = 20): Promise<AuditEvent[]> {
  const [created, updated, paused, revoked, validated, blocked, reset] = await Promise.all([
    getChunkedContractEvents({
      address: contractAddresses.delegationRegistry as Address,
      abi: contractABIs.delegationRegistry,
      eventName: "PolicyCreated",
      args: agentWallet ? { agentWallet } : undefined,
    }),
    getChunkedContractEvents({
      address: contractAddresses.delegationRegistry as Address,
      abi: contractABIs.delegationRegistry,
      eventName: "PolicyUpdated",
      args: agentWallet ? { agentWallet } : undefined,
    }),
    getChunkedContractEvents({
      address: contractAddresses.delegationRegistry as Address,
      abi: contractABIs.delegationRegistry,
      eventName: "PolicyPaused",
      args: agentWallet ? { agentWallet } : undefined,
    }),
    getChunkedContractEvents({
      address: contractAddresses.delegationRegistry as Address,
      abi: contractABIs.delegationRegistry,
      eventName: "PolicyRevoked",
      args: agentWallet ? { agentWallet } : undefined,
    }),
    getChunkedContractEvents({
      address: contractAddresses.delegationRegistry as Address,
      abi: contractABIs.delegationRegistry,
      eventName: "ActionValidated",
      args: agentWallet ? { agentWallet } : undefined,
    }),
    getChunkedContractEvents({
      address: contractAddresses.delegationRegistry as Address,
      abi: contractABIs.delegationRegistry,
      eventName: "ActionBlocked",
      args: agentWallet ? { agentWallet } : undefined,
    }),
    getChunkedContractEvents({
      address: contractAddresses.delegationRegistry as Address,
      abi: contractABIs.delegationRegistry,
      eventName: "DailyCapReset",
      args: agentWallet ? { agentWallet } : undefined,
    }),
  ]);

  const toEvent = (logs: readonly any[], event: string) =>
    logs.map((log: any) => ({
      event,
      agentWallet: "agentWallet" in log.args ? (log.args.agentWallet as Address | undefined) : undefined,
      owner: "owner" in log.args ? (log.args.owner as Address | undefined) : undefined,
      actionHash: "actionHash" in log.args ? (log.args.actionHash as Hex | undefined) : undefined,
      reason: "reason" in log.args ? (log.args.reason as string | undefined) : undefined,
      amount: "amount" in log.args ? String(log.args.amount) : undefined,
      txHash: log.transactionHash,
      blockNumber: log.blockNumber.toString(),
      logIndex: Number(log.logIndex),
    }));

  const events = [
    ...toEvent(created, "PolicyCreated"),
    ...toEvent(updated, "PolicyUpdated"),
    ...toEvent(paused, "PolicyPaused"),
    ...toEvent(revoked, "PolicyRevoked"),
    ...toEvent(validated, "ActionValidated"),
    ...toEvent(blocked, "ActionBlocked"),
    ...toEvent(reset, "DailyCapReset"),
  ]
    .sort((a, b) => Number(a.blockNumber - b.blockNumber) || Number(a.logIndex - b.logIndex))
    .slice(-limit)
    .map(({ event, agentWallet, owner, actionHash, reason, amount, txHash, blockNumber }) => ({
      event,
      agentWallet,
      owner,
      actionHash,
      reason,
      amount,
      txHash,
      blockNumber,
    }));

  return events;
}
