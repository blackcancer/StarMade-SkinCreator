import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright";
import { preview } from "vite";

// Serve the two builds at the same origin, with a single switch between them.
// Neither build is modified and no game data is used.
const previous = process.env.PREVIOUS_BUILD;
assert.ok(previous, "Set PREVIOUS_BUILD to the deployed build to be upgraded");
const version = (root) =>
  readFileSync(resolve(root, "index.html"), "utf8").match(
    /class="version">([^<]+)</,
  )[1];
assert.notEqual(version(previous), version("dist"));
const serve = (root, port) =>
  preview({
    build: { outDir: resolve(root) },
    preview: { host: "127.0.0.1", port, strictPort: true },
  });
let server = await serve(previous, 0);
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const context = await browser.newContext({
    locale: "fr",
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();
  const click = (id) => page.click("#" + id);
  const ready = async (p) =>
    p.waitForFunction(
      () => document.body.classList.contains("ready") && !document.body.inert,
      null,
      { timeout: 60000 },
    );
  await page.goto(url);
  await ready(page);
  assert.equal(await page.textContent(".version"), version(previous));
  await click("toolsTab");
  await click("installOffline");
  await page.waitForFunction(() => navigator.serviceWorker.controller, null, {
    timeout: 120000,
  });
  await click("fileTab");
  await click("newTab");
  await ready(page);
  await page.fill("#name", "Migration");
  await page.locator("#name").blur();
  await click("add");
  await page.waitForFunction(
    () => document.querySelector("#sessionState").dataset.state === "saved",
  );
  const old = await page.evaluate(async () => ({
    cache: await caches.keys(),
    project: localStorage.getItem("skin-v1"),
  }));
  await server.close();
  server = await serve("dist", Number(new URL(url).port));
  await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready;
    window.skinRegistration = registration;
    await registration.update();
  });
  await page.waitForFunction(
    () => window.skinRegistration.waiting?.state === "installed",
    null,
    { timeout: 120000 },
  );
  assert.equal(await page.textContent(".version"), version(previous));
  const newCache = await page.evaluate(async (previous) => {
    const key = (await caches.keys()).find((k) => !previous.includes(k));
    const store = await caches.open(key);
    const home = await store.match(location.href, { ignoreVary: true });
    return {
      key,
      html: await home.text(),
      entries: (await store.keys()).length,
    };
  }, old.cache);
  assert.equal(newCache.html, readFileSync("dist/index.html", "utf8"));
  console.log("New cache ready", newCache.entries);
  await page.close();
  const client = await context.newPage();
  await context.setOffline(true);
  await client.goto(url);
  await ready(client);
  assert.equal(await client.textContent(".version"), version("dist"));
  assert.equal(await client.locator("#documentTabs button").count(), 2);
  assert.equal(await client.inputValue("#name"), "Migration");
  assert.ok(
    (await client.evaluate(() => localStorage.getItem("skin-v1"))) ===
      old.project,
  );
  const active = await client.evaluate(() => caches.keys());
  assert.deepEqual(active, [newCache.key]);
  assert.ok(!old.cache.includes(active[0]));
  await client.click("#undo");
  await ready(client);
  assert.equal(await client.locator("#layers>div").count(), 1);
  await client.click("#redo");
  await ready(client);
  assert.ok(
    (await client.evaluate(() => localStorage.getItem("skin-v1"))) ===
      old.project,
  );
  console.log(
    version(previous),
    "=>",
    version("dist"),
    "offline upgrade, session, undo and redo OK",
  );
} finally {
  await browser.close();
  await server.close();
}
