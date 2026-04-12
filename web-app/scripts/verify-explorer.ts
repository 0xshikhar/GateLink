import deployment from "../src/deployments/xlayerTestnet.json";
import { blockExplorer, contractAddresses } from "../src/lib/contracts";

function resolveExplorerUrl(template: string, address: string) {
  return template.replace("{{address}}", address);
}

function main() {
  const registry = contractAddresses.delegationRegistry;
  const policyGate = contractAddresses.policyGate;

  console.log("Explorer verification targets:");
  console.log(`- DelegationRegistry: ${resolveExplorerUrl(blockExplorer.delegationRegistry, registry)}`);
  console.log(`- PolicyGate: ${resolveExplorerUrl(blockExplorer.policyGate, policyGate)}`);
  console.log(`- MockUSDC: ${deployment.mockUSDC}`);
  console.log(`- MockProtocol: ${deployment.mockProtocol}`);
  console.log("Use these URLs to confirm the verified code and contract metadata on the explorer.");
}

main();
