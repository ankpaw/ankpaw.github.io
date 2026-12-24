import { backdrop, foreground, margin, type Direction } from "./art";
import {
  sites,
  door,
  distance,
  route,
  canWalk,
  gems,
  type Room,
  type Point,
} from "./map";
export type View = { night: boolean; still: boolean; found: number };
export function runWorld(
  canvas: HTMLCanvasElement,
  room: Room,
  initial: Point,
  view: View,
  enter: (i: number) => void,
  nearby: (i: number) => void,
  collect: (mask: number) => void,
) {
  const ctx = canvas.getContext("2d")!,
    map = backdrop(room),
    places = sites(room),
    host = canvas.parentElement!;
  const pins = host.querySelectorAll<HTMLButtonElement>(".pin"),
    player = { ...initial },
    held = new Set<string>();
  let trail: Point[] = [],
    destination = -1,
    near = -1,
    dir: Direction = "down",
    walk = 0,
    t = 1,
    last = 0,
    frame = 0;
  let width = 0,
    height = 0,
    scale = 1,
    ox = 0,
    oy = 0,
    dirty = true;
  function resize() {
    width = host.clientWidth;
    height = host.clientHeight;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    scale = Math.min(height / 400, Math.max(width / 620, height / 462));
    if (width < 640 && height > width)
      scale = Math.min(width / 218, height / 388);
    else if (height < 520) scale = Math.min(width / 460, height / 350);
    scale = Math.max(scale, width / 1270, height / 780);
    dirty = true;
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  function camera() {
    const focus =
      width / scale < 572
        ? Math.max(
            20 + width / scale / 2,
            Math.min(620 - width / scale / 2, player.x),
          )
        : 320;
    const cx = Math.round(width / 2 - focus * scale);
    if (ox === cx && !dirty) return;
    ox = cx;
    oy = Math.round(height / 2 - 200 * scale);
    dirty = false;
    const column = player.x < 224 ? 0 : player.x > 414 ? 2 : 1;
    for (const [j, el] of host
      .querySelectorAll<HTMLButtonElement>(".edge")
      .entries()) {
      const i = column + (j === 0 ? -1 : 1);
      el.hidden = width / scale >= 420 || i < 0 || i > 2;
      if (!el.hidden) {
        el.textContent =
          j === 0 ? "‹ " + places[i].name : places[i].name + " ›";
        el.dataset.index = String(i);
      }
    }
    pins.forEach((button, i) => {
      const p = places[i];
      button.style.left = Math.round(ox + p.x * scale) + "px";
      button.style.top =
        Math.round(oy + (p.y - (room === "village" ? 77 : 58)) * scale) + "px";
      button.style.setProperty(
        "--hit",
        Math.round((room === "village" ? 81 : 62) * scale) + "px",
      );
      button.style.setProperty("--wide", Math.round(94 * scale) + "px");
    });
  }
  function stop() {
    trail = [];
    destination = -1;
    held.clear();
  }
  function go(i: number) {
    if (!places[i]) return;
    stop();
    const to = door(places[i]);
    if (view.still || distance(to, player) < 13) {
      Object.assign(player, to);
      enter(i);
      return;
    }
    destination = i;
    trail = route(room, player, to);
  }
  function point(e: PointerEvent) {
    const b = canvas.getBoundingClientRect(),
      x = (e.clientX - b.left - ox) / scale,
      y = (e.clientY - b.top - oy) / scale;
    const i = places.findIndex(
      (p) => Math.abs(x - p.x) < 50 && y > p.y - 73 && y < p.y + 9,
    );
    if (i >= 0) {
      go(i);
      return;
    }
    stop();
    trail = route(room, player, { x, y });
  }
  function key(e: KeyboardEvent) {
    if (
      document.querySelector("dialog[open]") ||
      e.altKey ||
      e.metaKey ||
      e.ctrlKey
    )
      return;
    if (
      [
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        "KeyW",
        "KeyA",
        "KeyS",
        "KeyD",
        "ShiftLeft",
        "ShiftRight",
      ].includes(e.code)
    ) {
      e.preventDefault();
      if (e.type === "keyup") held.delete(e.code);
      else {
        trail = [];
        destination = -1;
        held.add(e.code);
        if (!e.repeat) canvas.focus({ preventScroll: true });
      }
    }
    if (
      e.type === "keydown" &&
      !e.repeat &&
      (e.code === "KeyE" ||
        ((e.code === "Enter" || e.code === "Space") &&
          !(
            e.target instanceof HTMLButtonElement ||
            e.target instanceof HTMLAnchorElement
          ))) &&
      near >= 0
    ) {
      e.preventDefault();
      stop();
      enter(near);
    }
  }
  function move(dt: number) {
    const old = { ...player };
    const pressed = (a: string, b: string) =>
      Number(held.has(a) || held.has(b));
    const x = pressed("ArrowRight", "KeyD") - pressed("ArrowLeft", "KeyA"),
      y = pressed("ArrowDown", "KeyS") - pressed("ArrowUp", "KeyW");
    if (x || y) {
      const amount =
        (dt * (pressed("ShiftLeft", "ShiftRight") ? 165 : 102)) /
        Math.hypot(x, y);
      if (canWalk(room, player.x + x * amount, player.y))
        player.x += x * amount;
      if (canWalk(room, player.x, player.y + y * amount))
        player.y += y * amount;
    } else if (trail.length) {
      let budget = dt * 235;
      while (trail.length && budget > 0) {
        const q = trail[0],
          d = distance(q, player);
        if (d <= budget) {
          Object.assign(player, q);
          trail.shift();
          budget -= d;
        } else {
          player.x += ((q.x - player.x) * budget) / d;
          player.y += ((q.y - player.y) * budget) / d;
          budget = 0;
        }
      }
    }
    const dx = player.x - old.x,
      dy = player.y - old.y;
    if (dx || dy) {
      dir =
        Math.abs(dx) > Math.abs(dy)
          ? dx > 0
            ? "right"
            : "left"
          : dy > 0
            ? "down"
            : "up";
      walk += distance(old, player) * 0.21;
    } else walk = 0;
    if (room === "village")
      gems.forEach((gem, i) => {
        if (!(view.found & (1 << i)) && distance(gem, player) < 11) {
          view.found |= 1 << i;
          collect(view.found);
        }
      });
    if (
      room !== "village" &&
      (player.x < 96 || player.x > 536) &&
      Math.abs(player.y - 200) < 17
    ) {
      stop();
      enter(-1);
      return;
    }
    const n = places.findIndex((p) => distance(player, door(p)) < 31);
    if (n !== near) {
      near = n;
      nearby(n);
    }
    if (!trail.length && destination !== -1) {
      const i = destination;
      destination = -1;
      if (n === i) enter(i);
    }
  }
  function loop(now: number) {
    const dt = Math.min(0.085, (now - last) / 1000);
    if (dt >= 1 / 65) {
      last = now;
      if (document.querySelector("dialog[open]")) {
        stop();
        frame = requestAnimationFrame(loop);
        return;
      } else {
        move(dt);
        if (!view.still) t += dt;
      }
      camera();
      ctx.setTransform(
        canvas.width / width,
        0,
        0,
        canvas.height / height,
        0,
        0,
      );
      ctx.imageSmoothingEnabled = false;
      ctx.translate(ox, oy);
      ctx.scale(scale, scale);
      ctx.drawImage(map, -margin, -200);
      foreground(
        ctx,
        room,
        player,
        dir,
        view.still ? 0 : walk,
        t,
        view.found,
        view.night,
        trail,
      );
    }
    frame = requestAnimationFrame(loop);
  }
  window.addEventListener("keydown", key);
  window.addEventListener("keyup", key);
  window.addEventListener("blur", stop);
  canvas.addEventListener("pointerdown", point);
  frame = requestAnimationFrame(loop);
  return {
    go,
    interact() {
      if (near >= 0) {
        stop();
        enter(near);
      }
    },
    destroy() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", key);
      window.removeEventListener("blur", stop);
      canvas.removeEventListener("pointerdown", point);
    },
  };
}
