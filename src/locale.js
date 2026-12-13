import { languages, messages } from "./strings.js";
import { topics } from "./guide.js";
const $ = (id) => document.getElementById(id);
const storage = "starmade-skincreator.locale";
let locale;
export function t(source) {
  return messages.get(source)[locale];
}
export class InputError extends Error {}
const fold = (text) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
export function installLocale(refresh) {
  const select = $("locale");
  const bindings = [];
  // Capture only static interface copy, before user documents or SVGs are mounted.
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode,
      source = node.data.trim().replace(/\s+/gu, " ");
    if (messages.has(source)) bindings.push(() => (node.data = t(source)));
  }
  for (const attr of ["title", "aria-label", "placeholder"]) {
    for (const el of document.querySelectorAll("[" + attr + "]")) {
      const source = el.getAttribute(attr);
      bindings.push(() => el.setAttribute(attr, t(source)));
    }
  }
  function display(code) {
    locale = languages.indexOf(code);
    if (locale < 0) locale = 1;
    select.value = document.documentElement.lang = languages[locale];
    for (const apply of bindings) apply();
  }
  let preferred;
  try {
    preferred = localStorage.getItem(storage);
  } catch {
    preferred = null;
  }
  display(preferred || navigator.language.split("-")[0]);
  select.onchange = () => {
    display(select.value);
    refresh();
    try {
      localStorage.setItem(storage, select.value);
    } catch {
      /* The session still uses the selected language. */
    }
  };
}
export function installGuide(shortcuts) {
  const dialog = $("guideDialog"),
    search = $("find"),
    list = $("topics");
  function filter() {
    const term = fold(search.value.trim());
    let count = 0;
    for (const entry of list.children) {
      entry.hidden = !fold(entry.textContent).includes(term);
      if (!entry.hidden) count++;
    }
    $("empty").hidden = count > 0;
  }
  function show(index) {
    const [target, title, body] = topics[index];
    $("heading").textContent = title[locale];
    $("instructions").textContent = body[locale]
      .replace("(P)", "(" + $("key-polyline").value.toUpperCase() + ")")
      .replace("(O)", "(" + $("key-ellipse").value.toUpperCase() + ")");
    const go = $("try");
    go.textContent = t(
      { game: "Export pour le jeu", open: "Ouvrir", reset: "Recentrer (R)" }[
        target
      ] || "Essayer",
    );
    go.textContent = go.textContent.replace(
      "(R)",
      "(" + $("key-reset").value.toUpperCase() + ")",
    );
    go.disabled = $(target).disabled;
    go.onclick = () => {
      dialog.close();
      $(target).click();
    };
    Array.from(list.children).forEach((el, i) =>
      el.classList.toggle("on", i === index),
    );
  }
  $("help").onclick = () => {
    list.replaceChildren();
    for (const [i, [, title, body]] of topics.entries()) {
      const b = document.createElement("button");
      b.textContent = title[locale];
      const description = document.createElement("span");
      description.hidden = true;
      description.textContent = body[locale];
      b.append(description);
      b.onclick = () => show(i);
      list.append(b);
    }
    $("keys").replaceChildren();
    for (const [key, name] of shortcuts()) {
      const item = document.createElement("div"),
        kbd = document.createElement("kbd");
      kbd.textContent = key;
      item.append(kbd, t(name));
      $("keys").append(item);
    }
    search.value = "";
    filter();
    show(0);
    dialog.showModal();
    search.focus();
  };
  search.oninput = () => {
    filter();
    const match =
      Array.from(list.children).find((b) =>
        fold(b.firstChild.data).includes(fold(search.value.trim())),
      ) || list.querySelector("button:not([hidden])");
    if (match) match.click();
    $("article").hidden = !match;
  };
  dialog.onclose = () => {
    $("article").hidden = false;
  };
  $("close").onclick = () => dialog.close();
}
