import {
  http,
  createPublicClient,
  Address,
  getAddress,
  isAddress,
} from "viem";
import { polygonAmoy } from "viem/chains";
import { chainBountyAbi } from "./abi/chainBounty";

export const chainId = polygonAmoy.id;
export const rpcUrl =
  process.env.NEXT_PUBLIC_ALCHEMY_RPC ||
  process.env.ALCHEMY_POLYGON_AMOY_URL ||
  "https://polygon-amoy.g.alchemy.com/v2/demo";

function normalizeAddress(value?: string | null, label?: string): Address | null {
  if (!value) {
    return null;
  }
  if (!isAddress(value)) {
    console.warn(`[blockchain] Ignoring invalid ${label ?? "address"} value`, value);
    return null;
  }
  return getAddress(value);
}

const rawChainBountyAddress = process.env.NEXT_PUBLIC_CHAINBOUNTY_ADDRESS;
const rawReputationAddress = process.env.NEXT_PUBLIC_REPUTATION_ADDRESS;

export const chainBountyAddress = normalizeAddress(
  rawChainBountyAddress,
  "NEXT_PUBLIC_CHAINBOUNTY_ADDRESS"
);

export const reputationAddress = normalizeAddress(
  rawReputationAddress,
  "NEXT_PUBLIC_REPUTATION_ADDRESS"
);

export const publicClient = createPublicClient({
  chain: polygonAmoy,
  transport: http(rpcUrl),
});

export async function fetchBounty(id: bigint) {
  if (!chainBountyAddress) throw new Error("Missing contract address");
  const bounty = await publicClient.readContract({
    address: chainBountyAddress,
    abi: chainBountyAbi,
    functionName: "bounties",
    args: [id],
  });
  return bounty;
}

