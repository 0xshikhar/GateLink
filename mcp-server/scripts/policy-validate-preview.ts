import { abi, getPolicyGateAddress, getRegistryAddress, publicClient, validateActionSchema } from "../src/contracts";
import { stringify } from "../src/format";

async function main() {
  const agentWallet = process.env.PREVIEW_AGENT_WALLET;
  const token = process.env.PREVIEW_TOKEN;
  const target = process.env.PREVIEW_TARGET;
  const actionSelector = process.env.PREVIEW_ACTION_SELECTOR;
  const amount = process.env.PREVIEW_AMOUNT;

  if (!agentWallet || !token || !target || !actionSelector || !amount) {
    throw new Error(
      "Missing preview env vars. Set PREVIEW_AGENT_WALLET, PREVIEW_TOKEN, PREVIEW_TARGET, PREVIEW_ACTION_SELECTOR, and PREVIEW_AMOUNT."
    );
  }

  const input = validateActionSchema.parse({
    agentWallet,
    token,
    target,
    actionSelector,
    amount,
  });

  const result = (await publicClient.readContract({
    address: getRegistryAddress(),
    abi,
    functionName: "validateAction",
    args: [input.agentWallet, input.token, input.target, input.actionSelector as `0x${string}`, input.amount],
  })) as readonly [boolean, string, bigint, bigint];

  console.log(
    stringify({
      approved: result[0],
      reason: result[1],
      remainingDailyAllowance: result[2].toString(),
      remainingTxAllowance: result[3].toString(),
      registry: getRegistryAddress(),
      policyGate: getPolicyGateAddress(),
    })
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
