import { createPublicClient, http, isAddress, type Address } from "viem";

import { abi, getPolicyGateAddress, getRegistryAddress, publicClient } from "../src/contracts";
import { env } from "../src/env";

const policyGateAbi = [
  {
    type: "function",
    name: "registry",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "address" }],
  },
] as const;

async function main() {
  const registryAddress = getRegistryAddress();
  const policyGateAddress = getPolicyGateAddress();

  const [registryCode, policyGateCode, gateRegistry] = await Promise.all([
    publicClient.getBytecode({ address: registryAddress as Address }),
    publicClient.getBytecode({ address: policyGateAddress as Address }),
    publicClient.readContract({
      address: policyGateAddress as Address,
      abi: policyGateAbi,
      functionName: "registry",
    }),
  ]);

  if (!registryCode) {
    throw new Error(`No bytecode found at registry address ${registryAddress}`);
  }

  if (!policyGateCode) {
    throw new Error(`No bytecode found at PolicyGate address ${policyGateAddress}`);
  }

  if (gateRegistry.toLowerCase() !== registryAddress.toLowerCase()) {
    throw new Error(`PolicyGate registry mismatch: expected ${registryAddress}, got ${gateRegistry}`);
  }

  console.log("MCP contract wiring verified:");
  console.log(`- chainId: ${env.CHAIN_ID}`);
  console.log(`- registry: ${registryAddress}`);
  console.log(`- policyGate: ${policyGateAddress}`);
  console.log(`- policyGate.registry(): ${gateRegistry}`);

  const agentWallet = process.env.SMOKE_AGENT_WALLET;
  const token = process.env.SMOKE_TOKEN;
  const target = process.env.SMOKE_TARGET;
  const actionSelector = process.env.SMOKE_ACTION_SELECTOR;
  const amount = process.env.SMOKE_AMOUNT;

  if (agentWallet && token && target && actionSelector && amount && isAddress(agentWallet) && isAddress(token) && isAddress(target)) {
    const result = (await publicClient.readContract({
      address: registryAddress as Address,
      abi,
      functionName: "validateAction",
      args: [agentWallet, token, target, actionSelector as `0x${string}`, BigInt(amount)],
    })) as readonly [boolean, string, bigint, bigint];

    console.log("validateAction preview:");
    console.log(`- approved: ${result[0]}`);
    console.log(`- reason: ${result[1]}`);
    console.log(`- remainingDailyAllowance: ${result[2].toString()}`);
    console.log(`- remainingTxAllowance: ${result[3].toString()}`);
  } else {
    console.log("Full policy_validate preview skipped.");
    console.log("Set SMOKE_AGENT_WALLET, SMOKE_TOKEN, SMOKE_TARGET, SMOKE_ACTION_SELECTOR, and SMOKE_AMOUNT to run it.");
  }

  console.log("MCP smoke test passed.");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
