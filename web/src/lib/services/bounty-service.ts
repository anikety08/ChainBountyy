import { Address, formatUnits } from "viem";
import { erc20Abi } from "viem";
import { chainBountyAbi } from "../abi/chainBounty";
import { publicClient, chainBountyAddress, reputationAddress } from "../blockchain";
import { fetchIpfsJSON } from "../ipfs";
import { reputationSbtAbi } from "../abi/reputationSbt";

export type RewardTier = {
  severity: string;
  amount: string;
};

export type BountyMetadata = {
  projectName: string;
  shortDescription: string;
  scope: string[];
  rewardMatrix: RewardTier[];
  rules: string[];
  contact?: {
    email?: string;
    pgp?: string;
    telegram?: string;
  };
};

export type BountyView = {
  id: number;
  owner: Address;
  token: Address;
  status: number;
  deadline: number;
  reviewWindow: number;
  totalDeposited: string;
  remainingFunds: string;
  minStake: string;
  metadata: BountyMetadata | null;
  tokenSymbol: string;
  tokenDecimals: number;
  reports: ReportViewSummary[];
  raw: {
    totalDeposited: bigint;
    remainingFunds: bigint;
    minStake: bigint;
  };
};

export type ReportViewSummary = {
  id: number;
  reporter: Address;
  status: number;
  severityGuess: number;
  submittedAt: number;
  metadataURI: string;
};

const tokenMetadataCache = new Map<
  string,
  { symbol: string; decimals: number }
>();

async function fetchTokenMetadata(address: Address) {
  const key = address.toLowerCase();
  if (tokenMetadataCache.has(key)) {
    return tokenMetadataCache.get(key)!;
  }
  let symbol = "TOKEN";
  let decimals = 18;
  try {
    symbol = (await publicClient.readContract({
      address,
      abi: erc20Abi,
      functionName: "symbol",
    })) as string;
    decimals = Number(
      await publicClient.readContract({
        address,
        abi: erc20Abi,
        functionName: "decimals",
      })
    );
  } catch (err) {
    console.warn("Failed to fetch token metadata", err);
  }
  tokenMetadataCache.set(key, { symbol, decimals });
  return { symbol, decimals };
}

export async function listBounties(limit = 25): Promise<BountyView[]> {
  if (!chainBountyAddress) {
    console.warn(
      "[bounty-service] ChainBounty contract address is not configured. Returning an empty list."
    );
    return [];
  }

  const nextId = await publicClient.readContract({
    address: chainBountyAddress,
    abi: chainBountyAbi,
    functionName: "nextBountyId",
  });

  if (nextId <= 1n) {
    return [];
  }

  const ids: bigint[] = [];
  for (let current = nextId - 1n; current >= 1n && ids.length < limit; current--) {
    ids.push(current);
    if (current === 1n) break;
  }

  const bountyData = await Promise.all(ids.map((id) => buildBountyView(id)));
  return bountyData.sort((a, b) => b.id - a.id);
}

export async function buildBountyView(id: bigint): Promise<BountyView> {
  if (!chainBountyAddress) throw new Error("Missing contract address");

  const bounty = await publicClient.readContract({
    address: chainBountyAddress,
    abi: chainBountyAbi,
    functionName: "bounties",
    args: [id],
  });

  const reportIds = (await publicClient.readContract({
    address: chainBountyAddress,
    abi: chainBountyAbi,
    functionName: "reportsOfBounty",
    args: [id],
  })) as bigint[];

  const reports = await Promise.all(
    reportIds.map(async (reportId) => {
      const report = await publicClient.readContract({
        address: chainBountyAddress,
        abi: chainBountyAbi,
        functionName: "reports",
        args: [reportId],
      });
      return {
        id: Number(report.id),
        reporter: report.reporter as Address,
        status: Number(report.status),
        severityGuess: Number(report.severityGuess),
        submittedAt: Number(report.submittedAt),
        metadataURI: report.metadataURI as string,
      };
    })
  );

  const metadata = await fetchIpfsJSON<BountyMetadata>(bounty.metadataURI);
  const tokenMeta = await fetchTokenMetadata(bounty.token as Address);

  return {
    id: Number(bounty.id),
    owner: bounty.owner as Address,
    token: bounty.token as Address,
    status: Number(bounty.status),
    deadline: Number(bounty.deadline),
    reviewWindow: Number(bounty.reviewWindow),
    totalDeposited: formatUnits(bounty.totalDeposited, tokenMeta.decimals),
    remainingFunds: formatUnits(bounty.remainingFunds, tokenMeta.decimals),
    minStake: formatUnits(bounty.minStake, tokenMeta.decimals),
    metadata,
    tokenSymbol: tokenMeta.symbol,
    tokenDecimals: tokenMeta.decimals,
    reports,
    raw: {
      totalDeposited: bounty.totalDeposited,
      remainingFunds: bounty.remainingFunds,
      minStake: bounty.minStake,
    },
  };
}

export async function fetchReputation(address: Address) {
  if (!reputationAddress) return null;
  try {
    const stats = await publicClient.readContract({
      address: reputationAddress,
      abi: reputationSbtAbi,
      functionName: "reputationByHunter",
      args: [address],
    });
    return {
      acceptedReports: Number(stats.acceptedReports),
      totalRewards: Number(stats.totalRewards),
      highestSeverity: Number(stats.highestSeverity),
    };
  } catch {
    return null;
  }
}

