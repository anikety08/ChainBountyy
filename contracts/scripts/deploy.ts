import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with:", deployer.address);

  const feeRecipient = process.env.FEE_RECIPIENT_ADDRESS || deployer.address;

  const reputation = await ethers.deployContract("ReputationSBT", [deployer.address]);
  await reputation.waitForDeployment();
  console.log("ReputationSBT deployed to:", await reputation.getAddress());

  const chainBounty = await ethers.deployContract("ChainBounty", [deployer.address, feeRecipient]);
  await chainBounty.waitForDeployment();
  console.log("ChainBounty deployed to:", await chainBounty.getAddress());

  const txSetRep = await chainBounty.setReputationContract(await reputation.getAddress());
  await txSetRep.wait();

  const minterRole = await reputation.MINTER_ROLE();
  const txGrant = await reputation.grantRole(minterRole, await chainBounty.getAddress());
  await txGrant.wait();

  console.log("Contracts wired together successfully.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

