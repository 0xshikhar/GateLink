const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with:", deployer.address);

  const MockUSDC = await hre.ethers.getContractFactory("MockUSDC");
  const mockUSDC = await MockUSDC.deploy();
  await mockUSDC.waitForDeployment();

  const MockProtocol = await hre.ethers.getContractFactory("MockProtocol");
  const mockProtocol = await MockProtocol.deploy();
  await mockProtocol.waitForDeployment();

  const DelegationRegistry = await hre.ethers.getContractFactory("DelegationRegistry");
  const registry = await DelegationRegistry.deploy();
  await registry.waitForDeployment();

  const PolicyGate = await hre.ethers.getContractFactory("PolicyGate");
  const gate = await PolicyGate.deploy(await registry.getAddress());
  await gate.waitForDeployment();

  await registry.setPolicyGate(await gate.getAddress());

  const deploymentInfo = {
    network: hre.network.name,
    mockUSDC: await mockUSDC.getAddress(),
    mockProtocol: await mockProtocol.getAddress(),
    registry: await registry.getAddress(),
    policyGate: await gate.getAddress(),
  };

  const outDir = path.resolve(__dirname, "../../deployment");
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const outFile = path.join(outDir, `${hre.network.name}.json`);
  fs.writeFileSync(outFile, JSON.stringify(deploymentInfo, null, 2));
  console.log(`Wrote deployment info to ${outFile}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
