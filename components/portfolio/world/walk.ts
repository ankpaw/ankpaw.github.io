import { Camera, Model, renderer, PI, sin, cos, type V } from "./render";
import { ground, hall, house, exhibit, hero } from "./scenery";
import {
  sites,
  door,
  distance,
  route,
  canWalk,
  gems,
  spawn,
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
  const town = room === "village",
    unit = town ? 16 : 27,
    places = sites(room),
    host = canvas.parentElement!,
    pins = host.querySelectorAll<HTMLButtonElement>(".pin");
  const X = (x: number) => (x - spawn.x) / unit,
    Z = (y: number) => (y - spawn.y) / unit;
  const player = { ...initial },
    cam = new Camera(),
    engine = renderer(canvas, cam);
  const interior = town ? undefined : hall(room),
    exterior = town ? ground() : undefined,
    base = (interior ?? exterior)!.m;
  const items = places.map((p, i) =>
    town ? house(X(p.x), Z(p.y), i) : exhibit(room, i, X(p.x), Z(p.y)),
  );
  const keys = new Set<string>();
  let yaw = town && initial.y > 250 ? 0 : town && initial.y < 180 ? PI : 0,
    pitch = town ? 0.235 : 0.412,
    angle = yaw + PI,
    range = town ? 8.55 : 5.45;
  let cx = X(player.x),
    cz = Z(player.y),
    targetYaw = yaw,
    phase = 0,
    near = -1,
    dest = -1,
    path: Point[] = [],
    time = 0,
    frame = 0,
    last = 0,
    dirty = true;
  const turn = (a: number) => Math.atan2(sin(a), cos(a));
  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight;
    const scale = Math.min(
      devicePixelRatio || 1,
      Math.sqrt((engine.gpu ? 2600000 : 1050000) / Math.max(w * h, 1)),
    );
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    dirty = true;
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  function stop() {
    path = [];
    dest = -1;
    keys.clear();
  }
  function go(i: number) {
    if (!places[i]) return;
    stop();
    canvas.focus({ preventScroll: true });
    dest = i;
    path = route(room, player, door(places[i]));
    dirty = true;
    if (!path.length) {
      dest = -1;
      enter(i);
    }
  }
  function interact() {
    if (near >= 0) {
      stop();
      enter(near);
    }
  }
  function down(e: KeyboardEvent) {
    if (
      document.querySelector("dialog[open]") ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey
    )
      return;
    if (
      e.code === "KeyE" ||
      (e.code === "Enter" &&
        !(
          e.target instanceof HTMLButtonElement ||
          e.target instanceof HTMLAnchorElement
        ))
    ) {
      if (!e.repeat) interact();
      return;
    }
    if (
      !/^(Arrow(Up|Down|Left|Right)|Key[WASDQRF]|Shift(Left|Right))$/.test(
        e.code,
      )
    )
      return;
    e.preventDefault();
    if (e.code === "KeyF") {
      targetYaw = angle - PI;
      return;
    }
    if (!["KeyQ", "KeyR"].includes(e.code)) {
      path = [];
      dest = -1;
    }
    keys.add(e.code);
  }
  function up(e: KeyboardEvent) {
    keys.delete(e.code);
  }
  let pointer: number | undefined,
    sx = 0,
    sy = 0,
    startYaw = 0,
    startPitch = 0,
    dragged = false;
  function start(e: PointerEvent) {
    if (pointer !== undefined) return;
    canvas.setPointerCapture(e.pointerId);
    canvas.focus({ preventScroll: true });
    pointer = e.pointerId;
    sx = e.clientX;
    sy = e.clientY;
    startYaw = yaw;
    startPitch = pitch;
    dragged = false;
  }
  function drag(e: PointerEvent) {
    if (pointer !== e.pointerId) return;
    const dx = e.clientX - sx,
      dy = e.clientY - sy;
    if (!dragged && Math.hypot(dx, dy) < 5) return;
    dragged = true;
    targetYaw = yaw = startYaw - dx * 0.008;
    pitch = Math.max(0.09, Math.min(0.86, startPitch + dy * 0.004));
    dirty = true;
  }
  function cancel() {
    pointer = undefined;
  }
  function click(e: PointerEvent) {
    if (pointer !== e.pointerId) return;
    cancel();
    if (dragged) return;
    const r = canvas.getBoundingClientRect(),
      x = ((e.clientX - r.left) * cam.w) / r.width,
      y = ((e.clientY - r.top) * cam.h) / r.height;
    const ray = cam.ground(x, y);
    // Test the visible front of each model before sending a click to the floor.
    let index = -1,
      best = Infinity;
    items.forEach((m, i) => {
      if (!visible[i]) return;
      const p = cam.transform([m.x, town ? 1.6 : 1, m.z]);
      if (p[2] < 0.1) return;
      const [u, v, k] = cam.screen(p);
      if (
        Math.abs(x - u) < (town ? 2.99 : 0.88) * cam.f * k &&
        Math.abs(y - v) < (town ? 1.97 : 1.24) * cam.f * k &&
        p[2] < best
      ) {
        best = p[2];
        index = i;
      }
    });
    if (index >= 0) {
      go(index);
      return;
    }
    if (ray) {
      stop();
      if (!town) {
        const side = Math.abs(ray[0]) > 7.8 && Math.abs(ray[1] - 0.65) < 1.2;
        const rear = ray[1] > 4.83 && Math.abs(ray[0]) < 1.2;
        if (side || rear) {
          path = route(
            room,
            player,
            side ? { x: ray[0] < 0 ? 92 : 540, y: 224 } : { x: 316, y: 348 },
          );
          return;
        }
      }
      path = route(room, player, {
        x: spawn.x + ray[0] * unit,
        y: spawn.y + ray[1] * unit,
      });
      dirty = true;
    }
  }
  function zoom(e: WheelEvent) {
    e.preventDefault();
    range = Math.max(4.7, Math.min(10, range + e.deltaY * 0.005));
    dirty = true;
  }
  const events = new AbortController(),
    opts = { signal: events.signal };
  window.addEventListener("keydown", down, opts);
  window.addEventListener("keyup", up, opts);
  window.addEventListener("blur", stop, opts);
  canvas.addEventListener("pointerdown", start, opts);
  canvas.addEventListener("pointermove", drag, opts);
  canvas.addEventListener("pointerup", click, opts);
  canvas.addEventListener("pointercancel", cancel, opts);
  canvas.addEventListener("wheel", zoom, { ...opts, passive: false });
  const stick = host.querySelector<HTMLElement>(".stick")!,
    knob = stick.querySelector("span")!;
  let stickId = -1,
    joyX = 0,
    joyY = 0;
  function release() {
    joyX = joyY = 0;
    stickId = -1;
    knob.style.transform = "";
  }
  function slide(e: PointerEvent) {
    if (e.pointerId !== stickId) return;
    const r = stick.getBoundingClientRect(),
      x = e.clientX - r.left - r.width / 2,
      y = e.clientY - r.top - r.height / 2;
    const n = Math.max(29, Math.hypot(x, y));
    joyX = x / n;
    joyY = -y / n;
    knob.style.transform =
      "translate(" + joyX * 29 + "px," + -joyY * 29 + "px)";
  }
  stick.addEventListener(
    "pointerdown",
    (e) => {
      stop();
      stickId = e.pointerId;
      stick.setPointerCapture(stickId);
      slide(e);
    },
    opts,
  );
  stick.addEventListener("pointermove", slide, opts);
  stick.addEventListener("lostpointercapture", release, opts);
  window.addEventListener("blur", release, opts);
  const pressed = (...names: string[]) =>
    Number(names.some((n) => keys.has(n)));
  const visible: boolean[] = [],
    trail: Point[] = [];
  function move(dt: number) {
    const old = { ...player },
      strafe =
        joyX + pressed("KeyD", "ArrowRight") - pressed("KeyA", "ArrowLeft"),
      forward =
        joyY + pressed("KeyW", "ArrowUp") - pressed("KeyS", "ArrowDown");
    targetYaw += dt * 2.4 * (pressed("KeyQ") - pressed("KeyR"));
    let speed =
      (pressed("ShiftLeft", "ShiftRight") ? 7.7 : path.length ? 5.7 : 3.9) *
      unit *
      dt;
    if (path.length) {
      while (path.length && speed > 0) {
        const next = path[0],
          len = distance(player, next);
        if (len <= speed) {
          Object.assign(player, path.shift());
          speed -= len;
        } else {
          player.x += ((next.x - player.x) * speed) / len;
          player.y += ((next.y - player.y) * speed) / len;
          break;
        }
      }
    } else if (strafe || forward) {
      const n = Math.ceil(speed / 2),
        step = speed / n / Math.max(1, Math.hypot(strafe, forward));
      for (let i = 0; i < n; i++) {
        const x = player.x + step * (strafe * cos(yaw) - forward * sin(yaw)),
          y = player.y - step * (forward * cos(yaw) + strafe * sin(yaw));
        if (canWalk(room, x, player.y)) player.x = x;
        if (canWalk(room, player.x, y)) player.y = y;
      }
    }
    const length = distance(old, player) / unit;
    if (length > 0.0001) {
      const a = Math.atan2(player.x - old.x, player.y - old.y);
      angle += turn(a - angle) * Math.min(1, dt * 17);
      if (dest !== -1 && pointer === undefined && !view.still)
        targetYaw =
          path.length < 9 ? (places[dest].facing === 1 ? 0 : PI) : a - PI;
      phase += length * 3.3;
      if (
        view.found === 63 &&
        !view.still &&
        (!trail.length ||
          distance(player, trail[trail.length - 1]) > unit * 0.24)
      ) {
        trail.push({ ...player });
        if (trail.length > 10) trail.shift();
      }
    }
    if (!path.length && dest >= 0) {
      const i = dest;
      dest = -1;
      angle = places[i].facing === 1 ? PI : 0;
      enter(i);
    } else if (town) {
      const i = places.findIndex(
        (p) => Math.abs(p.x - player.x) < 11 && Math.abs(p.y - player.y) < 10,
      );
      if (i >= 0 && (forward !== 0 || strafe !== 0) && length) {
        stop();
        enter(i);
      }
    } else if (
      (Math.abs(player.x - 316) > 222 && Math.abs(player.y - 226) < 26) ||
      (player.y >= 347 && Math.abs(player.x - 316) < 25)
    ) {
      stop();
      enter(-1);
    }
    if (town)
      gems.forEach((g, i) => {
        if (!(view.found & (1 << i)) && distance(g, player) < 14) {
          view.found |= 1 << i;
          collect(view.found);
        }
      });
    const n = places.findIndex(
      (p) =>
        distance(player, door(p)) < (town ? 20 : 36) &&
        (player.y - p.y) * p.facing > 0,
    );
    if (n !== near) {
      near = n;
      nearby(n);
    }
    return length > 0;
  }
  function draw(moving: boolean) {
    const w = canvas.width,
      h = canvas.height;
    cam.set(
      cx,
      cz,
      yaw,
      pitch,
      range,
      w,
      h,
      Math.min(range * 0.36, town ? 2.74 : 2.33),
    );
    canvas.style.background = view.night
      ? "linear-gradient(#101734,#465094 55%,#292342)"
      : "linear-gradient(#63c4ef,#ffeec6 54%,#97cc75)";
    const models = [base];
    exterior?.trees.forEach((tree) => {
      const dx = tree.x - cx,
        dz = tree.z - cz;
      if (
        Math.abs(dx * cos(yaw) - dz * sin(yaw)) > 1.6 ||
        dx * sin(yaw) + dz * cos(yaw) < 0
      )
        models.push(tree);
    });
    interior?.walls.forEach((wall, i) => {
      if ([cam.z > -4.64, cam.x > -8.3, cam.z < 5.94, cam.x < 8.3][i])
        models.push(wall);
    });
    const rects: number[][] = [];
    const order = items
      .map((m, i) => ({ i, d: cam.transform([m.x, 1, m.z])[2] }))
      .sort((a, b) => a.d - b.d);
    for (const { i, d } of order) {
      const m = items[i],
        pin = pins[i],
        p = places[i];
      let blocked = false;
      for (let k = 1; k <= 12; k++) {
        const x = cx + ((cam.x - cx) * k) / 12,
          z = cz + ((cam.z - cz) * k) / 12;
        if (
          Math.abs(x - m.x) < (town ? 3.23 : 0.83) &&
          Math.abs(z - m.z + (town ? 2 * p.facing : 0.43)) <
            (town ? 2.27 : 0.65)
        ) {
          blocked = true;
          break;
        }
      }
      visible[i] = !blocked;
      if (!blocked) models.push(m);
      const v: V = [
        m.x,
        town ? 3.29 : 2.65,
        m.z + (town ? 0.6 * p.facing : -0.36),
      ];
      const [u, t] = cam.screen(cam.transform(v)),
        left = (u / w) * host.clientWidth,
        top = (t / h) * host.clientHeight;
      const half = 21 + p.name.length * 4.4;
      const show =
        !blocked &&
        d > 1 &&
        left >= half &&
        left <= host.clientWidth - half &&
        top > 54 &&
        top < host.clientHeight - 48 &&
        !rects.some(
          ([x, y, r]) =>
            Math.abs(x - left) < half + r && Math.abs(y - top) < 42,
        );
      if (pin) {
        pin.style.display = show ? "flex" : "none";
        if (show) {
          pin.style.left = left + "px";
          pin.style.top = top + "px";
          rects.push([left, top, half]);
        }
      }
    }
    const fx = new Model();
    if (town)
      gems.forEach((g, i) => {
        if (view.found & (1 << i)) return;
        fx.lathe(
          X(g.x),
          0.48 + 0.11 * sin(time * 2 + i),
          Z(g.y),
          0.29,
          0.81,
          0.29,
          0xffb622,
          [
            [0, 0, 0],
            [0.61, 1, 1],
            [0.84, 0.72, 1.2],
            [1, 0, 1.34],
          ],
          6,
          time * 2,
        );
      });
    trail.forEach((p, i) =>
      fx.disc(X(p.x), 0.088, Z(p.y), 0.05 + i * 0.008, 0.08, 0xffd246, 7),
    );
    for (let i = 2; i < path.length; i += 4)
      fx.disc(X(path[i].x), 0.09, Z(path[i].y), 0.093, 0.093, 0xfff8c3, 8);
    models.push(fx, hero(X(player.x), Z(player.y), angle, phase, moving, time));
    engine.draw(models, view.night);
  }
  let prevNight = !view.night,
    wasMoving = false,
    prevYaw = yaw;
  function loop(now: number) {
    frame = requestAnimationFrame(loop);
    if (document.querySelector("dialog[open]")) {
      stop();
      release();
      last = now;
      return;
    }
    if (!dirty && now - last < (engine.gpu ? 14 : 28)) return;
    const dt = Math.min(0.08, (now - last) / 1000);
    last = now;
    if (!view.still) time += dt;
    const moving = move(dt);
    const ease = view.still ? 1 : 1 - Math.exp(-dt * 13);
    cx += (X(player.x) - cx) * ease;
    cz += (Z(player.y) - cz) * ease;
    yaw += turn(targetYaw - yaw) * ease;
    if (
      !view.still ||
      dirty ||
      prevNight !== view.night ||
      moving ||
      wasMoving ||
      prevYaw !== yaw ||
      keys.size ||
      Math.abs(turn(targetYaw - yaw)) > 0.001
    )
      draw(moving);
    prevYaw = yaw;
    wasMoving = moving;
    prevNight = view.night;
    dirty = false;
  }
  frame = requestAnimationFrame(loop);
  return {
    go,
    interact,
    destroy() {
      cancelAnimationFrame(frame);
      events.abort();
      observer.disconnect();
      release();
      engine.dispose();
    },
  };
}
