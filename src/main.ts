import { fullscreen } from "./fullscreen";
import Phaser from "phaser";
import "./style.css";
import { park, canopy } from "./park";
import { kid } from "./kid";
import { Round } from "./game";
import { Controls, el } from "./controls";
import { rules } from "./config";
class Playground extends Phaser.Scene {
  round = new Round();
  control!: Controls;
  views: Phaser.GameObjects.Container[] = [];
  menu = document.querySelector("section")!;
  message = document.querySelector("output")!;
  setPaused(value: boolean, help = false) {
    el("full-help").hidden = !help;
    el("pause-title").hidden = help;
    el("restart").hidden = help;
    if (help) {
      el("copy-link").textContent = "Скопировать ссылку";
      el("game-link").hidden = true;
    }
    this.round.paused = value;
    this.menu.hidden = !value;
    this.control.keys.clear();
    this.control.release();
  }
  create() {
    fullscreen(() => this.setPaused(true, true));
    canopy();
    const texture = (
      name: string,
      w: number,
      h: number,
      draw: (ctx: CanvasRenderingContext2D) => void,
    ) => {
      const tex = this.textures.createCanvas(name, w * 2, h * 2)!;
      tex.context.scale(2, 2);
      draw(tex.context);
      tex.refresh();
    };
    texture("field", 1280, 720, park);
    this.add.image(0, 0, "field").setOrigin(0).setScale(0.5);
    for (const p of this.round.list) {
      for (let i = 0; i < 24; i++)
        texture(p.id + "-" + i, 160, 144, (c) =>
          kid(c, p.id, (i * Math.PI) / 6, i >= 12),
        );
      const shadow = this.add.ellipse(-9, 1, 85, 25, 0x22441a, 0.35);
      const ring = this.add.graphics();
      const sprite = this.add
        .image(0, 8, p.id + "-0")
        .setScale(0.5)
        .setOrigin(0.5, 1);
      const marker = this.add.graphics();
      const count = this.add
        .text(0, 0, "", {
          font: "900 26px Nunito",
          color: "#ffffff",
          stroke: "#075952",
          strokeThickness: 7,
        })
        .setOrigin(0.5);
      this.views.push(
        this.add.container(0, 0, [shadow, ring, sprite, marker, count]),
      );
    }
    this.control = new Controls(
      () => this.setPaused(!this.round.paused),
      () => this.round.stop(),
      () => {
        this.round = new Round();
        this.setPaused(false);
      },
    );
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && !this.round.paused) this.setPaused(true);
    });
    window.addEventListener("blur", () => {
      if (!this.round.paused) this.setPaused(true);
    });
    matchMedia("(orientation:portrait)").addEventListener("change", (e) => {
      if (e.matches) this.setPaused(true);
    });
  }
  update(_: number, ms: number) {
    const r = this.round;
    if (r.paused || matchMedia("(orientation:portrait)").matches) return;
    let remaining = Math.min(0.08, ms / 1000);
    while (remaining > 0) {
      const dt = Math.min(remaining, 1 / 60);
      r.tick(dt, this.control.vector);
      remaining -= dt;
    }
    for (const p of r.list) {
      const v = this.views[p.id],
        tag = p === r.tag,
        me = !p.id;
      v.setPosition(p.x, p.y)
        .setDepth(p.y)
        .setScale(0.69 + p.y * 0.00044);
      const [, ring, sprite, marker, count] = v.list as [
        unknown,
        Phaser.GameObjects.Graphics,
        Phaser.GameObjects.Image,
        Phaser.GameObjects.Graphics,
        Phaser.GameObjects.Text,
      ];
      sprite
        .setTexture(
          p.id +
            "-" +
            ((Math.round((p.stride * 6) / Math.PI) % 12) + (tag ? 12 : 0)),
        )
        .setFlipX(p.facing < 0);
      const color = tag ? 0xff2a12 : 0x0084ff;
      ring.clear();
      marker.clear();
      // Keep the role visible when heads touch the top edge.
      const nearTop = p.y < 165;
      marker.setPosition(
        nearTop ? (p.x > 1100 ? -77 : 77) : 0,
        nearTop ? 94 : 0,
      );

      if (tag || me) {
        ring
          .lineStyle(14, color, 0.3)
          .strokeEllipse(0, -2, 114, 44)
          .lineStyle(7, color)
          .strokeEllipse(0, -2, 114, 44)
          .lineStyle(2, 0xffffff)
          .strokeEllipse(0, -2, 114, 44);
      }
      if (me) {
        const x = tag ? -22 : 0;
        marker
          .fillStyle(0xffffff)
          .fillTriangle(x - 24, -180, x + 24, -180, x, -141);
        marker
          .fillStyle(0x0879ff)
          .fillTriangle(x - 18, -176, x + 18, -176, x, -149);
      }
      if (tag) {
        const x = me ? 19 : 0;
        marker
          .fillStyle(0xffffff)
          .fillRoundedRect(x - 11, -193, 22, 37, 10)
          .fillCircle(x, -149, 10);
        marker
          .fillStyle(0xff2112)
          .fillRoundedRect(x - 7, -189, 14, 30, 7)
          .fillCircle(x, -149, 6);
      }
      const blink = p.safe <= rules.warning && (p.safe * 5) % 2 < 1;
      if (p.safe && !blink)
        ring
          .lineStyle(5, 0x8ffff1)
          .fillStyle(0x9cfff7, 0.24)
          .fillCircle(0, -66, 77)
          .strokeCircle(0, -66, 77);
      count
        .setPosition(
          nearTop ? (p.x > 1100 ? 60 : -60) : me ? 62 : 0,
          nearTop ? -80 : -148,
        )
        .setText(p.safe ? String(Math.ceil(p.safe)) : "")
        .setAlpha(blink ? 0.55 : 1);
    }
    const f = r.freeze,
      player = r.list[0];
    const text = f
      ? f.elapsed < rules.stop.duration
        ? "Стоп, земля!"
        : f.offender
          ? "Шевельнулся!"
          : "Все замерли!"
      : !r.tag.id
        ? "Ты водишь!"
        : player.inHouse && !player.safe
          ? "Без защиты"
          : player.cooldown
            ? "Защитка через " + Math.ceil(player.cooldown) + " с"
            : "";
    this.message.style.top = r.list.some(
      (p) => (!p.id || p === r.tag) && Math.abs(p.x - 640) < 185 && p.y < 230,
    )
      ? "88%"
      : "3%";
    if (this.message.textContent !== text) this.message.textContent = text;
    el("stop").classList.toggle("ready", !r.tag.id && !f);
    el("stop").setAttribute("aria-disabled", String(!!r.tag.id || !!f));
  }
}
Promise.all([
  document.fonts.load("900 29px Nunito", "ЗАЩИТКА"),
  document.fonts.load("900 26px Nunito", "30"),
]).then(
  () =>
    new Phaser.Game({
      type: Phaser.CANVAS,
      width: 1280,
      height: 720,
      parent: "game",
      scene: Playground,
      input: { keyboard: false, mouse: false, touch: false },
      banner: false,
    }),
);
