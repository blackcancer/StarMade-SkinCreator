import assert from "node:assert/strict";
export async function workspace(page) {
  const $ = (id) => page.locator("#" + id),
    click = (id) => $(id).click();
  await click("prefsTab");
  await click("full");
  await page.waitForFunction(() => document.fullscreenElement);
  await click("full");
  await page.waitForFunction(() => !document.fullscreenElement);
  for (const id of ["studio", "panel"]) {
    const grip = await $(id + "Grip").boundingBox();
    const before = await $(id).boundingBox();
    await page.mouse.move(grip.x + 2, grip.y + 3);
    await page.mouse.down();
    await page.mouse.move(grip.x + 22, grip.y + 3);
    await page.mouse.up();
    const after = await $(id).boundingBox();
    assert.notEqual(before.width, after.width);
  }
  await click("swap");
  assert.ok(
    (await $("studio").boundingBox()).x > (await $("panel").boundingBox()).x,
  );
  await click("restoreLayout");
  await click("studioToggle");
  assert.ok(await $("studio").isHidden());
  await click("studioToggle");
  await $("key-pen").fill("e");
  await $("key-pen").press("Tab");
  await $("key-pen").fill("q");
  await $("key-pen").press("Tab");
  await click("erase");
  await page.keyboard.press("q");
  assert.ok(await page.locator("#pen.on").count());
  await $("key-reset").fill("t");
  await $("key-reset").press("Tab");
  await page.keyboard.press("F1");
  await page.locator("#topics button").last().click();
  assert.match(await page.textContent("#try"), /\(T\)/);
  await page.keyboard.press("Escape");
  await click("resetKeys");
  await click("solid");
  await click("reset");
  const name = "Archive QoL";
  await $("name").fill(name);
  await $("name").press("Enter");
  await $("name").blur();
  await page.evaluate(() => {
    const original = IDBObjectStore.prototype.add;
    IDBObjectStore.prototype.add = function (entry) {
      if (entry.manual) {
        IDBObjectStore.prototype.add = original;
        this.transaction.abort();
        return;
      }
      return original.call(this, entry);
    };
  });
  await click("pin");
  await page.waitForFunction(() =>
    document.querySelector("#message").textContent.includes("indisponible"),
  );
  await click("pin");
  await page.waitForFunction(() =>
    document.querySelector("#message").textContent.includes("Ajouté"),
  );
  await page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open("skincreator");
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction("skins", "readwrite");
          const store = tx.objectStore("skins");
          for (let i = 0; i < 32; i++)
            store.add({
              manual: false,
              name: "old" + i,
              date: 1,
              text: localStorage.getItem("skin-v1"),
              image: document.querySelector("#atlas").toDataURL(),
            });
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onabort = reject;
        };
      }),
  );
  await click("library");
  await page.waitForSelector("#cards img");
  assert.match(await page.textContent("#cards"), /Archive QoL/);
  await click("shelfClose");
  await click("fileTab");
  await click("new");
  await page.waitForFunction(() => !document.body.inert);
  await click("library");
  await page.locator("#cards .restore").first().click();
  await page.waitForFunction(() => !document.body.inert);
  assert.equal(await page.inputValue("#name"), name);
  await page.evaluate(async () => {
    // Recovery pruning also calls delete. Abort only the manual card transaction.
    const manualId = await new Promise((resolve, reject) => {
      const req = indexedDB.open("skincreator");
      req.onerror = reject;
      req.onsuccess = () => {
        const db = req.result;
        const rows = db.transaction("skins").objectStore("skins").getAll();
        rows.onsuccess = () =>
          resolve(rows.result.find((entry) => entry.manual).id);
        rows.onerror = reject;
        db.close();
      };
    });
    const original = IDBObjectStore.prototype.delete;
    IDBObjectStore.prototype.delete = function (key) {
      if (key !== manualId) return original.call(this, key);
      IDBObjectStore.prototype.delete = original;
      const r = original.call(this, key);
      this.transaction.abort();
      return r;
    };
  });
  await click("library");
  await page.locator("#cards .remove").first().click();
  await $("shelf").waitFor({ state: "hidden" });
  await page.waitForFunction(() =>
    document.querySelector("#message").textContent.includes("indisponible"),
  );
  await click("library");
  await page.locator("#cards .remove").first().click();
  await page.waitForSelector("#noItems");
  await click("shelfClose");
  await $("name").fill("Archive finale");
  await $("name").blur();
  await click("history");
  await page.locator("#cards .restore").nth(1).click();
  await page.waitForFunction(() => !document.body.inert);
  assert.notEqual(await page.inputValue("#name"), name);
  await click("redo");
  await page.waitForFunction(() => !document.body.inert);
  assert.equal(await page.inputValue("#name"), name);
  await click("redo");
  await page.waitForFunction(() => !document.body.inert);
  assert.equal(await page.inputValue("#name"), "Archive finale");
  await click("compare");
  await $("compareStep").selectOption("0");
  assert.equal(await $("compareStep").inputValue(), "0");
  await $("wipe").evaluate((el) => {
    el.value = 30;
    el.dispatchEvent(new Event("input"));
  });
  assert.match(await $("after").evaluate((el) => el.style.clipPath), /30%/);
  await click("compareClose");
  await click("flat");
  await click("pen");
  await $("atlas").click();
  await page.waitForTimeout(1200);
  await click("versions");
  await page.waitForSelector("#cards .restore");
  assert.equal(await page.locator("#cards .restore").count(), 30);
  assert.doesNotMatch(await page.textContent("#cards"), /old0/);
  await page.locator("#cards .restore").first().click();
  await page.waitForFunction(() => !document.body.inert);
  await page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open("skincreator");
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction("skins", "readwrite");
          tx.objectStore("skins").add({
            manual: true,
            name: "Corrupt",
            text: "!",
            date: 1,
            image: document.querySelector("#atlas").toDataURL(),
          });
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onabort = reject;
        };
      }),
  );
  const prior = await page.inputValue("#name");
  await click("library");
  await page.locator("#cards .restore").first().click();
  await page.waitForFunction(() =>
    document.querySelector("#message").textContent.includes("illisible"),
  );
  assert.equal(await page.inputValue("#name"), prior);
  await click("validate");
  assert.match(await page.textContent("#validation"), /256/);
  await click("paintTab");
}
