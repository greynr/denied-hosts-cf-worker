# Default Denied Hosts Worker

Cloudflare Worker that returns HTTP 403 for requests addressed to the configured denied hostnames and passes other requests through to their origin.

## Deploy

```sh
npm install --save-dev wrangler
npx wrangler login
npx wrangler deploy
```

Bind the Worker to the routes or hostnames where you want this guard to run. A Worker cannot filter traffic for unrelated hostnames unless it is attached to their Cloudflare zone/routes.

## Configure additional denied hosts

Optionally set `DENIED_HOSTS` in `wrangler.jsonc` as a JSON array. Entries are added to the built-in list:

```toml
[vars]
DENIED_HOSTS = '["blocked.example.com"]'
```

## GitHub

Create a new GitHub repository, then run `git init`, commit these files, add the repository as `origin`, and push the `main` branch.
