import { el } from "./controls";
// Android Chrome grants transient user activation on touch release.
export function fullscreen() {
  const button = el("full");
  if (!document.fullscreenEnabled) {
    button.hidden = true;
    return;
  }
  let tried = false;
  function sync() {
    const active = !!document.fullscreenElement;
    button.setAttribute(
      "aria-label",
      active ? "Выйти из полноэкранного режима" : "На весь экран",
    );
    button.setAttribute("aria-pressed", String(active));
  }
  async function enter() {
    tried = true;
    try {
      await document.documentElement.requestFullscreen({
        navigationUI: "hide",
      });
    } catch {
      button.title = "Нажми, чтобы открыть на весь экран";
    }
  }
  button.onclick = () => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(sync);
    else void enter();
  };
  document.addEventListener("fullscreenchange", sync);
  document.addEventListener("pointerup", (e) => {
    if (tried || document.fullscreenElement || e.pointerType !== "touch")
      return;
    if (
      e.target instanceof Element &&
      e.target.closest("#game,#stick,#stop,#resume,aside")
    )
      void enter();
  });
  sync();
}
