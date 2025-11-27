import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { QueryClient } from "@tanstack/react-query";
import { polygonAmoy } from "wagmi/chains";
import { http } from "wagmi";

const projectId = process.env.NEXT_PUBLIC_WC_PROJECT_ID || "demo";
const rpc =
  process.env.NEXT_PUBLIC_ALCHEMY_RPC ||
  process.env.ALCHEMY_POLYGON_AMOY_URL ||
  "https://polygon-amoy.g.alchemy.com/v2/demo";

export const wagmiConfig = getDefaultConfig({
  appName: "ChainBounty",
  projectId,
  chains: [polygonAmoy],
  transports: {
    [polygonAmoy.id]: http(rpc),
  },
  ssr: true,
});

export const queryClient = new QueryClient();

