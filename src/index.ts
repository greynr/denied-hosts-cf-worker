export interface Env {
  /** Optional JSON array of extra hostnames to deny, e.g. '["blocked.example.com"]'. */
  DENIED_HOSTS?: string;
}

export const DEFAULT_DENIED_HOSTS: readonly string[] = [
  "dns-cpanelfree-a.reaver.de5.net",
  "dns-cpanelfree-b.reaver.de5.net",
  "dns-infinityfree.reaver.de5.net",
  "dns-lamanrasmi.reaver.de5.net",
  "dns-wasmer-a.reaver.de5.net",
  "dns-wasmer.reaver.de5.net",
  "dns-x12hosting.reaver.de5.net",
  "dns-byethost.reaver.de5.net",
  "origin.cookie.kz.ci",
  "origin.cookie.us.ci",
  "origin.ertt.de5.net",
  "origin.grey.kz.ci",
  "origin.grey.loc.cc",
  "origin.greys.kz.ci",
  "origin.melonn.xwx.me",
  "origin.pixel.kz.ci",
  "origin.pixels.de5.net",
  "origin.readne.my",
  "origin.rear.sryze.cc",
  "origin.reaver.de5.net",
  "origin.repr.cc.cd",
  "origin.shawnhillary.my",
  "origin.zxen.dpdns.org",
  "origin.greys.pp.ua",
  "origin.shawn.pp.ua",
  "origin.grey.fj.kg",
];

/** Lowercase, trim, and drop a trailing root dot ("Host.Example.com." -> "host.example.com"). */
export function normalizeHost(host: string): string {
  return host.trim().toLowerCase().replace(/\.+$/, "");
}

const cache = new Map<string, Set<string>>();

export function deniedHosts(env: Env): Set<string> {
  const configured = env.DENIED_HOSTS ?? "";
  const cached = cache.get(configured);
  if (cached) return cached;

  const hosts = new Set(DEFAULT_DENIED_HOSTS.map(normalizeHost));
  if (configured.trim()) {
    try {
      const parsed: unknown = JSON.parse(configured);
      if (!Array.isArray(parsed) || !parsed.every((h) => typeof h === "string")) {
        throw new Error("DENIED_HOSTS must be a JSON array of hostnames");
      }
      for (const h of parsed as string[]) {
        const n = normalizeHost(h);
        if (n) hosts.add(n);
      }
    } catch (error) {
      // Fail safe: keep enforcing the built-in list rather than erroring every request.
      console.error(`Invalid DENIED_HOSTS ignored: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  cache.set(configured, hosts);
  return hosts;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const hostname = normalizeHost(new URL(request.url).hostname);
    if (deniedHosts(env).has(hostname)) {
      return new Response("Forbidden", {
        status: 403,
        headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
      });
    }
    return fetch(request);
  },
} satisfies ExportedHandler<Env>;
