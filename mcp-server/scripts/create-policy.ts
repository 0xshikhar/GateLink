import "dotenv/config";

import { decodeEventLog } from "viem";

import {
  abi,
  getRegistryAddress,
  getWalletClient,
  policyConfigSchema,
  publicClient,
  stringify,
} from "../src/contracts";

async function main() {
  const input = policyConfigSchema.parse({
    agentWallet: process.env.CREATE_AGENT_WALLET ?? "0x159e32355412f90bd51cb6526448cfc587e926bf",
    tokenAllowlist: (process.env.CREATE_TOKEN_ALLOWLIST ?? "0x221692546b425535acB24F3C29640c03C3Ba2B55").split(","),
    protocolAllowlist: (process.env.CREATE_PROTOCOL_ALLOWLIST ?? "0x3BEb7421106921DD21DFE1B276489e5797AD7223").split(","),
    allowedActions: (process.env.CREATE_ALLOWED_ACTIONS ?? "0xfe0d94c1").split(","),
    maxAmountPerTx: process.env.CREATE_MAX_AMOUNT_PER_TX ?? "200000000",
    dailySpendCap: process.env.CREATE_DAILY_SPEND_CAP ?? "500000000",
    validUntil: process.env.CREATE_VALID_UNTIL ?? "1777334400",
    subDelegationAllowed: (process.env.CREATE_SUB_DELEGATION_ALLOWED ?? "false") === "true",
  });

  const walletClient = getWalletClient();
  const hash = await walletClient.writeContract({
    address: getRegistryAddress(),
    abi,
    functionName: "createPolicy",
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
    .find((event) => event && event.eventName === "PolicyCreated") as
    | { eventName: string; args: { policyId?: `0x${string}` } }
    | undefined;

  console.log(
    stringify({
      transactionHash: hash,
      status: receipt.status,
      policyId: decodedPolicyEvent?.args?.policyId,
      agentWallet: input.agentWallet,
      registry: getRegistryAddress(),
    })
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
