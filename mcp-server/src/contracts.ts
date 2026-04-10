import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import {
  createPublicClient,
  createWalletClient,
  defineChain,
  http,
  isAddress,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { z } from "zod";

import { env } from "./env";

const deploymentSchema = z.object({
  delegationRegistry: z.string().min(1),
  policyGate: z.string().min(1),
});

const addressSchema = z
  .string()
  .min(1)
  .refine((value) => isAddress(value), { message: "Invalid address" });

const selectorSchema = z
  .string()
  .regex(/^0x[0-9a-fA-F]{8}$/, "Expected 4-byte selector");

const bigIntLike = z.union([z.string(), z.number(), z.bigint()]).transform((value) => BigInt(value));

export const policyConfigSchema = z.object({
  agentWallet: addressSchema,
  tokenAllowlist: z.array(addressSchema).min(1),
  protocolAllowlist: z.array(addressSchema).min(1),
  allowedActions: z.array(selectorSchema).min(1),
  maxAmountPerTx: bigIntLike,
  dailySpendCap: bigIntLike,
  validUntil: bigIntLike,
  subDelegationAllowed: z.boolean().default(false),
});
export const policyConfigShape = policyConfigSchema.shape;

export const validateActionSchema = z.object({
  agentWallet: addressSchema,
  token: addressSchema,
  target: addressSchema,
  actionSelector: selectorSchema,
  amount: bigIntLike,
});
export const validateActionShape = validateActionSchema.shape;

export const auditListSchema = z.object({
  agentWallet: addressSchema.optional(),
  limit: z.number().int().positive().max(100).default(20),
});
export const auditListShape = auditListSchema.shape;

export const auditGetSchema = z.object({
  txHash: z.string().min(1),
});
export const auditGetShape = auditGetSchema.shape;

export const policyLookupSchema = z.object({
  agentWallet: addressSchema,
});
export const policyLookupShape = policyLookupSchema.shape;

export const policyListSchema = z.object({
  owner: addressSchema,
  limit: z.number().int().positive().max(100).default(20),
});
export const policyListShape = policyListSchema.shape;

type DeploymentAddresses = z.infer<typeof deploymentSchema>;

type DelegationPolicy = {
  owner: string;
  agentWallet: string;
  tokenAllowlist: string[];
  protocolAllowlist: string[];
  allowedActions: string[];
  maxAmountPerTx: bigint;
  dailySpendCap: bigint;
  currentDaySpend: bigint;
  lastResetDay: bigint;
  validUntil: bigint;
  subDelegationAllowed: boolean;
  active: boolean;
  exists: boolean;
};

const delegationRegistryAbi = [
  {
    type: "function",
    name: "getPolicy",
    stateMutability: "view",
    inputs: [{ name: "agentWallet", type: "address" }],
    outputs: [
      {
        name: "policy",
        type: "tuple",
        components: [
          { name: "owner", type: "address" },
          { name: "agentWallet", type: "address" },
          { name: "tokenAllowlist", type: "address[]" },
          { name: "protocolAllowlist", type: "address[]" },
          { name: "allowedActions", type: "bytes4[]" },
          { name: "maxAmountPerTx", type: "uint256" },
          { name: "dailySpendCap", type: "uint256" },
          { name: "currentDaySpend", type: "uint256" },
          { name: "lastResetDay", type: "uint256" },
          { name: "validUntil", type: "uint256" },
          { name: "subDelegationAllowed", type: "bool" },
          { name: "active", type: "bool" },
          { name: "exists", type: "bool" },
        ],
      },
    ],
  },
  {
    type: "function",
    name: "hasPolicy",
    stateMutability: "view",
    inputs: [{ name: "agentWallet", type: "address" }],
    outputs: [{ name: "", type: "bool" }],
  },
  {
    type: "function",
    name: "getRemainingAllowance",
    stateMutability: "view",
    inputs: [{ name: "agentWallet", type: "address" }],
    outputs: [
      { name: "dailyAllowance", type: "uint256" },
      { name: "txAllowance", type: "uint256" },
    ],
  },
  {
    type: "function",
    name: "validateAction",
    stateMutability: "view",
    inputs: [
      { name: "agentWallet", type: "address" },
      { name: "token", type: "address" },
      { name: "target", type: "address" },
      { name: "actionSelector", type: "bytes4" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [
      { name: "approved", type: "bool" },
      { name: "reason", type: "string" },
      { name: "remainingDailyAllowance", type: "uint256" },
      { name: "remainingTxAllowance", type: "uint256" },
    ],
  },
  {
    type: "function",
    name: "createPolicy",
    stateMutability: "nonpayable",
    inputs: [
      {
        name: "config",
        type: "tuple",
        components: [
          { name: "agentWallet", type: "address" },
          { name: "tokenAllowlist", type: "address[]" },
          { name: "protocolAllowlist", type: "address[]" },
          { name: "allowedActions", type: "bytes4[]" },
          { name: "maxAmountPerTx", type: "uint256" },
          { name: "dailySpendCap", type: "uint256" },
          { name: "validUntil", type: "uint256" },
          { name: "subDelegationAllowed", type: "bool" },
        ],
      },
    ],
    outputs: [{ name: "policyId", type: "bytes32" }],
  },
  {
    type: "function",
    name: "updatePolicy",
    stateMutability: "nonpayable",
    inputs: [
      {
        name: "config",
        type: "tuple",
        components: [
          { name: "agentWallet", type: "address" },
          { name: "tokenAllowlist", type: "address[]" },
          { name: "protocolAllowlist", type: "address[]" },
          { name: "allowedActions", type: "bytes4[]" },
          { name: "maxAmountPerTx", type: "uint256" },
          { name: "dailySpendCap", type: "uint256" },
          { name: "validUntil", type: "uint256" },
          { name: "subDelegationAllowed", type: "bool" },
        ],
      },
    ],
    outputs: [{ name: "policyId", type: "bytes32" }],
  },
  {
    type: "function",
    name: "pausePolicy",
    stateMutability: "nonpayable",
    inputs: [{ name: "agentWallet", type: "address" }],
    outputs: [],
  },
  {
    type: "function",
    name: "revokePolicy",
    stateMutability: "nonpayable",
    inputs: [{ name: "agentWallet", type: "address" }],
    outputs: [],
  },
  {
    type: "event",
    name: "PolicyCreated",
    inputs: [
      { name: "owner", type: "address", indexed: true },
      { name: "agentWallet", type: "address", indexed: true },
      { name: "policyId", type: "bytes32", indexed: true },
    ],
  },
  {
    type: "event",
    name: "PolicyUpdated",
    inputs: [
      { name: "owner", type: "address", indexed: true },
      { name: "agentWallet", type: "address", indexed: true },
      { name: "policyId", type: "bytes32", indexed: true },
    ],
  },
  {
    type: "event",
    name: "PolicyPaused",
    inputs: [
      { name: "owner", type: "address", indexed: true },
      { name: "agentWallet", type: "address", indexed: true },
      { name: "policyId", type: "bytes32", indexed: true },
    ],
  },
  {
    type: "event",
    name: "PolicyRevoked",
    inputs: [
      { name: "owner", type: "address", indexed: true },
      { name: "agentWallet", type: "address", indexed: true },
      { name: "policyId", type: "bytes32", indexed: true },
    ],
  },
  {
    type: "event",
    name: "ActionValidated",
    inputs: [
      { name: "agentWallet", type: "address", indexed: true },
      { name: "actionHash", type: "bytes32", indexed: true },
      { name: "amount", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "ActionBlocked",
    inputs: [
      { name: "agentWallet", type: "address", indexed: true },
      { name: "actionHash", type: "bytes32", indexed: true },
      { name: "reason", type: "string", indexed: false },
    ],
  },
] as const;

function loadDeployment(): DeploymentAddresses | null {
  const candidates = [
    env.DEPLOYMENT_PATH ? resolve(process.cwd(), env.DEPLOYMENT_PATH) : "",
    resolve(__dirname, "../../web-app/src/deployments/xlayerTestnet.json"),
    resolve(__dirname, "../../web-app/src/deployments/localhost.json"),
    resolve(__dirname, "../../deployment/xlayer-testnet.json"),
  ].filter(Boolean) as string[];

  for (const candidate of candidates) {
    try {
      const parsed = deploymentSchema.parse(JSON.parse(readFileSync(candidate, "utf8")));
      return parsed;
    } catch {
      continue;
    }
  }

  return null;
}

export const deployment = loadDeployment();

export const chain = defineChain({
  id: env.CHAIN_ID,
  name: env.CHAIN_ID === 196 ? "X Layer" : env.CHAIN_ID === 1952 ? "X Layer Testnet" : "Local Chain",
  nativeCurrency: {
    name: "OKB",
    symbol: "OKB",
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: [env.RPC_URL],
    },
  },
});

export const publicClient = createPublicClient({
  chain,
  transport: http(env.RPC_URL),
});

export function getRegistryAddress(): `0x${string}` {
  const address = env.REGISTRY_ADDRESS || deployment?.delegationRegistry;
  if (!address) {
    throw new Error("REGISTRY_ADDRESS is required when deployment addresses are unavailable.");
  }
  return address as `0x${string}`;
}

export function getPolicyGateAddress(): `0x${string}` {
  const address = env.POLICY_GATE_ADDRESS || deployment?.policyGate;
  if (!address) {
    throw new Error("POLICY_GATE_ADDRESS is required when deployment addresses are unavailable.");
  }
  return address as `0x${string}`;
}

export function getWalletClient() {
  if (!env.MCP_PRIVATE_KEY) {
    throw new Error("MCP_PRIVATE_KEY is required for write operations.");
  }

  const account = privateKeyToAccount(
    env.MCP_PRIVATE_KEY.startsWith("0x") ? (env.MCP_PRIVATE_KEY as `0x${string}`) : (`0x${env.MCP_PRIVATE_KEY}` as `0x${string}`)
  );

  return createWalletClient({
    account,
    chain,
    transport: http(env.RPC_URL),
  });
}

export type PolicyRecord = DelegationPolicy;

export const eventNames = {
  actionBlocked: "ActionBlocked",
  actionValidated: "ActionValidated",
  policyCreated: "PolicyCreated",
  policyPaused: "PolicyPaused",
  policyRevoked: "PolicyRevoked",
  policyUpdated: "PolicyUpdated",
} as const;

export const abi = delegationRegistryAbi;
export { addressSchema, bigIntLike, selectorSchema };
