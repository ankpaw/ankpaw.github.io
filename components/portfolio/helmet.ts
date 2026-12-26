// Model coordinates: +Z is the chin, +Y is the crown. UVs wrap at the rear seam.
type Vector = [number, number, number];
const { PI, cos, sin, abs, max, min, sqrt, pow } = Math;
const clamp = (n: number) => max(0, min(1, n));
const smooth = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n));
const profile = [
  [-0.94, 0.72, 1.29, 0.56],
  [-0.9, 0.79, 1.34, 0.63],
  [-0.82, 0.813, 1.34, 0.665],
  [-0.61, 0.864, 1.25, 0.81],
  [-0.32, 0.91, 1.147, 0.96],
  [-0.13, 0.923, 1.098, 1.018],
  [0.1, 0.933, 1.035, 1.044],
  [0.36, 0.916, 0.954, 1.032],
  [0.51, 0.887, 0.867, 0.991],
  [0.66, 0.826, 0.751, 0.925],
  [0.79, 0.722, 0.62, 0.82],
  [0.9, 0.584, 0.47, 0.697],
  [0.98, 0.42, 0.303, 0.535],
  [1.03, 0.246, 0.126, 0.353],
  [1.054, 0.002, -0.111, 0.115],
];
function shell(a: number, y: number, offset = 0): Vector {
  let k = 1;
  while (k < profile.length - 1 && profile[k][0] < y) k++;
  const p = profile[k - 1],
    q = profile[k],
    t = clamp((y - p[0]) / (q[0] - p[0]));
  // Hermite interpolation keeps reflections continuous across the profile rings.
  const mix = (i: number) => {
    const l = profile[max(0, k - 2)],
      r = profile[min(profile.length - 1, k + 1)];
    const a = (q[i] - l[i]) / (q[0] - l[0]),
      b = (r[i] - p[i]) / (r[0] - p[0]);
    return (
      p[i] +
      smooth(t) * (q[i] - p[i]) +
      t * (1 - t) * (q[0] - p[0]) * ((1 - t) * a - t * b)
    );
  };
  const w = mix(1),
    front = mix(2),
    back = mix(3),
    c = cos(a),
    s = sin(a);
  const lip = smooth((-y - 0.28) * 1.7),
    rise = lip * smooth((0.83 - c) * 0.87);
  const z = (front + back) * 0.5 * c + (front - back) * 0.5;
  return [
    s * (w + offset) * (1 - 0.14 * lip * max(0, c) ** 4),
    y + 0.26 * rise,
    z + offset * c,
  ];
}
export function geometry() {
  const points: number[] = [],
    indices: number[] = [];
  function patch(
    u: number,
    v: number,
    mat: number,
    shape: (s: number, t: number) => Vector,
    hinge = 0,
  ) {
    const start = points.length / 10;
    for (let j = 0; j <= v; j++)
      for (let i = 0; i <= u; i++) {
        const s = i / u,
          t = j / v,
          p = shape(s, t);
        const l = shape(max(0, s - 0.48 / u), t),
          r = shape(min(1, s + 0.48 / u), t),
          b = shape(s, max(0, t - 0.48 / v)),
          h = shape(s, min(1, t + 0.48 / v));
        const [x, y, z] = r.map((n, k) => n - l[k]),
          [a, d, c] = h.map((n, k) => n - b[k]);
        const nx = y * c - z * d,
          ny = z * a - x * c,
          nz = x * d - y * a,
          m = Math.hypot(nx, ny, nz) || 1;
        points.push(...p, nx / m, ny / m, nz / m, s, 1 - t, mat, hinge);
        const id = start + j * (u + 1) + i;
        if (i && j)
          indices.push(id - u - 2, id - u - 1, id, id - u - 2, id, id - 1);
      }
  }
  patch(96, 54, 0, (s, t) => shell((s - 0.5) * 2 * PI, -0.94 + t * 1.994));
  // Rubber rim and pinstripes around the neck opening.
  for (const [height, radius, mat] of [
    [-0.917, 0.035, 2],
    [-0.867, 0.009, 3],
    [-0.847, 0.009, 2],
  ]) {
    patch(88, 8, mat, (s, t) =>
      shell(
        (s - 0.5) * 2 * PI,
        height + radius * sin(t * 2 * PI),
        0.008 + radius * cos(t * 2 * PI),
      ),
    );
  }
  patch(80, 6, 2, (s, t) => {
    const [x, y, z] = shell((s - 0.5) * 2 * PI, -0.94);
    return [x * t, y - 0.024, z * t];
  });
  // The shield and gasket pivot together around the lateral screws.
  function shield(s: number, t: number, out: number): Vector {
    const a = (s - 0.5) * 3.04,
      r = smooth((abs(a) - 0.78) * 1.3);
    const y =
      -0.208 + 0.162 * r + (0.578 - 0.27 * r) * t + 0.036 * cos(a * 2.6);
    return shell(a, y, out + 0.026 * sin(t * PI));
  }
  patch(72, 18, 2, (s, t) =>
    shield(1.035 * s - 0.0175, t * 1.135 - 0.066, 0.035),
  );
  patch(72, 18, 1, (s, t) => shield(s, t, 0.069), 1);
  for (const edge of [0, 1])
    patch(
      72,
      5,
      3,
      (s, t) => shield(s, edge + 0.017 * (t - 0.5), 0.07 + 0.009 * sin(t * PI)),
      1,
    );
  patch(64, 3, 2, (s, t) => shield(s, 0.91 + 0.09 * t, 0.073), 1);
  for (const side of [-1, 1]) {
    for (const [r, extra, mat] of [
      [0.147, 0.038, 2],
      [0.117, 0.072, 3],
      [0.097, 0.085, 2],
      [0.067, 0.102, 3],
      [0.033, 0.119, 2],
    ]) {
      patch(32, 6, mat, (s, t) => [
        side * (0.922 + extra + 0.017 * sin((t * PI) / 2)),
        0.08 + r * cos(s * 2 * PI) * t,
        0.15 + r * sin(s * 2 * PI) * t,
      ]);
    }
    for (let i = 0; i < 3; i++)
      patch(8, 4, 2, (s, t) =>
        shell(
          side * (0.27 + i * 0.116 + s * 0.075),
          -0.67 + t * 0.28 + 0.044 * s,
          0.019 + 0.01 * sin(s * PI),
        ),
      );
    // Raised forehead air scoops
    patch(14, 9, 2, (s, t) =>
      shell(
        side * (0.19 + s * 0.32),
        0.445 + 0.178 * t,
        0.006 + 0.077 * (1 - t) * sin(PI * s),
      ),
    );
    patch(14, 2, 3, (s, t) =>
      shell(
        side * (0.19 + s * 0.32),
        0.444 + 0.011 * t,
        0.006 + 0.077 * sin(PI * s),
      ),
    );
  }
  for (let i = 0; i < 3; i++)
    patch(18, 3, 2, (s, t) =>
      shell(
        (s - 0.5) * (0.41 - i * 0.04),
        -0.4 - i * 0.084 + 0.041 * t,
        0.02 + 0.016 * sin(t * PI),
      ),
    );
  // Rear aerofoil
  patch(44, 16, 2, (s, t) => {
    const a = (s - 0.5) * 2.26;
    return [
      sin(a) * 0.96,
      0.416 + 0.06 * cos(t * 2 * PI) + 0.15 * cos(a),
      -0.99 * cos(a) - 0.054 - 0.125 * sin(t * 2 * PI),
    ];
  });
  patch(44, 3, 4, (s, t) => {
    const a = (s - 0.5) * 2.26;
    return [
      sin(a) * 0.96,
      0.411 + 0.015 * t + 0.15 * cos(a),
      -0.99 * cos(a) - 0.182,
    ];
  });
  return {
    vertices: new Float32Array(points),
    indices: new Uint16Array(indices),
  };
}
// The red channel carries carbon weave and ink, green masks the team paint.
export function finish() {
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = 1024;
  const g = c.getContext("2d")!;
  g.fillStyle = "#180000";
  g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 2048; i += 7)
    for (let j = 0; j < 1024; j += 6) {
      g.fillStyle = (i / 7 + j / 6) % 4 < 2 ? "#270000" : "#1a0000";
      g.fillRect(i, j, 6, 5);
    }
  const acid = "#00ff00",
    silver = "#ad0000",
    black = "#090000";
  for (const side of [-1, 1]) {
    g.save();
    g.translate(1024, 0);
    g.scale(side, 1);
    function poly(fill: string, ...p: number[]) {
      g.fillStyle = fill;
      g.beginPath();
      for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
      g.closePath();
      g.fill();
    }
    poly(
      acid,
      0,
      913,
      234,
      788,
      189,
      852,
      697,
      541,
      1024,
      668,
      1024,
      782,
      709,
      612,
      240,
      934,
      282,
      855,
      0,
      945,
    );
    poly(black, 392, 804, 458, 733, 720, 607, 1024, 718, 1024, 730, 721, 622);
    poly(silver, 0, 956, 204, 888, 0, 962);
    poly(
      acid,
      0,
      296,
      247,
      216,
      216,
      259,
      580,
      96,
      1024,
      265,
      1024,
      297,
      597,
      159,
      167,
      316,
      193,
      269,
      0,
      324,
    );
    poly(silver, 0, 273, 244, 190, 0, 278);
    poly(acid, 0, 0, 95, 0, 62, 151, 0, 186);
    poly(black, 0, 0, 37, 0, 25, 150, 0, 165);
    poly(acid, 409, 363, 632, 223, 604, 268, 971, 351, 682, 330, 522, 393);
    poly(silver, 0, 760, 385, 613, 0, 767);
    for (let j = 0; j < 5; j++)
      poly(
        acid,
        278 + j * 23,
        946 - j * 14,
        314 + j * 23,
        890 - j * 14,
        326 + j * 23,
        882 - j * 14,
        290 + j * 23,
        938 - j * 14,
      );
    // Mirrored shark follows the curve below the visor. Blue marks fluorescent ink.
    function ink(path: string, fill: string, weight = 6) {
      const shape = new Path2D(path);
      g.strokeStyle = black;
      g.lineWidth = weight;
      g.lineJoin = "round";
      g.stroke(shape);
      g.fillStyle = fill;
      g.fill(shape);
    }
    const lime = "#0000ff",
      enamel = "#ff0000";
    ink(
      "M333 743 Q382 717 478 608 Q550 533 663 514 Q697 411 789 391 Q747 450 774 514 L920 566 L835 597 L910 632 Q830 627 747 707 Q604 886 403 811 L510 792 Q395 805 333 765Z",
      lime,
      18,
    );
    ink("M410 803 Q550 789 679 644 Q741 601 705 681 Q621 833 410 803", black);
    for (let j = 0; j < 11; j++) {
      const x = 475 + 20 * j,
        y = 791 - 6 * j - 0.83 * j * j;
      poly(enamel, x, y, x + 20, y - 6 - 1.66 * j, x + 21, y + 20 + j);
      const lower = 803 - 0.99 * j * j;
      poly(enamel, x, lower, x + 17, lower - 2 * j, x + 2, lower - 10 - j);
    }
    ink("M507 679 Q567 574 691 557 Q623 572 601 643Z", enamel, 11);
    ink("M535 663 Q540 608 584 616 L582 644Z", acid);
    poly(black, 552, 653, 561, 618, 570, 648);
    poly(black, 366, 751, 411, 735, 391, 752);
    for (let j = 0; j < 3; j++) {
      const x = 733 + 25 * j;
      ink("M" + x + " 548 q33 40 -9 94 q22 -56 9 -94", black, 3);
    }
    g.translate(620, 340);
    g.scale(side, 1);
    g.rotate(-side * 0.27);
    g.textAlign = "center";
    g.font = "italic 900 83px sans-serif";
    for (const [i, word] of ["SHARK", "DANGER"].entries()) {
      g.lineWidth = 19;
      g.strokeStyle = enamel;
      g.strokeText(word, 0, i * 75);
      g.lineWidth = 12;
      g.strokeStyle = black;
      g.strokeText(word, 0, i * 75);
      g.fillStyle = acid;
      g.fillText(word, 0, i * 75);
    }
    g.restore();
  }
  g.fillStyle = acid;
  g.textAlign = "center";
  g.font = "bold 49px monospace";
  for (const x of [0, 2048]) g.fillText("</>", x, 577);
  return g.getImageData(0, 0, 2048, 1024);
}
// Studio reflection atlas, including two soft boxes and a long rim light.
export function studio() {
  const texture = new Uint8Array(512 * 512 * 4);
  const beam = (d: number, w: number) => 1 / (1 + (d / w) ** 4);
  for (let j = 0; j < 512; j++)
    for (let i = 0; i < 512; i++) {
      const x = (i - 256) / 256,
        y = (j - 256) / 256,
        z = sqrt(max(0, 1 - x * x - y * y)),
        u = 2 * z * x,
        v = 2 * z * y;
      const rim = pow(1 - z, 3);
      const a = v - 0.69 - 0.24 * u,
        b = u + 0.79 - 0.12 * v;
      const value =
        11 +
        rim * 116 +
        max(0, v) * 42 +
        beam(a, 0.16) * 61 +
        beam(a, 0.02) * 172 +
        beam(b, 0.024) * 168 * clamp(v * 4 + 1) +
        beam(u - 0.83, 0.035) * 74 +
        beam(v + 0.82, 0.022) * 58;
      const mirror =
        4 +
        rim * 105 +
        max(0, v) * 28 +
        beam(a, 0.021) * 171 +
        beam(a, 0.13) * 24 +
        beam(u - 0.42 - 0.24 * v, 0.011) * 75 * clamp(2 * v + 0.6) +
        beam(b, 0.04) * 124 * clamp(v * 3 + 1) +
        beam(u - 0.91, 0.017) * 117 +
        beam(v + 0.72, 0.032) * 39;
      const idx = (j * 512 + i) * 4;
      texture[idx] = min(255, value);
      texture[idx + 1] = min(255, mirror);
      texture[idx + 2] = min(
        255,
        30 + value * 0.82 + beam(v + 0.4, 0.18) * 145,
      );
      texture[idx + 3] = 255;
    }
  return texture;
}

