import { loadFixture, time } from "@nomicfoundation/hardhat-toolbox/network-helpers";
import { expect } from "chai";
import { ethers } from "hardhat";

describe("ChainBounty", function () {
  async function deployFixture() {
    const [admin, company, hunter, feeRecipient, council] = await ethers.getSigners();

    const token = await ethers.deployContract("MockERC20", ["Mock USD", "mUSD"]);
    await token.mint(company.address, ethers.parseEther("1000"));
    await token.mint(hunter.address, ethers.parseEther("200"));

    const sbt = await ethers.deployContract("ReputationSBT", [admin.address]);
    const chainBounty = await ethers.deployContract("ChainBounty", [admin.address, feeRecipient.address]);

    await chainBounty.connect(admin).setReputationContract(await sbt.getAddress());
    const minterRole = await sbt.MINTER_ROLE();
    await sbt.connect(admin).grantRole(minterRole, await chainBounty.getAddress());

    const fundingAmount = ethers.parseEther("500");
    const minStake = ethers.parseEther("5");
    const futureDeadline = (await time.latest()) + 30 * 24 * 60 * 60;
    const reviewWindow = 7 * 24 * 60 * 60;

    await token.connect(company).approve(await chainBounty.getAddress(), fundingAmount);

    await chainBounty.connect(company).createBounty(
      {
        token: await token.getAddress(),
        minStake,
        deadline: futureDeadline,
        reviewWindow,
        metadataURI: "ipfs://company-bounty",
      },
      fundingAmount
    );

    const bountyId = Number((await chainBounty.nextBountyId()) - 1n);

    return {
      admin,
      company,
      hunter,
      feeRecipient,
      council,
      token,
      sbt,
      chainBounty,
      bountyId,
      minStake,
      reviewWindow,
    };
  }

  it("lets a hunter submit and get rewarded with reputation", async function () {
    const { chainBounty, token, hunter, company, bountyId, minStake, feeRecipient, sbt } =
      await loadFixture(deployFixture);

    await token.connect(hunter).approve(await chainBounty.getAddress(), minStake);
    const expectedReportId = Number(await chainBounty.nextReportId());
    await chainBounty
      .connect(hunter)
      .submitReport({ bountyId, severityGuess: 4, metadataURI: "ipfs://report-1" }, minStake);

    const payout = ethers.parseEther("100");
    await chainBounty
      .connect(company)
      .acceptReport(expectedReportId, payout, 4, "ipfs://review", "ipfs://rep-metadata");

    const hunterBalance = await token.balanceOf(hunter.address);
    const feeBalance = await token.balanceOf(feeRecipient.address);

    expect(hunterBalance).to.be.greaterThan(ethers.parseEther("100"));
    expect(feeBalance).to.be.greaterThan(0n);

    const report = await chainBounty.reports(expectedReportId);
    expect(report.status).to.equal(1); // Accepted

    const soulbound = await sbt.tokenOf(hunter.address);
    expect(soulbound).to.be.greaterThan(0n);
      });

  it("allows hunters to escalate and council to settle disputes", async function () {
    const { chainBounty, token, hunter, bountyId, minStake, reviewWindow, admin, council } =
      await loadFixture(deployFixture);

    const operatorRole = await chainBounty.OPERATOR_ROLE();
    await chainBounty.connect(admin).grantRole(operatorRole, council.address);

    await token.connect(hunter).approve(await chainBounty.getAddress(), minStake);
    const expectedReportId = Number(await chainBounty.nextReportId());
    await chainBounty
      .connect(hunter)
      .submitReport({ bountyId, severityGuess: 1, metadataURI: "ipfs://report-2" }, minStake);

    await time.increase(reviewWindow + 1);
    await chainBounty.connect(hunter).escalateReport(expectedReportId);

    await chainBounty
      .connect(council)
      .resolveDispute(expectedReportId, false, 0, 0, "ipfs://council-review", "");

    const report = await chainBounty.reports(expectedReportId);
    expect(report.status).to.equal(2); // Rejected
    expect(report.stake).to.equal(0);
  });
});
