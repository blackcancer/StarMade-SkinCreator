const prefix = "skincreator-shell-";
export function offline(scope, files, revision) {
  const current = prefix + revision;
  async function install() {
    const cache = await scope.caches.open(current);
    for (let i = 0; i < files.length; i += 12)
      await cache.addAll(files.slice(i, i + 12));
  }
  async function activate() {
    const names = await scope.caches.keys();
    for (const name of names)
      if (name.startsWith(prefix) && name !== current)
        await scope.caches.delete(name);
    await scope.clients.claim();
  }
  async function answer(request) {
    const cache = await scope.caches.open(current);
    // This cache contains only public, same-origin build files. ES module loads
    // can add an Origin header absent from the initial precache request.
    const local = await cache.match(request, {
      ignoreSearch: true,
      ignoreVary: true,
    });
    return local || scope.fetch(request);
  }
  scope.addEventListener("install", (e) => e.waitUntil(install()));
  scope.addEventListener("activate", (e) => e.waitUntil(activate()));
  scope.addEventListener("fetch", (e) => {
    if (
      e.request.method === "GET" &&
      new URL(e.request.url).origin === scope.location.origin
    )
      e.respondWith(answer(e.request));
  });
}
export async function register(available, button, display) {
  if (!available) {
    button.disabled = true;
    return;
  }
  button.onclick = async () => {
    button.disabled = true;
    try {
      const registration = await available.register("./worker.js");
      // ready never rejects if the first install fails (e.g. quota exceeded).
      const worker = registration.installing;
      if (worker && !registration.active)
        await new Promise((resolve, reject) => {
          function changed() {
            if (worker.state === "redundant") reject();
            else if (worker.state === "activated") resolve();
            else return;
            worker.removeEventListener("statechange", changed);
          }
          worker.addEventListener("statechange", changed);
          changed();
        });
      await available.ready;
      display("Accès hors ligne prêt");
      return registration;
    } catch {
      display("Accès hors ligne indisponible");
      button.disabled = false;
    }
  };
  if (available.controller) display("Accès hors ligne prêt");
}