type Tint = [number, number, number];
type Draw = (points: Float32Array, paint: Tint) => void;
// Use the same projected mesh, finish and lighting for WebGL and software.
function accelerated(
  gl: WebGL2RenderingContext,
  indices: Uint16Array,
  decal: ImageData,
  light: Uint8Array,
) {
  const program = gl.createProgram()!;
  function compile(kind: number, src: string) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  compile(
    gl.VERTEX_SHADER,
    `#version 300 es
 layout(location=0) in vec3 pos;
 layout(location=1) in vec4 maps;
 layout(location=2) in float surface;
 out vec4 uv;
 flat out int mat;
 void main(){gl_Position=vec4(pos.x,-pos.y,-pos.z*.5,1.);uv=maps;mat=int(surface);}`,
  );
  compile(
    gl.FRAGMENT_SHADER,
    `#version 300 es
 precision highp float;
 uniform sampler2D art;
 uniform sampler2D lights;
 uniform vec3 paint;
 in vec4 uv;
 flat in int mat;
 out vec4 frag;
 void main(){
 vec3 f=texture(lights,uv.xy).rgb;
 vec3 mask=texture(art,uv.zw).rgb;
 vec3 color=vec3(f.r*.55+mask.r*.48-.045);
 if(mat==1) color=vec3(.86,.95,1.12)*f.g;
 if(mat==2) color=vec3(.02+f.r*.16);
 if(mat==3) color=vec3(f.b);
 if(mat==4||mat==0) color=mix(color,paint*(.77+.5*f.r),mat==4?1.:mask.g);
 if(mat==0) color=mix(color,vec3(.89,1.,.035)*(.77+.5*f.r),mask.b);
 frag=vec4(color,1.);
 }`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program) ?? "Helmet shader");
  gl.useProgram(program);
  const buffers = [gl.createBuffer(), gl.createBuffer()];
  gl.bindBuffer(gl.ARRAY_BUFFER, buffers[0]);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers[1]);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  for (const [i, count, offset] of [
    [0, 3, 0],
    [1, 4, 12],
    [2, 1, 28],
  ]) {
    gl.vertexAttribPointer(i, count, gl.FLOAT, false, 32, offset);
    gl.enableVertexAttribArray(i);
  }
  const textures = [gl.createTexture(), gl.createTexture()];
  for (let i = 0; i < 2; i++) {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, textures[i]);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      i ? 512 : 2048,
      i ? 512 : 1024,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      i ? light : decal.data,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, axis, gl.CLAMP_TO_EDGE);
    gl.uniform1i(gl.getUniformLocation(program, i ? "lights" : "art"), i);
  }
  const tint = gl.getUniformLocation(program, "paint");
  gl.enable(gl.DEPTH_TEST);
  const draw: Draw = (points, paint) => {
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(tint, paint[0] / 255, paint[1] / 255, paint[2] / 255);
    gl.bufferData(gl.ARRAY_BUFFER, points, gl.DYNAMIC_DRAW);
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
  };
  return {
    draw,
    dispose() {
      buffers.forEach((b) => gl.deleteBuffer(b));
      textures.forEach((t) => gl.deleteTexture(t));
      gl.deleteProgram(program);
    },
  };
}

