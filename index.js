const DEFAULT_DENIED_HOSTS = [
  "cloudflare-hostname-guard.shawnhillary.workers.dev",
  "dns-cpanelfree-a.reaver.de5.net",
  "dns-cpanelfree-b.reaver.de5.net",
  "dns-infinityfree.reaver.de5.net",
  "dns-lamanrasmi.reaver.de5.net",
  "dns-wasmer-a.reaver.de5.net",
  "dns-wasmer.reaver.de5.net",
  "dns-x12hosting.reaver.de5.net",
  "origin.cookie.kz.ci",
  "origin.cookie.us.ci",
  "origin.ertt.de5.net",
  "origin.grey.kz.ci",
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
];

function deniedHosts(env) {
  const configured = env.DENIED_HOSTS;
  if (!configured) return new Set(DEFAULT_DENIED_HOSTS);
  try {
    const parsed = JSON.parse(configured);
    if (!Array.isArray(parsed) || !parsed.every((host) => typeof host === "string")) {
      throw new Error("DENIED_HOSTS must be a JSON array of hostnames");
    }
    return new Set([...DEFAULT_DENIED_HOSTS, ...parsed].map((host) => host.toLowerCase()));
  } catch (error) {
    throw new Error(`Invalid DENIED_HOSTS: ${error.message}`);
  }
}

export default {
  async fetch(request, env) {
    const hostname = new URL(request.url).hostname.toLowerCase();
    if (deniedHosts(env).has(hostname)) {
      return new Response("Forbidden", {
        status: 403,
        headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
      });
    }
    return fetch(request);
  },
};

