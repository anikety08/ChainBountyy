# ChainBounty

ChainBounty is a Polygon-native bug bounty protocol. It lets projects:

- create bug bounty programs,
- lock (escrow) rewards on Polygon,
- let whitehat hackers submit reports,
- and pay out rewards directly from the on-chain escrow.

This repository contains everything needed to run ChainBounty end-to-end:

- `contracts/`: Hardhat workspace with the on-chain escrow + reputation system
- `web/`: Next.js app (App Router) with Wagmi/RainbowKit, a modern UI, dashboards, and direct smart-contract interactions
- `docs/`: Architecture overview, roadmap notes, and system details

### How it works on Polygon

1. **Contracts on Polygon Amoy** – The escrow and reputation contracts are deployed on the Polygon Amoy testnet (see the addresses in the env section below). You can use the same flow to deploy to Polygon mainnet.
2. **Frontend reads directly from chain** – The Next.js app uses `viem` and `wagmi` to read contract state (bounties, reports, balances) directly from a Polygon RPC. There is no separate database layer.
3. **Wallet-based actions** – Users connect with a wallet (RainbowKit / WalletConnect). Creating a bounty, funding escrow, staking to submit reports, and resolving payouts are all regular Polygon transactions.
4. **On-chain reputation** – When a report is accepted, the Reputation SBT contract mints/updates a non-transferable badge that tracks hunter reputation across programs.

### Prerequisites

- Node.js 18+
- npm 10+
- A Polygon Amoy RPC (Alchemy recommended)
- A funded Amoy wallet for deployments and contract interactions
- Pinata JWT for IPFS uploads

### Quickstart (local development)

1. **Clone this repo** and open it in your editor.
2. **Install dependencies for the frontend**:
   ```bash
   cd web
   npm install
   ```
3. **Set up environment variables**:
   - In the project root, copy `env.example` to `.env`.
   - Inside `web/`, create `.env.local`.
   - Fill in the values described below (you can start with demo / test values to just see the UI).
4. **Run the frontend in dev mode**:
   ```bash
   cd web
   npm run dev   # http://localhost:3000
   ```
5. (Optional) **Deploy contracts to Polygon Amoy** using Hardhat (see the "Smart contracts" section) and update the env values with the deployed addresses.

Once this is done, you can open `http://localhost:3000` and click around the landing page, explorer, studio, and dashboards.

### Environment variables

Copy `env.example`  `.env` (and `.env.local` inside `web/`) then fill:

```
ALCHEMY_POLYGON_AMOY_URL=
DEPLOYER_PRIVATE_KEY=
FEE_RECIPIENT_ADDRESS=
PINATA_JWT=
NEXT_PUBLIC_CHAINBOUNTY_ADDRESS=
NEXT_PUBLIC_REPUTATION_ADDRESS=
NEXT_PUBLIC_ALCHEMY_RPC=
NEXT_PUBLIC_WC_PROJECT_ID=
```
NEXT_PUBLIC_CHAINBOUNTY_ADDRESS=0xC52C7d72aDeb81998A3eAB2d3a25634C43822FdE
NEXT_PUBLIC_REPUTATION_ADDRESS=0x2d2F57887fA5a970344CeA9f1176B7B16aF2c602
### Smart contracts

```
cd contracts
npm install
npx hardhat test
npx hardhat run scripts/deploy.ts --network amoy
```

Deployment script wires the `ChainBounty` and `ReputationSBT` contracts together and grants minting rights. After deployment, update the web env vars with the emitted addresses and (optionally) verify contracts with `npx hardhat verify`.

### Frontend

```
cd web
npm install
npm run dev # http://localhost:3000
```

Pages include:

- Landing hero with live bounty preview + 3D canvas
- `/bounties` explorer + detail views with IPFS-stored metadata
- `/studio/create` bounty creator (Pinata + ERC-20 approvals + contract calls)
- `/dashboard/hunter` and `/dashboard/company` workspaces
- `/admin` protocol console for DAO/ops controls

The UI leans heavily on wagmi, RainbowKit, Framer Motion, and React Three Fiber for animated, glassmorphic visuals.

### Storage & APIs

- Pinata handles metadata/report uploads through `/api/pinata`
- Chain data is fetched via viem public client + fully on-chain reads
- Future enhancements (Supabase, alerting, DAO votes) are outlined in `docs/architecture.md`

### Deployment guide

1. Deploy contracts and capture addresses + ABI
2. Fund the ChainBounty escrow contract with test tokens (e.g., mock USDC)
3. Populate `.env.local` in `web/`, then run `npm run build && npm run start` or push to Vercel
4. For production on Polygon mainnet, swap RPC + addresses and update hardhat network config

See `docs/architecture.md` for more detail on bounty flow, roles, and roadmap items. Open issues and PRs welcome!

