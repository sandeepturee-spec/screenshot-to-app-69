import { cacheableScreen, refusesOfflineWorker } from "./pwa-policy";

export async function registerOfflineSupport() {
  if (!("serviceWorker" in navigator)) return;
  if (
    refusesOfflineWorker(
      location.hostname,
      window.self !== window.top,
      import.meta.env.PROD,
      location.search,
    )
  ) {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(
      registrations
        .filter((registration) =>
          [registration.active, registration.waiting, registration.installing].some(
            (worker) =>
              worker &&
              new URL(worker.scriptURL).origin === location.origin &&
              new URL(worker.scriptURL).pathname === "/sw.js",
          ),
        )
        .map((registration) => registration.unregister()),
    );
    return;
  }
  const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
  if (cacheableScreen(location.pathname)) {
    try {
      const cache = await caches.open(`workbox-runtime-${registration.scope}`);
      if (!(await cache.match(location.pathname))) await cache.add(location.pathname);
    } catch {
      /* The first visit can be offline; do not block startup. */
    }
  }
}
