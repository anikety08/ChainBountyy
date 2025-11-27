export const reputationSbtAbi = [
  {
    inputs: [{ internalType: "address", name: "admin", type: "address" }],
    stateMutability: "nonpayable",
    type: "constructor",
  },
  {
    inputs: [{ internalType: "address", name: "hunter", type: "address" }],
    name: "tokenOf",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "", type: "address" }],
    name: "reputationByHunter",
    outputs: [
      { internalType: "uint64", name: "acceptedReports", type: "uint64" },
      { internalType: "uint128", name: "totalRewards", type: "uint128" },
      { internalType: "uint32", name: "highestSeverity", type: "uint32" },
    ],
    stateMutability: "view",
    type: "function",
  },
] as const;

