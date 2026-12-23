export interface Env {
  /** Extra hostnames to deny: an array, or a string containing a JSON array. */
  DENIED_HOSTS?: string | string[];
}

export const DEFAULT_DENIED_HOSTS: readonly string[] = [
  "dns-infinityfree.reaver.de5.net",
  "dns-lamanrasmi.reaver.de5.net",
  "dns-wasmer-a.reaver.de5.net",
  "dns-wasmer.reaver.de5.net",
  "fallback.cookie.kz.ci",
  "fallback.cookie.us.ci",
  "fallback.ertt.de5.net",
  "fallback.grey.fj.kg",
  "fallback.grey.kz.ci",
  "fallback.grey.loc.cc",
  "fallback.greys.kz.ci",
  "fallback.greys.pp.ua",
  "fallback.melonn.xwx.me",
  "fallback.pixel.kz.ci",
  "fallback.pixels.de5.net",
  "fallback.readne.my",
  "fallback.rear.sryze.cc",
  "fallback.reaver.de5.net",
  "fallback.repr.cc.cd",
  "fallback.shawn.name.my",
  "fallback.shawn.pp.ua",
  "fallback.shawnhillary.my",
  "fallback.zxen.dpdns.org",
];

/** Lowercase, trim, and drop a trailing root dot ("Host.Example.com." -> "host.example.com"). */
export function normalizeHost(host: string): string {
  return host.trim().toLowerCase().replace(/\.+$/, "");
}

/** Canonical form of a bare hostname, or null if it isn't one. */
function parseHost(entry: unknown): string | null {
  if (typeof entry !== "string" || /[\/\\:@?#]/.test(entry)) return null;
  try {
    return normalizeHost(new URL(`http://${entry.trim()}`).hostname) || null;
  } catch {
    return null;
  }
}

const cache = new Map<string, Set<string>>();

export function deniedHosts(env: Env): Set<string> {
  const raw = env.DENIED_HOSTS ?? "";
  const configured = typeof raw === "string" ? raw : JSON.stringify(raw);
  const cached = cache.get(configured);
  if (cached) return cached;

  const hosts = new Set(DEFAULT_DENIED_HOSTS.map(normalizeHost));
  if (configured.trim()) {
    try {
      const parsed: unknown = JSON.parse(configured);
      if (!Array.isArray(parsed)) throw new Error("DENIED_HOSTS must be a JSON array of hostnames");
      for (const entry of parsed) {
        const host = parseHost(entry);
        if (host) hosts.add(host);
        else console.error(`Invalid DENIED_HOSTS entry ignored: ${JSON.stringify(entry)}`);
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
