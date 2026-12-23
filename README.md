# Default Denied Hosts Worker

Cloudflare Worker that returns HTTP 403 for requests addressed to the configured denied hostnames and passes other requests through to their origin.

## Develop

```sh
npm install
npm run typecheck   # generates types, runs tsc
npm test
npm run dev
```

## Deploy

```sh
npx wrangler login
npm run deploy
```

Bind the Worker to the routes or hostnames where you want this guard to run (see `routes` in `wrangler.jsonc`). A Worker cannot filter traffic for unrelated hostnames unless it is attached to their Cloudflare zone/routes. Every host in the built-in list should also have a route. Keep both lists in A–Z order.

## Configure additional denied hosts

Set `DENIED_HOSTS` under `vars` in `wrangler.jsonc` as an array or a JSON-array string. Entries are added to the built-in list, and are case-insensitive and ignore a trailing dot:

```jsonc
"vars": { "DENIED_HOSTS": "[\"blocked.example.com\"]" }
```

Entries must be bare hostnames (no scheme, port or path). Invalid entries are logged and skipped. If the whole value is invalid, it is ignored. The built-in list always applies.

## Dependency updates

Dependabot (`.github/dependabot.yml`) opens a weekly PR grouping minor/patch devDependency updates, and monthly PRs for GitHub Actions. CI (`.github/workflows/ci.yml`) runs typecheck, tests and a deploy dry run on every PR, so you can merge safe updates with confidence.

Minor and patch Dependabot PRs are auto-merged (squash) once CI passes (`.github/workflows/dependabot-automerge.yml`). Major updates need manual review. This requires a branch protection rule on `main` that requires the CI check, plus Settings → General → "Allow auto-merge".
