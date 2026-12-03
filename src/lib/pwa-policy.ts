export function refusesOfflineWorker(
  hostname: string,
  framed: boolean,
  production: boolean,
  search: string,
) {
  const host = hostname.toLowerCase();
  const platforms = ["lovable.app", "gpt-eng.com", "gptengineer.run"];
  const onPlatform = platforms.some((suffix) => host.endsWith(`.${suffix}`));
  const label = host.split(".")[0] ?? "";
  return (
    !production ||
    framed ||
    new URLSearchParams(search).get("sw") === "off" ||
    (onPlatform &&
      (/^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(label) ||
        /^project--.+-dev$/.test(label))) ||
    ["lovableproject.com", "lovableproject-dev.com", "beta.lovable.dev"].some(
      (suffix) => host === suffix || host.endsWith(`.${suffix}`),
    )
  );
}

export function cacheableScreen(pathname: string) {
  return ["/", "/install", "/learn"].includes(pathname);
}
