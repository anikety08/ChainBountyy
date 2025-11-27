## Deployment & Operations Checklist

### 1. Provision infrastructure
- **Alchemy Polygon Amoy RPC:** create a project and copy the HTTPS URL into both `ALCHEMY_POLYGON_AMOY_URL` and `NEXT_PUBLIC_ALCHEMY_RPC`.
- **WalletConnect v2 project ID:** grab from WalletConnect Cloud for RainbowKit (`NEXT_PUBLIC_WC_PROJECT_ID`).
- **Pinata:** create a JWT with `pinJSONToIPFS` scope and place it in `PINATA_JWT`.
- (Optional) **Supabase**: drop your project URL/anon key into `SUPABASE_URL` + `SUPABASE_ANON_KEY` to enable off-chain profile caching hooks.

### 2. Deploy contracts
1. `cd contracts && npm install`
2. Populate `.env` with `ALCHEMY_POLYGON_AMOY_URL`, `DEPLOYER_PRIVATE_KEY`, `FEE_RECIPIENT_ADDRESS`.
3. `npx hardhat run scripts/deploy.ts --network amoy`
4. Copy the emitted `ChainBounty` + `ReputationSBT` addresses into `web/.env.local`.
5. (Optional) Verify: `npx hardhat verify --network amoy <address> "admin" "feeRecipient"`.

### 3. Seed test tokens
ChainBounty expects ERC-20 staking. Use one of these approaches:
- Mint a mock ERC-20 (e.g., deploy `MockERC20` from `contracts/contracts/mocks`) and fund participant wallets.
- Bridge test USDC to Amoy if available and update the frontend form with that token address/decimals.

### 4. Run the web app
```
cd web
npm install
npm run dev    # hot reload
npm run build  # production bundle
```
Set `NEXT_PUBLIC_CHAINBOUNTY_ADDRESS`, `NEXT_PUBLIC_REPUTATION_ADDRESS`, RPC, WalletConnect, and Pinata env vars before building.

### 5. Production deployment
- **Vercel**: connect the `web/` directory, add env vars via dashboard, enable `NEXT_TELEMETRY_DISABLED=1` if desired.
- **Contracts**: migrate to Polygon mainnet by cloning the Amoy network config inside `hardhat.config.ts` (adjust RPC + chainId + POLYGONSCAN key).

### 6. Storage & metadata
- All bounty briefs and reports are pinned via `/api/pinata`. The front-end expects JSON payloads shaped like:
  ```json
  {
    "title": "Reentrancy in Vault",
    "impact": "steals funds",
    "steps": "...",
    "severity": 4
  }
  ```
- IPFS URIs are transformed through Pinata's gateway (`https://gateway.pinata.cloud/ipfs/<cid>`).

### 7. Operational tips
- **Disputes**: council wallets need `OPERATOR_ROLE`. Grant via Hardhat console:
  ```
  npx hardhat console --network amoy
  const cb = await ethers.getContractAt("ChainBounty", "<address>");
  await cb.grantRole(await cb.OPERATOR_ROLE(), "<councilWallet>");
  ```
- **Auto-timeouts**: Hunters can call `escalateReport` after `reviewWindow` seconds. Encourage teams to keep windows short (<7 days).
- **Protocol fee tweaks**: Use `/admin` page or call `setProtocolFeeBps` from Hardhat. Max 500 bps (5%).
- **Pinata alternative**: swap gateway URLs inside `src/lib/ipfs.ts` to use your preferred CDN.

### 8. Roadmap hooks
- Supabase tables for notifications + analytics (placeholders already in UI copy)
- DAO governance integration by piggybacking on the `AdminConsole` actions
- Webhook support via `app/api` once you connect to Slack/Discord bots

Follow this checklist to go from local dev → Amoy testnet → production mainnet with minimal friction.

