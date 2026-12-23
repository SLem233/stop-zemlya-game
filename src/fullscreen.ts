import { el } from "./controls";

type WebkitRoot = HTMLElement & { webkitRequestFullscreen?: () => void };
type WebkitDocument = Document & {
  webkitFullscreenElement?: Element;
  webkitExitFullscreen?: () => void;
};

// The visible area can change independently of the layout viewport in a WebView.
function fitViewport() {
  const view = window.visualViewport;
  const width = view?.width || window.innerWidth;
  const height = view?.height || window.innerHeight;
  const style = document.documentElement.style;
  style.setProperty("--view-width", width + "px");
  style.setProperty("--view-height", height + "px");
}

export function fullscreen(showHelp: () => void) {
  const button = el("full");
  const doc = document as WebkitDocument;
  const root = document.documentElement as WebkitRoot;
  const active = () => !!(doc.fullscreenElement || doc.webkitFullscreenElement);
  let tried = false;
  let pending = false;
  let timeout: number | undefined;
  let automatic = false;

  window.addEventListener("resize", fitViewport);
  window.visualViewport?.addEventListener("resize", fitViewport);

  function sync() {
    fitViewport();
    const on = active();
    button.setAttribute(
      "aria-label",
      on ? "Выйти из полноэкранного режима" : "На весь экран",
    );
    button.setAttribute("aria-pressed", String(on));
    if (on) {
      pending = false;
      window.clearTimeout(timeout);
      el("full-hint").hidden = true;
    }
  }
  function failed() {
    if (!pending || active()) return;
    window.clearTimeout(timeout);
    pending = false;
    const hint = el("full-hint");
    hint.hidden = !automatic;
    if (automatic) window.setTimeout(() => (hint.hidden = true), 4500);
    else showHelp();
  }

  // Do not hide the button based on fullscreenEnabled. Some hosts only expose
  // a prefixed API. Others reject the request or silently ignore it.
  async function enter(auto: boolean) {
    if (pending || active()) return;
    tried = true;
    pending = true;
    automatic = auto;
    timeout = window.setTimeout(failed, 1800);
    try {
      if (root.requestFullscreen) {
        // The explicit tap also retries clients that reject the options object.
        if (auto) await root.requestFullscreen({ navigationUI: "hide" });
        else await root.requestFullscreen();
      } else if (root.webkitRequestFullscreen) {
        root.webkitRequestFullscreen();
      } else {
        failed();
      }
      sync();
    } catch {
      failed();
    }
  }

  button.onclick = async () => {
    if (!active()) return enter(false);
    try {
      if (doc.exitFullscreen) await doc.exitFullscreen();
      else doc.webkitExitFullscreen?.();
    } finally {
      sync();
    }
  };
  for (const name of ["fullscreenchange", "webkitfullscreenchange"])
    doc.addEventListener(name, sync);
  for (const name of ["fullscreenerror", "webkitfullscreenerror"])
    doc.addEventListener(name, failed);
  doc.addEventListener("pointerup", (e) => {
    if (tried || e.pointerType !== "touch") return;
    if (
      e.target instanceof Element &&
      e.target.closest("#game,#stick,#stop,#resume,aside")
    )
      void enter(true);
  });

  const copy = el("copy-link");
  const address = el("game-link") as HTMLInputElement;
  address.value = location.origin + location.pathname + "?v=full2";
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(address.value);
      copy.textContent = "Ссылка скопирована";
    } catch {
      address.hidden = false;
      address.focus();
      address.select();
      copy.textContent = "Скопируйте адрес выше";
    }
  };
  sync();
}
