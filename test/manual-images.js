// Capture real translated controls in an empty profile. Run after npm run build.
import { format } from "prettier";
import { chromium } from "playwright";
import { preview } from "vite";
import { mkdir, writeFile } from "node:fs/promises";
import { languages } from "../src/strings.js";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
const screens = {};
try {
  const page = await browser.newPage({
    locale: "fr",
    viewport: { width: 1540, height: 1100 },
  });
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForSelector("body.ready");
  assert.ok(await page.isEnabled("#solid"));
  await page.addStyleTag({ content: "#manualTip{display:none!important}" });
  for (const lang of languages) {
    screens[lang] = {};
    const dir = "public/manual/" + lang;
    await mkdir(dir, { recursive: true });
    await page.selectOption("#locale", lang);
    const click = (id) =>
      page.evaluate((id) => document.getElementById(id).click(), id);
    const shot = async (id, labels, ...selectors) => {
      const { clip, marks } = await page.evaluate(
        ({ selectors, id }) => {
          const rects = selectors.map((selector) => {
            const el = document.querySelector(selector);

            const rect = el.getBoundingClientRect();
            if (!rect.width || !rect.height) throw Error(selector);
            return rect;
          });
          const panel = document
            .querySelector(selectors[0])
            .closest("aside,dialog,#routes");
          const bounds = panel?.getBoundingClientRect();
          const stage = document
            .getElementById("stage")
            .getBoundingClientRect();
          const menu = document
            .querySelector(selectors[0])
            .closest("#ribbon,nav")
            ?.getBoundingClientRect();
          const path = selectors[0] === "#finishPath";
          const gutter = menu ? 5 : path ? 110 : 46;
          const left =
            bounds?.left ??
            Math.max(
              0,
              Math.floor(Math.min(...rects.map((r) => r.left))) - gutter,
            );
          const top = Math.max(
            menu?.top ?? bounds?.top ?? 0,
            Math.floor(Math.min(...rects.map((r) => r.top))) -
              (path ? 275 : 28),
          );
          const right =
            panel?.id === "tools"
              ? document.querySelector("#studio").getBoundingClientRect().right
              : (bounds?.right ??
                Math.min(
                  innerWidth,
                  Math.ceil(Math.max(...rects.map((r) => r.right))) + gutter,
                ));
          const bottom = Math.min(
            menu?.bottom ?? stage.bottom,
            Math.ceil(Math.max(...rects.map((r) => r.bottom))) + 22,
          );
          const clip =
            panel?.tagName === "DIALOG" || panel?.id === "routes"
              ? {
                  x: bounds.x,
                  y: bounds.y,
                  width: bounds.width,
                  height: bounds.height,
                }
              : selectors[0] === "#model" ||
                  (selectors[0] === "#light" && id !== "reset")
                ? {
                    x: stage.x,
                    y: stage.y,
                    width: stage.width,
                    height: stage.height,
                  }
                : {
                    x: left,
                    y: top,
                    width: right - left,
                    height: bottom - top,
                  };
          return {
            clip,
            marks: rects.map((r) =>
              [r.x - clip.x, r.y - clip.y, r.width, r.height].map(Math.round),
            ),
          };
        },
        { selectors, id },
      );
      const png = await page.screenshot({
        path: dir + "/" + id + ".png",
        clip,
      });
      screens[lang][id] = {
        width: png.readUInt32BE(16),
        height: png.readUInt32BE(20),
        marks,
        labels: labels.split("|"),
      };
    };
    await click("paintTab");
    await click("pen");
    await page.setViewportSize({ width: 1360, height: 736 });
    await click("split");
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    );
    await shot("split", "3D|2D", "#model", "#atlas");
    await click("solid");
    await page.setViewportSize({ width: 1540, height: 1100 });
    await shot("hand", "Réduire|Agrandir", "#less", "#more");
    await shot("pick", "Couleur|Code hexadécimal", "#spectrum", "#hex");
    await shot("emit", "Casque|Émission", "#head", "#emit");
    await shot(
      "pen",
      "Ajouter un calque|Opacité du calque",
      "#add",
      "#opacity",
    );
    await shot("flat", "Symétrie 3D|Noms des zones UV", "#mirror", "#labels");
    await click("showSeams");
    await page.locator("#fixSeams").scrollIntoViewIfNeeded();
    await shot(
      "showSeams",
      "Écarts aux coutures UV|Harmoniser les coutures",
      "#showSeams",
      "#fixSeams",
    );
    await click("showSeams");
    await click("solid");
    await click("snapOptions");
    await page.locator("#clearGuides").scrollIntoViewIfNeeded();
    await shot(
      "snapOptions",
      "Règles et guides|Effacer les guides",
      "#rulers",
      "#clearGuides",
    );
    await click("snapOptions");
    await click("paintTab");
    await page.selectOption("#brushShape", "custom");
    await shot("paintTab", "Forme|Hauteur", "#brushShape", "#ratio");
    await page.selectOption("#brushShape", "round");
    await click("brushBank");
    await shot(
      "brushBank",
      "Nom de la brosse|Pression du stylet",
      "#brushName",
      "#pressure",
    );
    await click("brushBank");
    await click("openColors");
    await click("extractColors");
    await shot(
      "openColors",
      "Code hexadécimal|Appliquer la palette",
      "#labHex",
      "#mapColors",
    );
    await click("labClose");
    await shot("ellipse", "Ligne|Rectangle", "#line", "#rect");
    await click("flat");
    await click("polyline");
    const box = await page.locator("#atlas").boundingBox();
    for (const [x, y] of [
      [0.38, 0.86],
      [0.44, 0.705],
      [0.56, 0.705],
      [0.62, 0.86],
    ])
      await page.mouse.click(box.x + x * box.width, box.y + y * box.height);
    await page.mouse.move(2, 2);
    await shot(
      "polyline",
      "Valider|Relier au départ",
      "#finishPath",
      "#closePath",
    );
    await click("cancelPath");
    await click("solid");
    for (const [tool, id, selector, label] of [
      ["fill", "fill", "#tolerance", "Tolérance"],
      ["clone", "cloneTool", "#sampleClone", "Définir la source"],
      ["linear", "gradientTool", "#secondary", "Seconde couleur"],
      ["noise", "noiseTool", "#material", "Matière"],
      ["pattern", "patternTool", "#factions", "Emblèmes de faction"],
    ]) {
      await page.selectOption("#brushTool", tool);
      await shot(id, "Outil|" + label, "#brushTool", selector);
    }
    await click("placeItem");
    await page.locator("#model").click({
      position: await page.locator("#model").evaluate((c) => ({
        x: c.clientWidth / 2,
        y: c.clientHeight * 0.47,
      })),
    });
    await page.locator("#itemDialog").waitFor();
    await shot("placeItem", "Largeur|Angle", "#itemWidth", "#itemRotation");
    await click("discardItem");
    await page.selectOption("#brushTool", "dither");
    await shot("matrix", "Matrice|Densité", "#matrix", "#level");
    await page.selectOption("#brushTool", "linear");
    await click("addStop");
    await shot(
      "addStop",
      "Position|Ajouter une étape",
      "#stopList input[type=range]",
      "#addStop",
    );
    await page.locator("#stopList button").click();
    await click("pen");
    await click("tipEditor");
    await page.locator("#brushSize").fill("16");
    await shot("tipEditor", "Taille|Hauteur", "#brushSize", "#brushHeight");
    await click("cancelTip");
    await click("solid");
    await click("selectTab");
    await shot("selectTab", "Rectangle|Tolérance", "#marquee", "#tolerance");
    await shot("lasso", "Miroir X|Déplacer", "#flipX", "#moveArea");
    await click("areaBank");
    await shot(
      "areaBank",
      "Dilater|Nom de la sélection",
      "#expandArea",
      "#areaName",
    );
    await click("areaBank");
    await click("partsLibrary");
    await page.locator("#removePart").scrollIntoViewIfNeeded();
    await shot(
      "partsLibrary",
      "Nom du composant|Charger",
      "#partName",
      "#loadPart",
    );
    await click("partsLibrary");
    await click("layersTabButton");
    await shot("layersTabButton", "Fusion|Fusionner", "#blend", "#merge");
    await click("organize");
    await page.locator("#filterType").scrollIntoViewIfNeeded();
    await shot(
      "organize",
      "Filtrer par nom|Filtrer par type",
      "#filterName",
      "#filterType",
    );
    await click("organize");
    await click("effects");
    await page.locator("#fx-shadow").scrollIntoViewIfNeeded();
    await shot("effects", "Contour|Ombre portée", "#fx-outline", "#fx-shadow");
    await click("effects");
    await click("addCorrection");
    await page.locator("#gamma").scrollIntoViewIfNeeded();
    await shot("addCorrection", "Teinte|Gamma", "#toneHue", "#gamma");
    await click("delete");
    await click("sceneTab");
    await shot(
      "lockCamera",
      "Verrouiller la caméra|Verrouiller la pose",
      "#lockCamera",
      "#lockPose",
    );
    await shot("sceneTab", "Éclairage|Animation", "#lighting", "#animation");
    for (const [id, title, first, second] of [
      [
        "interiors",
        "Orientation|Importer un blueprint",
        "#bearing",
        "#openBlueprint",
      ],
      [
        "sceneBank",
        "Nom de la scène|Enregistrer la scène",
        "#sceneName",
        "#saveScene",
      ],
      [
        "lightSettings",
        "Exposition|Ombres dynamiques",
        "#exposure",
        "#shadows",
      ],
      ["rig", "Articulation|Ajouter une copie figée", "#bone", "#addActor"],
      ["motion", "Durée (s)|Enregistrer", "#duration", "#record"],
    ]) {
      await click(id);
      await page.locator(second).scrollIntoViewIfNeeded();
      await shot(id, title, first, second);
      await click(id);
    }
    await page.locator("#ghost").scrollIntoViewIfNeeded();
    await shot(
      "separation",
      "Sélectionner les UV|Opacité 3D",
      "#selectPart",
      "#ghost",
    );
    for (const id of [
      "cockpit",
      "hangar",
      "corridor",
      "engine",
      "space",
      "alert",
      "isanth",
      "outpost",
    ]) {
      await page.selectOption("#lighting", id);
      await shot(id, "Éclairage de nuit|Recentrer", "#light", "#reset");
    }
    await click("explore");
    await shot(
      "explore",
      "Première personne|Avancer",
      "#eyeView",
      "#walkForward",
    );
    await click("tourClose");
    await page.selectOption("#lighting", "studio");
    await page.locator("#renderHD").scrollIntoViewIfNeeded();
    await shot(
      "cameraSlot",
      "Caméra|Rendu PNG transparent",
      "#cameraSlot",
      "#renderHD",
    );
    await click("toolsTab");
    await shot(
      "toolsTab",
      "Bibliothèque|Vérifier le skin",
      "#library",
      "#validate",
    );
    await click("library");
    await page.locator("#folderList option").waitFor({ state: "attached" });
    await shot("library", "Rechercher|Favoris", "#findSkin", "#onlyStars");
    await click("shelfClose");
    await click("wardrobe");
    await page.locator("#propagate").scrollIntoViewIfNeeded();
    await shot(
      "wardrobe",
      "Grade|Actualiser les variantes",
      "#uniformRank",
      "#propagate",
    );
    await click("wardrobe");
    await page.locator("#installOffline").scrollIntoViewIfNeeded();
    await shot(
      "storagePanel",
      "Versions|Gérer le stockage",
      "#versions",
      "#storagePanel",
    );
    await shot(
      "installOffline",
      "Gérer le stockage|Activer le mode hors ligne",
      "#storagePanel",
      "#installOffline",
    );
    await click("auditSkin");
    await shot(
      "auditSkin",
      "Corps|Casque",
      "#auditRows tr:first-child td:first-child",
      "#auditRows tr:last-child td:first-child",
    );
    await click("auditClose");
    await click("prefsTab");
    await shot(
      "prefsTab",
      "Plein écran|Réinitialiser la disposition",
      "#full",
      "#restoreLayout",
    );
    await page
      .locator("#resetKeys")
      .evaluate((el) => el.scrollIntoView({ block: "end" }));
    await shot(
      "shortcuts",
      "Crayon|Réinitialiser les touches",
      "#key-pen",
      "#resetKeys",
    );
    await click("layouts");
    await page.locator("#removeLayout").scrollIntoViewIfNeeded();
    await shot(
      "layouts",
      "Échelle de l’interface|Charger",
      "#uiScale",
      "#loadLayout",
    );
    await click("layouts");
    await click("commandButton");
    await shot(
      "commandButton",
      "Rechercher une commande|Épingler",
      "#commandQuery",
      "#commandList>div:nth-child(3)>button:last-child",
    );
    await click("closeCommands");
    await click("editTab");
    await shot(
      "editTab",
      "Annuler|Coller",
      "#undo",
      '[data-command="pasteArea"]',
    );
    await click("fileTab");
    await click("home");
    await page.waitForSelector("#recentProjects button");
    await shot(
      "home",
      "Modèle de départ|Versions",
      "#template",
      "#homeRecovery",
    );
    await click("homeClose");
    await shot("open", "Ouvrir|Enregistrer", "#open", "#save");
    await shot("game", "Export pour le jeu|Exporter", "#game", "#export");
    await shot("newTab", "Nouvel onglet|Nouveau", "#newTab", "#new");
    await shot("fileTab", "Fichier|Enregistrer", "#fileTab", "#save");
    await click("viewTab");
    await shot(
      "viewTab",
      "3D|Tracé UV sur la texture",
      '[data-command="solid"]',
      '[data-command="uv"]',
    );
    await page.locator("#popView").scrollIntoViewIfNeeded();
    await shot(
      "magnifier",
      "Loupe|Détacher la vue 3D",
      "label:has(#magnifier)",
      "#popView",
    );
    await shot("reset", "Éclairage de nuit|Recentrer", "#light", "#reset");
    await click("helpTab");
    await click("tutorial");
    await shot("tutorial", "Peinture|Éclairage", "#paintRoute", "#lightRoute");
    await click("close");
    await click("support");
    await shot("support", "Sujet|Enregistrer", "#issueTopic", "#saveReport");
    await click("supportClose");
    console.log(lang, "OK");
  }
  await writeFile(
    "src/screens.js",
    await format("export const screens = " + JSON.stringify(screens) + ";", {
      parser: "babel",
    }),
  );
} finally {
  await browser.close();
  await server.close();
}
