import { createPublicClient, http, type Address, type Hex } from "viem";

import deployment from "../deployments/xlayerTestnet.json";

import { contractABIs, contractAddresses } from "./contracts";
import { xLayerTestnet } from "./customChain";

const rpcUrl = xLayerTestnet.rpcUrls.default.http[0] ?? "https://testrpc.xlayer.tech/terigon";

const publicClient = createPublicClient({
  chain: xLayerTestnet,
  transport: http(rpcUrl),
});

type RawPolicy = {
  owner: Address;
  agentWallet: Address;
  tokenAllowlist: Address[];
  protocolAllowlist: Address[];
  maxAmountPerTx: bigint;
  dailySpendCap: bigint;
  currentDaySpend: bigint;
  lastResetTimestamp: bigint;
  allowedActions: Hex[];
  validUntil: bigint;
  subDelegationAllowed: boolean;
  active: boolean;
};

export type PolicySummary = {
  owner: Address;
  agentWallet: Address;
  tokenAllowlist: Address[];
  protocolAllowlist: Address[];
  maxAmountPerTx: string;
  dailySpendCap: string;
  currentDaySpend: string;
  lastResetTimestamp: string;
  allowedActions: Hex[];
  validUntil: string;
  subDelegationAllowed: boolean;
  active: boolean;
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

function formatPolicy(policy: RawPolicy): PolicySummary {
  return {
    ...policy,
    maxAmountPerTx: policy.maxAmountPerTx.toString(),
    dailySpendCap: policy.dailySpendCap.toString(),
    currentDaySpend: policy.currentDaySpend.toString(),
    lastResetTimestamp: policy.lastResetTimestamp.toString(),
    validUntil: policy.validUntil.toString(),
    tokenLabels: policy.tokenAllowlist.map(labelForAddress),
    protocolLabels: policy.protocolAllowlist.map(labelForAddress),
  };
}

export async function getPoliciesForOwner(owner: Address): Promise<PolicySummary[]> {
  const count = await publicClient.readContract({
    address: contractAddresses.delegationRegistry as Address,
    abi: contractABIs.delegationRegistry,
    functionName: "getPolicyCount",
    args: [owner],
  });

  const agentWallets = await Promise.all(
    Array.from({ length: Number(count) }, async (_, index) =>
      publicClient.readContract({
        address: contractAddresses.delegationRegistry as Address,
        abi: contractABIs.delegationRegistry,
        functionName: "getPolicyByIndex",
        args: [owner, BigInt(index)],
      })
    )
  );

  const policies = await Promise.all(
    agentWallets.map(async (agentWallet) => {
      const policy = (await publicClient.readContract({
        address: contractAddresses.delegationRegistry as Address,
        abi: contractABIs.delegationRegistry,
        functionName: "policies",
        args: [agentWallet as Address],
      })) as RawPolicy;

      return formatPolicy(policy);
    })
  );

  return policies.filter((policy) => policy.owner !== "0x0000000000000000000000000000000000000000");
}

export async function getAuditTrail(agentWallet?: Address, limit = 20): Promise<AuditEvent[]> {
  const [created, updated, paused, resumed, revoked, validated, blocked] = await Promise.all([
    publicClient.getContractEvents({
      address: contractAddresses.delegationRegistry as Address,
      abi: contractABIs.delegationRegistry,
      eventName: "PolicyCreated",
      args: agentWallet ? { agentWallet } : undefined,
      fromBlock: BigInt(0),
      toBlock: "latest",
    }),
    publicClient.getContractEvents({
      address: contractAddresses.delegationRegistry as Address,
      abi: contractABIs.delegationRegistry,
      eventName: "PolicyUpdated",
      args: agentWallet ? { agentWallet } : undefined,
      fromBlock: BigInt(0),
      toBlock: "latest",
    }),
    publicClient.getContractEvents({
      address: contractAddresses.delegationRegistry as Address,
      abi: contractABIs.delegationRegistry,
      eventName: "PolicyPaused",
      args: agentWallet ? { agentWallet } : undefined,
      fromBlock: BigInt(0),
      toBlock: "latest",
    }),
    publicClient.getContractEvents({
      address: contractAddresses.delegationRegistry as Address,
      abi: contractABIs.delegationRegistry,
      eventName: "PolicyResumed",
      args: agentWallet ? { agentWallet } : undefined,
      fromBlock: BigInt(0),
      toBlock: "latest",
    }),
    publicClient.getContractEvents({
      address: contractAddresses.delegationRegistry as Address,
      abi: contractABIs.delegationRegistry,
      eventName: "PolicyRevoked",
      args: agentWallet ? { agentWallet } : undefined,
      fromBlock: BigInt(0),
      toBlock: "latest",
    }),
    publicClient.getContractEvents({
      address: contractAddresses.delegationRegistry as Address,
      abi: contractABIs.delegationRegistry,
      eventName: "ActionValidated",
      args: agentWallet ? { agentWallet } : undefined,
      fromBlock: BigInt(0),
      toBlock: "latest",
    }),
    publicClient.getContractEvents({
      address: contractAddresses.delegationRegistry as Address,
      abi: contractABIs.delegationRegistry,
      eventName: "ActionBlocked",
      args: agentWallet ? { agentWallet } : undefined,
      fromBlock: BigInt(0),
      toBlock: "latest",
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
    ...toEvent(resumed, "PolicyResumed"),
    ...toEvent(revoked, "PolicyRevoked"),
    ...toEvent(validated, "ActionValidated"),
    ...toEvent(blocked, "ActionBlocked"),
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
