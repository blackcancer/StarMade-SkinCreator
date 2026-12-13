import { t } from "./locale.js";
const $ = (id) => document.getElementById(id);
export function workshops(open, title) {
  const bar = $("workshop"),
    start = $("routes");
  const paths = {
    paintRoute: ["flat", "pen", "ellipse", "polyline", "emit"],
    lightRoute: [
      "sceneTab",
      "isanth",
      "outpost",
      "lightSettings",
      "cameraSlot",
    ],
  };
  let path, step;
  function show() {
    const id = path[step];
    open(id);
    labels();
    $("manualImage").focus({ preventScroll: true });
  }
  function labels() {
    $("stepName").textContent =
      step + 1 + " / " + path.length + " · " + title(path[step]);
    $("backStep").disabled = step === 0;
    $("nextStep").textContent = t(
      step === path.length - 1 ? "Terminer" : "Suivant",
    );
  }
  $("locale").addEventListener("change", () => {
    if (!bar.hidden) labels();
  });
  $("tutorial").onclick = () => {
    bar.hidden = true;
    open("split");
    start.hidden = false;
    $("lightRoute").disabled = $("sceneTab").disabled;
    $("paintRoute").focus();
  };
  for (const [id, steps] of Object.entries(paths)) {
    $(id).onclick = () => {
      path = steps;
      step = 0;
      bar.hidden = false;
      show();
    };
  }
  $("endSteps").onclick = () => {
    bar.hidden = true;
    $("helpTab").focus();
  };
  $("backStep").onclick = () => {
    step--;
    show();
  };
  $("stepName").onclick = show;
  $("nextStep").onclick = () => {
    if (++step === path.length) $("endSteps").click();
    else show();
  };
}

export function support() {
  const dialog = $("supportDialog"),
    preview = $("supportPreview");
  function refresh() {
    const report = {
      version: document.querySelector(".version").textContent,
      language: document.documentElement.lang,
      topic: $("issueTopic").value,
      mode: $("solid").disabled ? "2D" : "WebGL",
      documents: Math.max(1, $("documentTabs").childElementCount),
      session: $("sessionState").dataset.state,
      offline: Boolean(navigator.serviceWorker?.controller),
      pointer: matchMedia("(pointer:coarse)").matches ? "coarse" : "fine",
      viewport: innerWidth <= 800 ? "compact" : "desktop",
      recording: typeof MediaRecorder === "function",
    };
    preview.textContent = JSON.stringify(report, null, 2);
  }
  $("support").onclick = () => {
    refresh();
    dialog.showModal();
  };
  $("issueTopic").onchange = refresh;
  $("saveReport").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([preview.textContent], { type: "application/json" }),
    );
    a.download = "skincreator-diagnostic.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  };
  $("supportClose").onclick = () => dialog.close();
}
