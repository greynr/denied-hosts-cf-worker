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

Bind the Worker to the routes or hostnames where you want this guard to run (see `routes` in `wrangler.jsonc`). A Worker cannot filter traffic for unrelated hostnames unless it is attached to their Cloudflare zone/routes. Every host in the built-in list should also have a route.

## Configure additional denied hosts

Set `DENIED_HOSTS` under `vars` in `wrangler.jsonc` as a JSON-array string. Entries are added to the built-in list, and are case-insensitive and ignore a trailing dot:

```jsonc
"vars": { "DENIED_HOSTS": "[\"blocked.example.com\"]" }
```

If the value is invalid, it is logged and ignored, and the built-in list still applies.
