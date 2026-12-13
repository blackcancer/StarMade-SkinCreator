import { decode } from "./project.js";
import { storage, request } from "./library.js";
import { t } from "./locale.js";
const $ = (id) => document.getElementById(id);
export function session() {
  let anchor = null,
    canReplace = true;
  let inflight = false,
    pending,
    enabled = false;
  const indicator = $("sessionState");
  function status(key, label) {
    indicator.dataset.state = key;
    indicator.title = t(label);
    indicator.setAttribute("aria-label", indicator.title);
  }
  async function write() {
    inflight = true;
    while (pending) {
      const record = pending;
      pending = null;
      try {
        await storage((store) => store.put(record), "sessions");
        if (!pending) status("saved", "Session enregistrée");
      } catch {
        status("error", "Session non enregistrée");
      }
    }
    inflight = false;
  }
  function save(tabs, active) {
    if (!enabled) return;
    status("pending", "Enregistrement de la session");
    pending = {
      id: "last",
      date: Date.now(),
      anchor,
      active: tabs.indexOf(active),
      tabs: tabs.map(({ current, history, future, index, selected }) => ({
        current,
        history: history.slice(),
        future: future.slice(),
        index,
        selected,
      })),
    };
    if (!inflight) write();
  }
  async function restore(text) {
    let record;
    anchor = text;
    if (text && JSON.parse(text).version !== 2) {
      try {
        await storage(
          (store) => store.add({ text, date: Date.now() }),
          "backups",
        );
      } catch {
        canReplace = false;
        status("error", "Session non enregistrée");
      }
    }
    try {
      record = await storage((store) => request(store.get("last")), "sessions");
      if (record && record.anchor === text) {
        const projects = await Promise.all(
          record.tabs.map(async (tab) => ({
            ...tab,
            project: await decode(tab.current),
          })),
        );
        return { projects, active: record.active };
      }
    } catch {
      status("error", "Session non enregistrée");
    }
    return null;
  }
  return {
    restore,
    save,
    canReplace: () => canReplace,
    stored(text) {
      anchor = text;
    },
    start() {
      enabled = true;
    },
  };
}
// Keep at most 40 undo steps and cap their total encoded size.
export function appendHistory(history, current) {
  history.push(current);
  let length = 0;
  for (let i = history.length - 1; i >= 0; i--) {
    length += history[i].length;
    if (history.length - i > 40 || length > 48 * 1024 * 1024) {
      history.splice(0, i + 1);
      break;
    }
  }
}
