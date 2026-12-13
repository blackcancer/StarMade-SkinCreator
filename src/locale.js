import { languages, messages } from "./strings.js";
const $ = (id) => document.getElementById(id);
const storage = "starmade-skincreator.locale";
let locale;
export function t(source) {
  return messages.get(source)[locale];
}
export class InputError extends Error {}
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
