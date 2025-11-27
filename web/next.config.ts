import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  serverExternalPackages: [
    "@walletconnect/universal-provider",
    "@walletconnect/ethereum-provider",
    "@walletconnect/sign-client",
    "pino",
    "pino-std-serializers",
    "pino-abstract-transport",
    "sonic-boom",
    "thread-stream",
  ],
};

export default nextConfig;