function fallback(
  ctx: CanvasRenderingContext2D,
  indices: Uint16Array,
  decal: ImageData,
  lights: Uint8Array,
) {
  let image: ImageData, depth: Float32Array, px: Uint32Array;
  const art = decal.data;
  const draw: Draw = (p, paint) => {
    const n = ctx.canvas.width;
    if (image?.width !== n) {
      image = ctx.createImageData(n, n);
      depth = new Float32Array(n * n);
      px = new Uint32Array(image.data.buffer);
    }
    depth.fill(-5);
    px.fill(0);
    for (let i = 0; i < p.length; i += 8) {
      p[i] = (1 + p[i]) * n * 0.5;
      p[i + 1] = (1 + p[i + 1]) * n * 0.5;
    }
    for (let i = 0; i < indices.length; i += 3) {
      const a = indices[i] * 8,
        b = indices[i + 1] * 8,
        c = indices[i + 2] * 8;
      const x = p[a],
        y = p[a + 1],
        bx = p[b] - x,
        by = p[b + 1] - y,
        cx = p[c] - x,
        cy = p[c + 1] - y;
      const det = bx * cy - by * cx;
      if (abs(det) < 0.0001) continue;
      const x0 = max(0, Math.ceil(x + min(0, bx, cx))),
        x1 = min(n - 1, Math.floor(x + max(0, bx, cx)));
      const y0 = max(0, Math.ceil(y + min(0, by, cy))),
        y1 = min(n - 1, Math.floor(y + max(0, by, cy))),
        mat = p[a + 7];
      for (let v = y0; v <= y1; v++)
        for (let u = x0; u <= x1; u++) {
          const l = ((u - x) * cy - (v - y) * cx) / det,
            m = ((v - y) * bx - (u - x) * by) / det,
            k = 1 - l - m;
          if (l < -0.0001 || m < -0.0001 || k < -0.0001) continue;
          const j = v * n + u,
            z = p[a + 2] * k + p[b + 2] * l + p[c + 2] * m;
          if (z < depth[j]) continue;
          depth[j] = z;
          const sx = ((p[a + 3] * k + p[b + 3] * l + p[c + 3] * m) * 511) | 0,
            sy = ((p[a + 4] * k + p[b + 4] * l + p[c + 4] * m) * 511) | 0;
          const h = (sy * 512 + sx) * 4,
            f = lights[h];
          let r = 0,
            g = 0,
            blue = 0;
          if (mat === 1) {
            r = lights[h + 1] * 0.86;
            g = lights[h + 1] * 0.95;
            blue = lights[h + 1] * 1.12;
          } else if (mat === 2) r = g = blue = 5 + f * 0.16;
          else if (mat === 3) r = g = blue = lights[h + 2];
          else {
            const tx =
                ((p[a + 5] * k + p[b + 5] * l + p[c + 5] * m) * 2047) | 0,
              ty = ((p[a + 6] * k + p[b + 6] * l + p[c + 6] * m) * 1023) | 0;
            const o = (ty * 2048 + tx) * 4;
            if (mat === 0 && art[o + 2] > 128) {
              g = 196 + f * 0.5;
              r = 0.89 * g;
              blue = 0.035 * g;
            } else if (mat === 4 || art[o + 1] > 128) {
              const t = 0.77 + f / 510;
              r = paint[0] * t;
              g = paint[1] * t;
              blue = paint[2] * t;
            } else r = g = blue = max(0, f * 0.55 + art[o] * 0.48 - 11);
          }
          px[j] =
            0xff000000 |
            (min(255, blue) << 16) |
            (min(255, g) << 8) |
            min(255, r);
        }
    }
    ctx.putImageData(image, 0, 0);
  };
  return { draw, dispose() {} };
}
export function createHelmet(canvas: HTMLCanvasElement) {
  const { vertices, indices } = geometry(),
    decal = finish(),
    light = studio();
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true });
  const engine = gl
    ? accelerated(gl, indices, decal, light)
    : fallback(canvas.getContext("2d")!, indices, decal, light);
  const points = new Float32Array((vertices.length / 10) * 8);
  function render(
    yaw: number,
    pitch: number,
    roll: number,
    open: number,
    color: Tint,
  ) {
    const cy = cos(yaw),
      sy = sin(yaw),
      cp = cos(pitch),
      sp = sin(pitch),
      cr = cos(roll),
      sr = sin(roll),
      ch = cos(open),
      sh = sin(open);
    for (let i = 0, j = 0; i < vertices.length; i += 10, j += 8) {
      for (let k = 0; k < 6; k += 3) {
        const x = vertices[i + k];
        let y = vertices[i + k + 1],
          z = vertices[i + k + 2];
        if (vertices[i + 9]) {
          const y0 = k ? 0 : 0.08,
            z0 = k ? 0 : 0.15;
          const up = (y - y0) * ch + (z - z0) * sh + y0;
          z = (z - z0) * ch - (y - y0) * sh + z0;
          y = up;
        }
        const a = x * cy + z * sy,
          d = z * cy - x * sy,
          b = y * cp - d * sp,
          e = y * sp + d * cp;
        const u = a * cr - b * sr,
          v = b * cr + a * sr;
        if (!k) {
          points[j] = u * 0.664;
          points[j + 1] = -v * 0.664;
          points[j + 2] = e;
        } else {
          const sign = e < 0 ? -0.499 : 0.499;
          points[j + 3] = 0.5 + u * sign;
          points[j + 4] = 0.5 + v * sign;
        }
      }
      points[j + 5] = vertices[i + 6];
      points[j + 6] = vertices[i + 7];
      points[j + 7] = vertices[i + 8];
    }
    engine.draw(points, color);
  }
  return { render, gpu: !!gl, dispose: engine.dispose };
}
