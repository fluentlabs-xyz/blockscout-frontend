# Fluent frontend v2.13.1 upgrade

`v2.13.1-patched` carries the complete Fluent delta between upstream `v2.12.1`
and `v2.12.1-patched` (`f0aa5195dfa6af0c45c4cc2b28c044d0a5aa7ef9`) onto
stable `v2.13.1`, in one Conventional Commit. The Node security update is
included in that squash.

The upstream stable tags have diverged histories. The port uses the explicit
fork delta rather than a merge that would reintroduce older upstream changes.
Fluent theme values overlay the upstream defaults on Fluent networks, and
Fluent startup settings use the upstream Valibot validator. The upstream
design calibration remains tied to its original default palette.

## Deployment

- Pair this frontend with Blockscout API v12.0.0 or later. Fluent's backend upgrade
  targets v12.1.0. The upstream frontend release requires Stats v2.19.1 or later
  and, if enabled, the shared Interchain Indexer v1.11.0 or later.
- Keep `NEXT_PUBLIC_CHAIN`, `NEXT_PUBLIC_ROLLUP_TYPE=fluent`, and a valid
  `NEXT_PUBLIC_ROLLUP_PARENT_CHAIN` JSON object for the Fluent rollup pages.
- `NEXT_PUBLIC_VERIFIER_API_HOST` points to the **external Fluent rollup verifier
  and bridge indexer**, serving `/verifier/v1/batches` and
  `/indexer/v1/transactions`. These services are separate deployment dependencies;
  the backend Compose stack does not launch them. Configure this origin explicitly
  unless the core API origin reverse-proxies those paths. The existing core-origin
  fallback is retained, but the Blockscout backend itself does not implement them.
- This is distinct from the **Fluent smart-contract verifier in blockscout-rs**:
  its port8050 endpoints are `/api/v1/fluent/verify-wasm` and
  `/api/v1/fluent/available-versions`, consumed by the backend contract-verification
  flow. Pointing `NEXT_PUBLIC_VERIFIER_API_HOST` at that Rust service would break
  batch and bridge pages.
- Explicit network, core API, Stats, and Visualize environment settings override
  Fluent presets. This allows local deployment with separate service ports.
- A selected Fluent preset defaults to the dark theme; an explicit
  `NEXT_PUBLIC_COLOR_THEME_DEFAULT` takes priority.
- Remove obsolete `NEXT_PUBLIC_ACCOUNT_API_KEYS_BUTTON` values. If generic cross-chain
  transactions are enabled, configure `NEXT_PUBLIC_CROSS_CHAIN_TXS_BRIDGE_IDS`
  and point `NEXT_PUBLIC_INTERCHAIN_INDEXER_API_HOST` at the shared indexer.
  Fluent deposits/withdrawals use their own indexer and do not require this feature.
- The publish workflow accepts `v*-patched` branches and tags the image with the
  exact branch name, branch plus short SHA, and `latest`.

## Checkout migration

Next.js prioritizes a root `pages/` directory over `src/pages/`, even when the old
folder contains only an ignored `.DS_Store`. Remove or move that obsolete folder
before building an existing checkout. A fresh clone has no legacy root folder.
Inspect `.next/server/pages-manifest.json` after building to confirm it includes
`/`, `/runtime-upgrades`, `/deposits`, `/withdrawals`, `/batches` and `/batches/[number]`.
Remove any hard-coded old `NEXT_PUBLIC_ICON_SPRITE_HASH` from local `.env` files;
the sprite build generates the matching hash. The local environment-script generator
sources `.env`, so a stale value there overrides the newly generated value.

## Verification

Run `pnpm svg:build-sprite`, `pnpm chakra:typegen`, `pnpm lint:tsc`,
`pnpm test:vitest`, `pnpm test:vitest deploy/tools/envs-validator`, and `pnpm build`.
The Fluent verifier supports Git and archive sources and sends a scalar Rust
`rust_toolchain` selected from the verifier's supported toolchain versions.
The bridge lists retain native/ERC-20 decimal formatting and ERC-721/ERC-1155
collection links, while batch pagination uses the verifier's `next_cursor`.

## Quality gates

For `v*-patched` branches and pull requests targeting them, the unit, complexity,
React Doctor and mutation gates compare against the matching official stable tag.
A patched pull-request target takes priority over its source branch. Other branches
retain the existing `origin/main` comparison. The gates and their thresholds remain enabled.

The fork's pre-existing disabled upstream visual-golden matrix/report policy is retained:
Fluent branding intentionally differs from Blockscout screenshots. A separate enabled
Fluent behavior job covers Rust verification, runtime-owned bytecode toggling, and bridge
amount/NFT/offset-pagination behavior without asserting upstream branding screenshots.

## v2.13.1 validation

- The locked dependency installation, type check and production build pass with Node 24.22.1 and pnpm 12.4.1.
- All 3,035 unit tests pass, including the Fluent preset/endpoint validation,
  network-specific theme, navigation and token-action compatibility cases.
- Changed-file ESLint, the env-validator production bundle and all five quality-base resolver cases pass.
- All three Fluent browser smoke tests pass: Rust contract verification, runtime-owned
  bytecode toggling, and bridge amounts/NFT links/pagination.
- The production route manifest includes the Fluent runtime-upgrade, bridge and batch pages.

The upstream Next.js 16.4.3 pin reports a known security advisory during the
production build. The notice permits a retry, which completes successfully.
This port retains the upstream dependency pin; deployment should include a
separate review of that advisory.
