import { createPublicClient, http, isAddress, type Address } from "viem";

import deployment from "../src/deployments/xlayerTestnet.json";
import { contractABIs, contractAddresses } from "../src/lib/contracts";
import { getAuditTrail, getPoliciesForOwner } from "../src/lib/registry-service";
import { xLayerTestnet } from "../src/lib/customChain";

const rpcUrl = xLayerTestnet.rpcUrls.default.http[0] ?? "https://xlayertestrpc.okx.com/terigon";

const publicClient = createPublicClient({
  chain: xLayerTestnet,
  transport: http(rpcUrl),
});

async function main() {
  const registryAddress = contractAddresses.delegationRegistry as Address;
  const policyGateAddress = contractAddresses.policyGate as Address;

  const [registryCode, policyGateCode, gateRegistry] = await Promise.all([
    publicClient.getBytecode({ address: registryAddress }),
    publicClient.getBytecode({ address: policyGateAddress }),
    publicClient.readContract({
      address: policyGateAddress,
      abi: contractABIs.policyGate,
      functionName: "registry",
    }) as Promise<Address>,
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

  console.log("Contract bytecode and wiring verified:");
  console.log(`- registry: ${registryAddress}`);
  console.log(`- policyGate: ${policyGateAddress}`);
  console.log(`- policyGate.registry(): ${gateRegistry}`);
  console.log(`- mockUSDC: ${deployment.mockUSDC}`);
  console.log(`- mockProtocol: ${deployment.mockProtocol}`);

  const owner = process.env.SMOKE_OWNER;
  if (owner && isAddress(owner)) {
    const policies = await getPoliciesForOwner(owner);
    console.log(`- policy count for ${owner}: ${policies.length}`);
  }

  const agentWallet = process.env.SMOKE_AGENT_WALLET;
  if (agentWallet && isAddress(agentWallet)) {
    const audit = await getAuditTrail(agentWallet, 5);
    console.log(`- audit events for ${agentWallet}: ${audit.length}`);
  }

  console.log("Web app smoke test passed.");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
