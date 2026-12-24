// Orthographic canvas renderer. All browser subscriptions belong to a single mount.
export function mountComputer(canvas, still) {
  const c = canvas.getContext("2d"),
    art = canvas.parentElement;
  if (!c) return;
  let inView = true,
    frame = 0,
    time = 0,
    last = 0,
    px = 0,
    py = 0,
    tx = 0,
    ty = 0;
  const blue = "#164aff",
    ink = "#173cbd",
    line = "#4d74de";
  function track(e, el) {
    const b = el.getBoundingClientRect();
    return [
      ((e.clientX - b.left) / b.width) * 2 - 1,
      ((e.clientY - b.top) / b.height) * 2 - 1,
    ];
  }
  art.onpointermove = (e) => {
    if (e.pointerType !== "touch") [tx, ty] = track(e, art);
  };
  art.onpointerleave = () => {
    tx = ty = 0;
  };
  function rect(x, y, w, h, r, fill, stroke, width = 1.6) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke();
    }
  }
  function grad(x, y, xx, yy, ...colors) {
    const g = c.createLinearGradient(x, y, xx, yy);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  let X, Y, Z, center;
  function point(x, y, z) {
    return [
      center[0] + X[0] * x + Z[0] * z,
      center[1] + X[1] * x + Y[1] * y + Z[1] * z,
    ];
  }
  function plane(p, u, v) {
    c.setTransform(2 * u[0], 2 * u[1], 2 * v[0], 2 * v[1], 2 * p[0], 2 * p[1]);
  }
  // Extrude a rounded front face along the depth axis. Draw its visible silhouette in depth order.
  function case3D(x, y, z, w, h, d, r, front, side) {
    const base = point(x, y, z - d);
    plane(base, X, Y);
    const dy = ((X[1] * Z[0]) / X[0] - Z[1]) / Y[1];
    const g = grad(0, -dy * d, w, h, "#eff6ff", "#bcd6ff", "#709aff");
    rect(0, 0, w, h, r, g, ink, 3);
    for (let k = d; k >= 0; k -= 2) {
      const shade =
        k > d - 9 || k < 10 ? "#85aaff" : k === 20 || k === 24 ? line : null;
      plane(point(x, y, z - k), X, Y);
      rect(0, 0, w, h, r, g, shade, 1.8);
    }
    plane(point(x + w, y, z), [-Z[0], -Z[1]], Y);
    rect(0, r, d, h - r * 2, 0, grad(0, 0, d, h, "#aacaff", "#688ef5"));
    if (side) side();
    plane(point(x, y, z), X, Y);
    rect(
      0,
      0,
      w,
      h,
      r,
      grad(0, 0, w, h, "white", "#eff5ff", "#c2d6ff"),
      ink,
      2.3,
    );
    rect(3, 3, w - 6, h - 6, r - 2, null, "#fff", 2);
    front();
  }
  function wire(...args) {
    c.setTransform(2, 0, 0, 2, 0, 0);
    const p = args.map((a) => point(...a));
    c.beginPath();
    c.moveTo(...p[0]);
    for (let i = 1; i < p.length; i += 3)
      c.bezierCurveTo(...p[i], ...p[i + 1], ...p[i + 2]);
    for (const [color, w] of [
      [ink, 6],
      ["#b7d2ff", 3],
    ]) {
      c.strokeStyle = color;
      c.lineWidth = w;
      c.stroke();
    }
  }
  function draw(t) {
    const yaw = Math.max(
      0.09,
      Math.min(
        0.88,
        0.47 +
          0.13 * Math.sin(t * 0.98) -
          px * 0.31 +
          (still ? 0 : 0.39 * Math.exp(-t * 3)),
      ),
    );
    const pitch = 0.35 + 0.042 * Math.sin(t * 1.33) - py * 0.15;
    const a = Math.cos(yaw),
      b = Math.sin(yaw),
      s = Math.sin(pitch),
      h = Math.cos(pitch);
    X = [a, b * s];
    Y = [0, h];
    Z = [-b, a * s];
    const bob = still ? 0 : 9 * Math.sin(t * 1.85);
    center = [328 + px * 9, 222 + bob];
    c.setTransform(2, 0, 0, 2, 0, 0);
    c.clearRect(0, 0, 600, 540);
    c.save();
    c.translate(290, 438);
    c.scale(1, 0.24);
    const shadow = c.createRadialGradient(0, 0, 5, 0, 0, 211 + bob);
    shadow.addColorStop(0, "#2856ce52");
    shadow.addColorStop(1, "#2258ec00");
    c.fillStyle = shadow;
    c.fillRect(-230, -230, 460, 460);
    c.restore();
    wire([-85, 141, 55], [-240, 145, 10], [-244, 144, 142], [-91, 134, 168]);
    wire([110, 138, -20], [289, 155, -15], [237, 132, 106], [183, 136, 159]);
    case3D(-118, 132, 89, 236, 27, 164, 7, () => {});
    case3D(
      -135,
      -160,
      106,
      270,
      304,
      208,
      18,
      () => {
        rect(
          16,
          18,
          238,
          193,
          17,
          grad(0, 18, 0, 212, "#6587ce", "#b4ccff", "#ffffff"),
          line,
        );
        rect(25, 28, 220, 174, 20, "#0b2885", "#6989e0");
        c.save();
        rect(
          29,
          32,
          212,
          166,
          18,
          grad(15, 5, 192, 210, "#438fff", "#164bff", "#061d8e"),
        );
        c.clip();
        for (let i = 32; i < 198; i += 3) rect(29, i, 212, 1, 0, "#ffffff1a");
        const scan = (t * 47) % 216;
        rect(
          29,
          scan,
          212,
          32,
          0,
          grad(0, scan, 0, scan + 32, "#ffffff00", "#ffffff15"),
        );
        c.shadowColor = "#8de6ff";
        c.shadowBlur = 9;
        c.fillStyle = "white";
        c.font = "bold 22px monospace";
        const cmds = ["build demo", "run tests", "ship app"],
          idx = Math.floor(t / 5) % 3,
          phase = t % 5;
        const cmd = cmds[idx].slice(
          0,
          Math.max(0, Math.floor((phase - 0.7) * 7)),
        );
        if (!cmd) {
          c.font = "bold 54px monospace";
          c.fillText(">", 91, 131);
          if (still || phase < 0.47) rect(132, 128, 37, 7, 0, "white");
        } else {
          c.fillText("> " + cmd + (phase % 1 < 0.6 ? "_" : ""), 48, 104);
          if (phase > 2.4) {
            c.font = "bold 16px monospace";
            c.fillStyle = "#92ffdb";
            c.fillText(
              ["✓ preview ready", "✓ tests passed", "✓ deployed"][idx],
              50,
              137,
            );
          }
        }
        c.restore();
        rect(26, 243, 36, 35, 7, "#fff", "#9ab4ed");
        c.font = "italic 900 18px Arial";
        c.fillStyle = blue;
        c.fillText("AP", 31, 267);
        rect(132, 230, 113, 12, 6, "#fff", "#95abe2");
        rect(135, 231, 107, 7, 4, "#183997");
        rect(
          233,
          249,
          10,
          6,
          3,
          phase % 1 < 0.7 ? "#0abe8b" : "#83e3d4",
          line,
          1,
        );
        for (let i = 0; i < 19; i++)
          rect(105 + 6 * i, 269, 3, 15, 2, "#5876bb");
      },
      () => {
        for (let i = 0; i < 23; i++)
          rect(51, 43 + 8 * i, 124, 4.6, 2, "#1a45c0", "#c6d9ff", 1);
        rect(28, 16, 3, 272, 0, "#4265ce");
      },
    );
    // Keys are individual raised cuboids on the horizontal plane.
    const lift = still ? 0 : 4 * Math.sin(2 * t + 0.3);
    function slab(x, y, z, w, d, th, color) {
      plane(point(x, y, z), X, Y);
      rect(0, 0, w, th, 2, "#90affb", ink, 1);
      plane(point(x + w, y, z), [-Z[0], -Z[1]], Y);
      rect(0, 0, d, th, 1, "#658dec", ink, 1);
      plane(point(x, y, z - d), X, Z);
      rect(0, 0, w, d, 3, color, ink, 1.3);
    }
    slab(-150, 134 + lift, 249, 292, 102, 13, "#d9e7ff");
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 14; i++) {
        if (j === 4 && i > 2 && i < 10) continue;
        const hit =
          !still &&
          t % 5 > 0.7 &&
          t % 5 < 2.2 &&
          (Math.floor(t * 7) * 13) % 52 === i + 14 * j;
        slab(
          -143 + i * 20,
          125 + lift + (hit ? 6 : 0),
          168 + j * 19,
          j === 4 && i === 2 ? 157 : 17,
          16,
          hit ? 3 : 9,
          hit ? "#4570ff" : i === 13 && j === 3 ? blue : "#fff",
        );
      }
    slab(164, 126 + lift, 232, 52, 78, 17, "#eff6ff");
    plane(point(164, 126 + lift, 154), X, Z);
    rect(0, 32, 52, 2, 0, line);
    rect(25, 0, 2, 32, 0, line);
    rect(23, 11, 6, 15, 3, blue);
  }
  function animate(now) {
    if (now - last >= 32) {
      time += Math.min(50, now - last) / 1000;
      last = now;
      px += (tx - px) * 0.12;
      py += (ty - py) * 0.12;
      draw(time);
    }
    frame = requestAnimationFrame(animate);
  }
  function update() {
    cancelAnimationFrame(frame);
    if (still) {
      px = py = 0;
      draw(0);
    } else if (
      inView &&
      !document.hidden &&
      !document.querySelector("dialog[open]")
    ) {
      last = performance.now();
      frame = requestAnimationFrame(animate);
    }
  }

  canvas.hidden = false;
  art.querySelector("img").hidden = true;
  const visibility = new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    update();
  });
  visibility.observe(canvas);
  const modal = new MutationObserver(update);
  modal.observe(document.querySelector("#modal"), {
    attributes: true,
    attributeFilter: ["open"],
  });
  document.addEventListener("visibilitychange", update);
  update();
  return () => {
    visibility.disconnect();
    modal.disconnect();
    cancelAnimationFrame(frame);
    document.removeEventListener("visibilitychange", update);
    art.onpointermove = art.onpointerleave = null;
  };
}
