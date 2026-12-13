import assert from "node:assert/strict";
export async function sessions(browser, url, total) {
  const page = await browser.newPage({
    locale: "fr",
    viewport: { width: 1440, height: 900 },
  });
  const $ = (id) => page.locator("#" + id),
    click = (id) => $(id).click();
  const saved = () => page.evaluate(() => localStorage.getItem("skin-v1"));
  const rename = async (value) => {
    await $("name").fill(value);
    await $("name").blur();
  };
  const ready = async () => {
    await page.waitForSelector("body.ready");
    await page.waitForFunction(() => !document.body.inert);
  };
  try {
    await page.goto(url);
    await ready();
    const old = JSON.parse(await saved());
    delete old.version;
    delete old.areas;
    await page.evaluate(
      (value) => localStorage.setItem("skin-v1", JSON.stringify(value)),
      old,
    );
    total.merge(await page.evaluate(() => window.__coverage__));
    await page.reload();
    await ready();
    const backups = await page.evaluate(
      async () =>
        new Promise((resolve) => {
          const db = indexedDB.open("skincreator-backups");
          db.onsuccess = () => {
            const req = db.result
              .transaction("backups")
              .objectStore("backups")
              .getAll();
            req.onsuccess = () => {
              db.result.close();
              resolve(req.result);
            };
          };
        }),
    );
    assert.ok(backups.some((entry) => entry.text === JSON.stringify(old)));
    await rename("Original");
    await click("fileTab");
    await click("newTab");
    await ready();
    await rename("Variante");
    await rename("Essai");
    await click("undo");
    await ready();
    await page.waitForFunction(
      () => document.querySelector("#sessionState").dataset.state === "saved",
    );
    const current = await saved();
    total.merge(await page.evaluate(() => window.__coverage__));
    await page.reload();
    await ready();
    assert.equal(await saved(), current);
    assert.deepEqual(
      await page.locator("#documentTabs button").allTextContents(),
      ["Original", "Variante"],
    );
    await click("redo");
    await ready();
    assert.equal(await $("name").inputValue(), "Essai");
    await page.locator("#documentTabs button").first().click();
    assert.equal(await $("name").inputValue(), "Original");
    await click("undo");
    await ready();
    assert.equal(await $("name").inputValue(), old.name);
    await click("fileTab");
    await click("closeTab");
    await click("confirmClose");
    await page.waitForFunction(
      () => document.querySelector("#sessionState").dataset.state === "saved",
    );
    total.merge(await page.evaluate(() => window.__coverage__));
    await page.reload();
    await ready();
    assert.equal(await $("name").inputValue(), "Essai");
    assert.equal(await page.locator("#documentTabs button").count(), 0);
    await page.evaluate(() => {
      const previous = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key === "skin-v1") throw Error("full");
        return previous.call(this, key, value);
      };
    });
    await rename("Large");
    await page.waitForFunction(
      () => document.querySelector("#sessionState").dataset.state === "saved",
    );
    assert.equal(JSON.parse(await saved()).name, "Essai");
    total.merge(await page.evaluate(() => window.__coverage__));
    await page.reload();
    await ready();
    assert.equal(await $("name").inputValue(), "Large");
    await page.evaluate(() => {
      window.oldOpen = indexedDB.open;
      indexedDB.open = (name, ...args) => {
        if (name === "skincreator-sessions") throw Error("blocked");
        return window.oldOpen.call(indexedDB, name, ...args);
      };
    });
    await rename("blocked");
    await page.waitForFunction(
      () => document.querySelector("#sessionState").dataset.state === "error",
    );
    await page.addInitScript(() => {
      const old = indexedDB.open;
      indexedDB.open = function (name, ...args) {
        if (name === "skincreator-sessions") throw Error("blocked");
        return old.call(this, name, ...args);
      };
    });
    total.merge(await page.evaluate(() => window.__coverage__));
    await page.reload();
    await ready();
    assert.equal(await $("name").inputValue(), "blocked");
    await page.evaluate(
      (v) => localStorage.setItem("skin-v1", JSON.stringify(v)),
      old,
    );
    await page.addInitScript(() => {
      indexedDB.open = () => {
        throw Error("blocked");
      };
    });
    total.merge(await page.evaluate(() => window.__coverage__));
    await page.reload();
    await ready();
    assert.equal(await $("name").inputValue(), old.name);
    assert.deepEqual(JSON.parse(await saved()), old);
  } finally {
    total.merge(await page.evaluate(() => window.__coverage__));
    await page.close();
  }
}
