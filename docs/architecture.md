## ChainBounty Architecture

### High-level components
- **Smart contracts (Polygon Amoy)**  
  - `ChainBounty`: manages bounties, escrow, staking, payouts, disputes, and protocol fees.  
  - `ReputationSBT`: non-transferable NFT that tracks accepted reports + rewards.  
  - Contracts expose typed events that the app indexes and read-only helper view methods for dashboards.
- **Next.js app (`web/`)**  
  - Server Actions + Next API routes proxy read/write operations via `viem` (wallet) and `ethers` (server side).  
  - `wagmi` + `rainbowkit` for wallet UX, `tanstack-query` for data, and animated UI built with Tailwind, Framer Motion, and `@react-three/fiber` hero scene.  
  - Client pages: Landing, Explorer, Bounty detail, Hunter dashboard, Company dashboard, Report submission wizard, Admin/protocol console.
- **Off-chain services**  
  - Pinata/IPFS for report payloads & assets.  
  - Supabase (or Neon PG) used for caching metadata, notifications, and role invitations (optional but scaffolded).

### Data flow
1. **Create bounty**  
   - Company connects wallet, fills form.  
   - Frontend uploads human-readable spec to Pinata, obtains CID.  
   - User signs tx → `createBounty` storing config + locking native MATIC escrow.  
   - Event `BountyCreated` consumed by UI via public RPC (Alchemy Amoy).
2. **Submit report**  
   - Hunter completes wizard, signs message proving ownership, uploads report JSON to Pinata.  
   - Pays stake (in MATIC) + optional severity guess.  
   - Contract mints/updates SBT when reports accepted.
3. **Review & payout**  
   - Project owner uses dashboard to accept/reject.  
   - Accept releases funds minus protocol fee, refunds reporter stake, updates SBT metadata, emits `ReportAccepted`.  
   - Reject optionally slashes stake; emitted events update UI.
4. **Disputes & auto-timeout**  
   - If owner does not act before `reviewDeadline`, hunter can escalate `escalateReport` to queue.  
   - Admin multisig (or DAO) can resolve disputes and enforce payouts.

### Security considerations
- Access control with roles (`DEFAULT_ADMIN_ROLE`, `PROTOCOL_ROLE`).  
- Reentrancy guards on payout paths.  
- Escrow uses pull pattern + Proxiable withdraw functions, safe transfers with `Address`.  
- Stakes tracked per report to avoid double refunds.  
- Input validation: deadlines, funding minimums, metadata length checks.

### Deployment targets
- **Network:** Polygon Amoy testnet  
  - RPC: `https://polygon-amoy.g.alchemy.com/v2/<key>`  
  - Chain ID: 80002  
  - Currency: MATIC
- **Contracts:** deployed via Hardhat script `deploy.ts` (supports tags + verification).  
- **Frontend:** Vercel/Netlify; environment variables for RPCs, Pinata, Supabase, contract addresses.

### Extra roadmap hooks
- Multi-token rewards via upgradeable vault  
- DAO arbitration hook (already stubbed)  
- Email/webhook notifications through Supabase Edge Functions  
- CSV exports + custom analytics dashboard (charts in Admin page)


