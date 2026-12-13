import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
export async function shelves(page) {
  const $ = (id) => page.locator("#" + id),
    click = (id) => $(id).click();
  await click("toolsTab");
  await page.evaluate(() => {
    let attempts = 0;
    navigator.serviceWorker.register = async () => {
      if (++attempts > 1) return {};
      const installing = new EventTarget();
      installing.state = "installing";
      setTimeout(() => {
        installing.state = "redundant";
        installing.dispatchEvent(new Event("statechange"));
      }, 10);
      return { installing };
    };
    Object.defineProperty(navigator.serviceWorker, "ready", {
      value: Promise.resolve({}),
    });
  });
  await click("installOffline");
  await page.waitForFunction(
    () =>
      document
        .querySelector("#offlineState")
        .textContent.includes("indisponible"),
    null,
    { timeout: 3000 },
  );
  assert.ok(await $("installOffline").isEnabled());
  await click("installOffline");
  assert.match(await $("offlineState").textContent(), /prêt/);
  await $("locale").selectOption("en");
  assert.equal(await $("offlineState").textContent(), "Offline access ready");
  await $("locale").selectOption("fr");
  await click("pin");
  await page.waitForFunction(() =>
    document.querySelector("#message").textContent.includes("bibliothèque"),
  );
  await click("library");
  const visible = () => page.locator("#cards article:visible").count();
  const item = page.locator("#cards article").first();
  const chooser = page.waitForEvent("filechooser");
  await click("importLibrary");
  await (await chooser).setFiles([]);
  const exportOnce = page.waitForEvent("download");
  await click("exportLibrary");
  assert.ok(
    JSON.parse(readFileSync(await (await exportOnce).path())).skins.some(
      (s) => !s.favorite,
    ),
  );
  await item.locator(".organizeCard").click();
  await click("cancelCard");
  await item.locator(".organizeCard").click();
  await $("shelfFolder").fill("Équipe");
  await $("shelfTags").fill("pilote, bleu");
  await click("shelfStar");
  await click("applyCard");
  await $("onlyStars").check();
  assert.equal(await visible(), 1);
  await $("folderList").selectOption("Équipe");
  await item.locator(".organizeCard").click();
  await click("applyCard");
  await $("cardDialog").waitFor({ state: "hidden" });
  assert.equal(await $("folderList").inputValue(), "Équipe");
  await $("findSkin").fill("rouge");
  assert.equal(await visible(), 0);
  await $("findSkin").fill("pilote");
  assert.equal(await visible(), 1);
  await click("shelfClose");
  await click("library");
  await page.waitForSelector("#cards .restore");
  assert.match(await item.textContent(), /Équipe/);
  const download = page.waitForEvent("download");
  await click("exportLibrary");
  const archive = readFileSync(await (await download).path());
  const saved = JSON.parse(archive);
  assert.ok(saved.skins[0].favorite);
  await item.locator(".remove").click();
  await page.waitForSelector("#noItems");
  const upload = async (buffer) => {
    await $("libraryFile").setInputFiles({
      name: "library.json",
      mimeType: "application/json",
      buffer,
    });
    await page.waitForFunction(() => !document.body.inert);
  };
  await upload(Buffer.from("{}"));
  assert.ok(await $("shelfError").textContent());
  const png = await $("atlas").evaluate((c) => c.toDataURL());
  const preset = {
    tool: "pen",
    bold: false,
    values: [
      "1",
      "100",
      "square",
      "90",
      "100",
      "0",
      "off",
      "guild",
      "",
      "serif",
      "grain",
      "25",
      "0",
      "6",
    ],
  };
  const base = {
    ...saved,
    banks: {
      Palette: [["P", ["#00ff00"]]],
      Brush: [
        ["A", preset],
        ["A", { ...preset, tool: "stamp", image: png }],
      ],
      Part: [["C", png]],
    },
  };
  for (const [type, name, value] of [
    ["Palette", "P", ["bad"]],
    ["Palette", "", []],
    ["Brush", "B", { ...preset, tool: "bad" }],
    ["Part", "C", "not png"],
    ["Part", "C", "data:image/png;base64,AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"],
  ]) {
    await upload(
      Buffer.from(
        JSON.stringify({
          ...base,
          banks: { ...base.banks, [type]: [[name, value]] },
        }),
      ),
    );
    assert.ok(await $("shelfError").textContent());
    assert.equal(await visible(), 0);
  }
  await upload(
    Buffer.from(
      JSON.stringify({
        ...base,
        skins: [{ ...base.skins[0], favorite: "true" }],
      }),
    ),
  );
  assert.equal(await visible(), 0);
  await $("libraryFile").evaluate(async (el) => {
    const d = new DataTransfer();
    d.items.add(new File(["x"], "big.json"));
    el.files = d.files;
    Object.defineProperty(el.files[0], "size", { value: 97 * 1024 * 1024 });
    await el.onchange();
  });
  assert.ok(await $("shelfError").textContent());
  await page.evaluate(() => {
    localStorage.removeItem("skin-Part");
    localStorage.setItem("skin-Brush", "[]");
    window.dbOpen = indexedDB.open;
    indexedDB.open = () => {
      throw Error("blocked");
    };
  });
  await upload(Buffer.from(JSON.stringify(base)));
  assert.equal(
    await page.evaluate(() => localStorage.getItem("skin-Part")),
    null,
  );
  assert.equal(
    await page.evaluate(() => localStorage.getItem("skin-Brush")),
    "[]",
  );
  await page.evaluate(() => (indexedDB.open = window.dbOpen));
  const layers = JSON.parse(base.skins[0].text);
  const solid = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const g = canvas.getContext("2d");
    g.fillStyle = "#abcdef";
    g.fillRect(0, 0, 256, 256);
    return canvas.toDataURL();
  });
  layers.stacks[0].push({ canvas: solid, opacity: 100, visible: true });
  base.skins[0].text = JSON.stringify(layers);
  await upload(Buffer.from(JSON.stringify(base)));
  assert.equal(await $("savedBrushes").evaluate((el) => el.length), 2);
  await page.waitForSelector("#cards .restore");
  assert.match(await item.textContent(), /pilote/);
  assert.equal(await item.locator("img").getAttribute("src"), solid);
  await click("shelfClose");
  await page.evaluate(async () => {
    for (const [name, value] of [
      ["backups", { text: "{}", date: 1 }],
      ["scenes", { id: "0000000000000 test" }],
    ]) {
      await new Promise((ok, fail) => {
        const db = indexedDB.open("skincreator-" + name, 1);
        db.onupgradeneeded = () =>
          db.result.createObjectStore(name, {
            keyPath: "id",
            autoIncrement: true,
          });
        db.onsuccess = () => {
          const tx = db.result.transaction(name, "readwrite");
          tx.objectStore(name).put(value);
          tx.oncomplete = () => {
            db.result.close();
            ok();
          };
          tx.onabort = fail;
        };
      });
    }
  });
  await click("storagePanel");
  await $("usage").waitFor();
  assert.match(await $("usage").textContent(), /MiB/);
  const entry = page
    .locator("#storageRows label")
    .filter({ hasText: "Copies de migration" })
    .locator("input")
    .first();
  const copy = page.waitForEvent("download");
  await page.locator("#storageRows button").first().click();
  assert.match((await copy).suggestedFilename(), /skinproj/);
  await entry.check();
  await entry.uncheck();
  assert.ok(await $("cleanSelected").isDisabled());
  await entry.check();
  await page.locator("#storageRows input").last().check();
  await click("cleanSelected");
  await click("cancelClean");
  const count = await page.locator("#storageRows input").count();
  await click("cleanSelected");
  await click("confirmClean");
  await page.waitForFunction(
    (n) => document.querySelectorAll("#storageRows input").length < n,
    count,
  );
  await click("storageClose");
  await page.evaluate(async () => {
    Object.defineProperty(navigator, "storage", {
      value: undefined,
      configurable: true,
    });
    await document.getElementById("storagePanel").onclick();
  });
  assert.match(await $("usage").textContent(), /inconnu/);
  await page.evaluate(() => delete navigator.storage);
  await page.locator("#storageRows input").first().check();
  await click("cleanSelected");
  await page.evaluate(async () => {
    const saved = indexedDB.open;
    indexedDB.open = () => {
      throw Error("blocked");
    };
    try {
      for (const key of ["confirmClean", "storagePanel", "exportLibrary"])
        await document.getElementById(key).onclick();
    } finally {
      indexedDB.open = saved;
    }
  });
  assert.match(await $("message").textContent(), /indisponible/i);
  await click("library");
  await item.locator(".organizeCard").click();
  await page.evaluate(async () => {
    const saved = indexedDB.open;
    indexedDB.open = () => {
      throw Error("blocked");
    };
    try {
      await document.getElementById("applyCard").onclick();
    } finally {
      indexedDB.open = saved;
    }
  });
  await click("shelfClose");
  await click("versions");
  await page.locator("#cards .remove").first().click();
  await click("shelfClose");
}
