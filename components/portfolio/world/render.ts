// World coordinates are right-handed, with Y up. Each face carries a flat sun-lit colour.
export type V = [number, number, number];
export type Face = [V, V, V, number];
export const { sin, cos, PI } = Math;
export function tint(c: number, k: number, b = 0) {
  return (
    (Math.min(255, (c >> 16) * k + b) << 16) |
    (Math.min(255, ((c >> 8) & 255) * k + b) << 8) |
    Math.min(255, (c & 255) * k + b)
  );
}
export class Model {
  faces: Face[] = [];
  x: number;
  z: number;
  angle: number;
  constructor(x = 0, z = 0, angle = 0) {
    this.x = x;
    this.z = z;
    this.angle = angle;
  }
  point(x: number, y: number, z: number): V {
    return [
      this.x + x * cos(this.angle) + z * sin(this.angle),
      y,
      this.z + z * cos(this.angle) - x * sin(this.angle),
    ];
  }
  tri(a: V, b: V, c: V, color: number) {
    this.faces.push([a, b, c, color]);
  }
  quad(a: V, b: V, c: V, d: V, color: number) {
    this.tri(a, b, c, color);
    this.tri(a, c, d, color);
  }
  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    tilt = 0,
  ) {
    const pt = (i: number, j: number, k: number) =>
      this.point(
        x + (i * w) / 2,
        y + (j * h * cos(tilt) - k * d * sin(tilt)) / 2,
        z + (k * d * cos(tilt) + j * h * sin(tilt)) / 2,
      );
    const a = pt(-1, -1, 1),
      b = pt(1, -1, 1),
      e = pt(1, 1, 1),
      f = pt(-1, 1, 1),
      g = pt(-1, -1, -1),
      l = pt(1, -1, -1),
      m = pt(1, 1, -1),
      n = pt(-1, 1, -1);
    this.quad(a, b, e, f, c);
    this.quad(g, l, m, n, tint(c, 0.89));
    this.quad(a, f, n, g, tint(c, 1.04));
    this.quad(b, l, m, e, tint(c, 0.73));
    this.quad(f, e, m, n, tint(c, 1.06, 7));
    this.quad(a, b, l, g, tint(c, 0.62));
  }
  // Ring profiles for faceted solids, tapers, foliage and turned details.
  lathe(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    profile: number[][],
    n = 9,
    spin = 0,
  ) {
    let last: V[] = [];
    for (const [v, r, k] of profile) {
      const ring = Array.from({ length: n }, (_, i) => {
        const a = (i * 2 * PI) / n + spin;
        return this.point(x + sin(a) * w * r, y + v * h, z + cos(a) * d * r);
      });
      if (last.length)
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n,
            a = ((i + 0.5) * 2 * PI) / n + this.angle + spin;
          this.quad(
            last[i],
            last[j],
            ring[j],
            ring[i],
            tint(c, k * (0.88 + 0.13 * cos(a + 0.75))),
          );
        }
      last = ring;
    }
  }
  ball(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    n = 8,
  ) {
    this.lathe(
      x,
      y,
      z,
      w,
      h,
      d,
      c,
      [
        [-1, 0, 0],
        [-0.5, 0.86, 0.7],
        [0.25, 1, 1],
        [0.8, 0.68, 1.12],
        [1, 0, 1.24],
      ],
      n,
    );
  }
  disc(
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    c: number,
    n = 14,
  ) {
    const p = this.point(x, y, z);
    const rim = (i: number) =>
      this.point(
        x + w * sin((2 * PI * i) / n),
        y,
        z + d * cos((2 * PI * i) / n),
      );
    for (let i = 0; i < n; i++) this.tri(p, rim(i), rim(i + 1), c);
  }
}
export class Camera {
  x = 0;
  y = 0;
  z = 0;
  yaw = 0;
  pitch = 0.32;
  f = 1;
  w = 1;
  h = 1;
  set(
    x: number,
    z: number,
    yaw: number,
    pitch: number,
    range: number,
    w: number,
    h: number,
    target: number,
  ) {
    this.yaw = yaw;
    this.pitch = pitch;
    this.x = x + range * sin(yaw);
    this.z = z + range * cos(yaw);
    this.y = target + range * Math.tan(pitch);
    this.w = w;
    this.h = h;
    this.f = h * Math.min(0.821, Math.max(0.64, (w / h) * 0.47));
  }
  transform([x, y, z]: V): V {
    x -= this.x;
    y -= this.y;
    z -= this.z;
    const r = -x * sin(this.yaw) - z * cos(this.yaw);
    return [
      x * cos(this.yaw) - z * sin(this.yaw),
      -r * sin(this.pitch) - y * cos(this.pitch),
      r * cos(this.pitch) - y * sin(this.pitch),
    ];
  }
  screen([x, y, z]: V): V {
    return [
      this.w / 2 + (x * this.f) / z,
      this.h / 2 + (y * this.f) / z,
      1 / z,
    ];
  }
  ground(x: number, y: number) {
    const u = (x - this.w / 2) / this.f,
      v = (y - this.h / 2) / this.f;
    const depth = this.y / (sin(this.pitch) + v * cos(this.pitch));
    if (depth <= 0 || depth > 80) return;
    const f = depth * (cos(this.pitch) - v * sin(this.pitch));
    return [
      this.x + u * depth * cos(this.yaw) - f * sin(this.yaw),
      this.z - u * depth * sin(this.yaw) - f * cos(this.yaw),
    ];
  }
}
export function light(c: number, night: boolean) {
  if (!night || (c >> 16 > 245 && (c & 255) < 165)) return c;
  return (
    (((c >> 16) * 0.33) << 16) |
    ((((c >> 8) & 255) * 0.4) << 8) |
    ((c & 255) * 0.69 + 16)
  );
}
// Scan-convert triangles with a reciprocal depth buffer on browsers without WebGL.
export function software(canvas: HTMLCanvasElement, cam: Camera) {
  const ctx = canvas.getContext("2d")!;
  let img: ImageData, depth: Float32Array, px: Uint32Array;
  function triangle(a: V, b: V, c: V, color: number) {
    if (a[1] > b[1]) [a, b] = [b, a];
    if (b[1] > c[1]) [b, c] = [c, b];
    if (a[1] > b[1]) [a, b] = [b, a];
    const w = cam.w,
      end = Math.min(cam.h, Math.ceil(c[1])),
      start = Math.max(0, Math.ceil(a[1]));
    if (
      start >= end ||
      Math.min(a[0], b[0], c[0]) >= w ||
      Math.max(a[0], b[0], c[0]) < 0
    )
      return;
    const value =
      0xff000000 | ((color & 255) << 16) | (color & 65280) | (color >> 16);
    for (let y = start; y < end; y++) {
      const p = y < b[1] ? a : b,
        q = y < b[1] ? b : c,
        k = (y - a[1]) / (c[1] - a[1]),
        t = (y - p[1]) / (q[1] - p[1]);
      const l = a[0] + k * (c[0] - a[0]),
        r = p[0] + t * (q[0] - p[0]),
        z = a[2] + k * (c[2] - a[2]),
        dz = (p[2] + t * (q[2] - p[2]) - z) / (r - l);
      const left = Math.max(0, Math.ceil(Math.min(l, r))),
        right = Math.min(w, Math.ceil(Math.max(l, r)));
      let v = z + (left - l) * dz;
      for (let i = y * w + left; i < y * w + right; i++, v += dz)
        if (v > depth[i]) {
          depth[i] = v;
          px[i] = value;
        }
    }
  }
  return (models: Model[], night: boolean) => {
    if (!img || img.width !== cam.w || img.height !== cam.h) {
      img = ctx.createImageData(cam.w, cam.h);
      depth = new Float32Array(cam.w * cam.h);
      px = new Uint32Array(img.data.buffer);
    }
    depth.fill(0);
    px.fill(0);
    const near = 0.14;
    for (const model of models)
      for (const [a, b, c, color] of model.faces) {
        const u = cam.transform(a),
          v = cam.transform(b),
          w = cam.transform(c);
        if (Math.max(u[2], v[2], w[2]) <= near) continue;
        const col = light(color, night);
        if (Math.min(u[2], v[2], w[2]) >= near) {
          triangle(cam.screen(u), cam.screen(v), cam.screen(w), col);
          continue;
        }
        const out: V[] = [],
          vs = [u, v, w];
        for (let i = 0; i < 3; i++) {
          const p = vs[i],
            q = vs[(i + 1) % 3];
          if (p[2] >= near) out.push(cam.screen(p));
          if (p[2] >= near !== q[2] >= near) {
            const k = (near - p[2]) / (q[2] - p[2]);
            out.push(
              cam.screen([
                p[0] + k * (q[0] - p[0]),
                p[1] + k * (q[1] - p[1]),
                near,
              ]),
            );
          }
        }
        for (let i = 2; i < out.length; i++)
          triangle(out[0], out[i - 1], out[i], col);
      }
    ctx.putImageData(img, 0, 0);
  };
}
export function renderer(canvas: HTMLCanvasElement, cam: Camera) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true });
  if (!gl) return { draw: software(canvas, cam), gpu: false, dispose() {} };
  const program = gl.createProgram()!;
  function compile(kind: number, source: string) {
    const s = gl!.createShader(kind)!;
    gl!.shaderSource(s, source);
    gl!.compileShader(s);
    gl!.attachShader(program, s);
    gl!.deleteShader(s);
  }
  compile(
    gl.VERTEX_SHADER,
    `#version 300 es
 layout(location=0) in vec3 point;
 layout(location=1) in vec3 rgb;
 uniform vec3 eye;
 uniform vec4 rot;
 uniform vec2 lens;
 out vec3 color;
 void main(){
 vec3 d=point-eye;
 float x=d.x*rot.x-d.z*rot.y;
 float r=-d.x*rot.y-d.z*rot.x;
 float y=r*rot.w+d.y*rot.z;
 float z=r*rot.z-d.y*rot.w;
 gl_Position=vec4(lens*vec2(x,y),z*1.002-.28,z);
 color=rgb/255.;
 }`,
  );
  compile(
    gl.FRAGMENT_SHADER,
    `#version 300 es
 precision mediump float;
 in vec3 color;
 out vec4 pixel;
 void main(){pixel=vec4(color,1.);}`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program) ?? "Shader error");
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  for (let i = 0; i < 2; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12);
  }
  const eye = gl.getUniformLocation(program, "eye"),
    rot = gl.getUniformLocation(program, "rot"),
    lens = gl.getUniformLocation(program, "lens");
  let data = new Float32Array(0);
  return {
    gpu: true,
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
    draw(models: Model[], night: boolean) {
      gl.viewport(0, 0, cam.w, cam.h);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(eye, cam.x, cam.y, cam.z);
      gl.uniform4f(
        rot,
        cos(cam.yaw),
        sin(cam.yaw),
        cos(cam.pitch),
        sin(cam.pitch),
      );
      gl.uniform2f(lens, (2 * cam.f) / cam.w, (2 * cam.f) / cam.h);
      const size = models.reduce((n, m) => n + m.faces.length * 18, 0);
      if (size > data.length) data = new Float32Array(size + 16384);
      let offset = 0;
      for (const model of models)
        for (const face of model.faces) {
          const c = light(face[3], night);
          for (let i = 0; i < 3; i++) {
            const v = face[i] as V;
            data[offset++] = v[0];
            data[offset++] = v[1];
            data[offset++] = v[2];
            data[offset++] = c >> 16;
            data[offset++] = (c >> 8) & 255;
            data[offset++] = c & 255;
          }
        }
      gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, size), gl.STREAM_DRAW);
      gl.drawArrays(gl.TRIANGLES, 0, size / 6);
    },
  };
}
