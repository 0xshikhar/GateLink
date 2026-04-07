const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DelegationRegistry", function () {
  async function deployFixture() {
    const [owner, agent, other] = await ethers.getSigners();

    const MockUSDC = await ethers.getContractFactory("MockUSDC");
    const mockUSDC = await MockUSDC.deploy();

    const MockProtocol = await ethers.getContractFactory("MockProtocol");
    const mockProtocol = await MockProtocol.deploy();

    const DelegationRegistry = await ethers.getContractFactory("DelegationRegistry");
    const registry = await DelegationRegistry.deploy();

    const PolicyGate = await ethers.getContractFactory("PolicyGate");
    const gate = await PolicyGate.deploy(await registry.getAddress());

    await registry.setPolicyGate(await gate.getAddress());

    const selector = mockProtocol.interface.getFunction("execute").selector;
    const validUntil = Math.floor(Date.now() / 1000) + 60 * 60;

    const policyConfig = {
      agentWallet: await agent.getAddress(),
      tokenAllowlist: [await mockUSDC.getAddress()],
      protocolAllowlist: [await mockProtocol.getAddress()],
      allowedActions: [selector],
      maxAmountPerTx: ethers.parseUnits("200", 6),
      dailySpendCap: ethers.parseUnits("500", 6),
      validUntil,
      subDelegationAllowed: false,
    };

    await registry.connect(owner).createPolicy(policyConfig);

    return { owner, agent, other, mockUSDC, mockProtocol, registry, gate, policyConfig };
  }

  it("creates a policy and approves a valid action", async function () {
    const { agent, mockUSDC, mockProtocol, registry } = await deployFixture();
    const amount = ethers.parseUnits("100", 6);
    const selector = mockProtocol.interface.getFunction("execute").selector;

    const validation = await registry.validateAction(
      await agent.getAddress(),
      await mockUSDC.getAddress(),
      await mockProtocol.getAddress(),
      selector,
      amount
    );

    expect(validation[0]).to.equal(true);
    expect(validation[1]).to.equal("Approved");

    const gate = await ethers.getContractAt("PolicyGate", await registry.policyGate());
    const calldata = mockProtocol.interface.encodeFunctionData("execute", [amount]);

    await gate
      .connect(agent)
      .executeIfAllowed(
        await agent.getAddress(),
        await mockUSDC.getAddress(),
        await mockProtocol.getAddress(),
        calldata,
        amount
      );

    expect(await mockProtocol.lastAmount()).to.equal(amount);
    expect(await mockProtocol.lastCaller()).to.equal(await gate.getAddress());
    expect(await registry.getRemainingAllowance(await agent.getAddress())).to.deep.equal([
      ethers.parseUnits("400", 6),
      ethers.parseUnits("200", 6),
    ]);
  });

  it("blocks a policy that exceeds the daily cap", async function () {
    const { agent, mockUSDC, mockProtocol, registry } = await deployFixture();
    const amount = ethers.parseUnits("600", 6);
    const selector = mockProtocol.interface.getFunction("execute").selector;

    const validation = await registry.validateAction(
      await agent.getAddress(),
      await mockUSDC.getAddress(),
      await mockProtocol.getAddress(),
      selector,
      amount
    );

    expect(validation[0]).to.equal(false);
    expect(validation[1]).to.equal("Per-transaction limit exceeded");

    const gate = await ethers.getContractAt("PolicyGate", await registry.policyGate());
    const calldata = mockProtocol.interface.encodeFunctionData("execute", [amount]);

    await expect(
      gate
        .connect(agent)
        .executeIfAllowed(
          await agent.getAddress(),
          await mockUSDC.getAddress(),
          await mockProtocol.getAddress(),
          calldata,
          amount
        )
    ).to.be.revertedWithCustomError(gate, "PolicyDenied");
  });

  it("rejects a non-allowlisted protocol", async function () {
    const { agent, mockUSDC, registry, other, mockProtocol } = await deployFixture();
    const amount = ethers.parseUnits("10", 6);
    const selector = mockProtocol.interface.getFunction("execute").selector;

    const validation = await registry.validateAction(
      await agent.getAddress(),
      await mockUSDC.getAddress(),
      await other.getAddress(),
      selector,
      amount
    );

    expect(validation[0]).to.equal(false);
    expect(validation[1]).to.equal("Protocol not allowlisted");
  });

  it("supports pause and revoke", async function () {
    const { owner, agent, registry } = await deployFixture();

    await registry.connect(owner).pausePolicy(await agent.getAddress());
    let validation = await registry.validateAction(
      await agent.getAddress(),
      ethers.ZeroAddress,
      ethers.ZeroAddress,
      "0x00000000",
      1
    );
    expect(validation[0]).to.equal(false);
    expect(validation[1]).to.equal("Policy inactive");

    await registry.connect(owner).revokePolicy(await agent.getAddress());
    validation = await registry.validateAction(
      await agent.getAddress(),
      ethers.ZeroAddress,
      ethers.ZeroAddress,
      "0x00000000",
      1
    );
    expect(validation[0]).to.equal(false);
    expect(validation[1]).to.equal("Policy inactive");
  });
});
