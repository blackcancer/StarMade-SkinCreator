const $ = (id) => document.getElementById(id);
export function ribbon() {
  const tabs = [...$("studioTabs").children];
  function expand(open) {
    $("ribbon").hidden = !open;
    $("foldRibbon").setAttribute("aria-expanded", open);
  }
  $("foldRibbon").onclick = () => expand($("ribbon").hidden);
  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener("click", () => {
      expand(true);
      for (const entry of tabs) {
        entry.classList.toggle("on", entry === tab);
        entry.setAttribute("aria-pressed", entry === tab);
        $(entry.getAttribute("aria-controls")).hidden = entry !== tab;
      }
    });
    tab.onkeydown = (e) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!step) return;
      e.preventDefault();
      let next = index;
      do next = (next + step + tabs.length) % tabs.length;
      while (tabs[next].disabled);
      tabs[next].focus();
      tabs[next].click();
    };
  }
  // Delegate to the live controls so actions share history and WebGL availability.
  for (const button of document.querySelectorAll("[data-command]")) {
    const target = $(button.dataset.command);
    const sync = () => {
      button.disabled = target.disabled;
      button.classList.toggle("on", target.classList.contains("on"));
    };
    new MutationObserver(sync).observe(target, {
      attributes: true,
      attributeFilter: ["class", "disabled", "aria-pressed"],
    });

    sync();
    button.onclick = () => target.click();
  }
  $("language").onclick = () => $("locale").focus();
  $("shortcuts").onclick = () => $("key-pen").focus();
  $("tutorial").onclick = () => {
    $("help").click();
    $("try").focus();
  };
  $("keyHelp").onclick = () => {
    $("help").click();
    $("keys").scrollIntoView();
  };
}
