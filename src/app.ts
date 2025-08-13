import { Model } from '@luma.gl/engine';
import { Buffer } from '@luma.gl/webgl';

// WebGL2 を取得（luma v8 は WebGL2 が前提の機能が多い）
const canvas = document.getElementById('glcanvas') as HTMLCanvasElement;
const gl = canvas.getContext('webgl2') as WebGL2RenderingContext;
if (!gl) throw new Error('WebGL2 unsupported');

// リサイズ（DPR対応・全画面）
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.floor(canvas.clientWidth * dpr || window.innerWidth * dpr);
  const h = Math.floor(canvas.clientHeight * dpr || window.innerHeight * dpr);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w; canvas.height = h;
    gl.viewport(0, 0, w, h);
  }
}
resize();
window.addEventListener('resize', resize);

// ---- シェーダ ----
const vs = `#version 300 es
in vec2 position;
uniform float u_time;
void main() {
  float c = cos(u_time), s = sin(u_time);
  mat2 R = mat2(c, -s, s, c);
  vec2 p = R * position * 0.7;
  gl_Position = vec4(p, 0.0, 1.0);
}
`;

const fs = `#version 300 es
precision highp float;
out vec4 color;
void main() {
  color = vec4(1.0);
}
`;

// 三角形の頂点（XY 2D）
const tri = new Float32Array([
  0, 1,
  -0.866, -0.5,
  0.866, -0.5
]);
const position = new Buffer(gl, { data: tri });

// Model を作成（luma v8 の基本描画ユニット）
const model = new Model(gl, {
  vs, fs,
  drawMode: gl.TRIANGLES,
  vertexCount: 3,
  attributes: { position: { buffer: position, size: 2 } }
});

// ---- ループ ----
let t0 = performance.now();
function frame(now: number) {
  resize();
  const time = (now - t0) / 1000;

  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);

  model.setUniforms({ u_time: time });
  model.draw();

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

