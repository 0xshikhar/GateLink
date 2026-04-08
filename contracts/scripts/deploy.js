const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);

  console.log("Deploying MockUSDC...");
  const MockUSDC = await hre.ethers.getContractFactory("MockUSDC");
  const mockUSDC = await MockUSDC.deploy();
  await mockUSDC.waitForDeployment();
  const mockUSDCAddress = await mockUSDC.getAddress();
  console.log("MockUSDC deployed to:", mockUSDCAddress);

  console.log("Deploying MockProtocol...");
  const MockProtocol = await hre.ethers.getContractFactory("MockProtocol");
  const mockProtocol = await MockProtocol.deploy();
  await mockProtocol.waitForDeployment();
  const mockProtocolAddress = await mockProtocol.getAddress();
  console.log("MockProtocol deployed to:", mockProtocolAddress);

  console.log("Deploying DelegationRegistry...");
  const DelegationRegistry = await hre.ethers.getContractFactory("DelegationRegistry");
  const registry = await DelegationRegistry.deploy();
  await registry.waitForDeployment();
  const registryAddress = await registry.getAddress();
  console.log("DelegationRegistry deployed to:", registryAddress);

  console.log("Deploying PolicyGate...");
  const PolicyGate = await hre.ethers.getContractFactory("PolicyGate");
  const policyGate = await PolicyGate.deploy(registryAddress);
  await policyGate.waitForDeployment();
  const policyGateAddress = await policyGate.getAddress();
  console.log("PolicyGate deployed to:", policyGateAddress);

  await registry.setPolicyGate(policyGateAddress);
  console.log("PolicyGate registered on DelegationRegistry");

  console.log("Deployment completed!");

  // Write deployment info to the web app source tree for local consumption.
  const deploymentInfo = {
    mockProtocol: mockProtocolAddress,
    mockUSDC: mockUSDCAddress,
    delegationRegistry: registryAddress,
    policyGate: policyGateAddress,
  };

  const deploymentDir = path.resolve(__dirname, "../../web-app/src/deployments");
  if (!fs.existsSync(deploymentDir)) {
    fs.mkdirSync(deploymentDir, { recursive: true });
  }

  const networkName = hre.network.name === "hardhat" ? "localhost" : hre.network.name;

  fs.writeFileSync(path.join(deploymentDir, `${networkName}.json`), JSON.stringify(deploymentInfo, null, 2));
  console.log(`Deployment info written to ${deploymentDir}/${networkName}.json`);
}

// We recommend this pattern to be able to use async/await everywhere
// and properly handle errors.
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
