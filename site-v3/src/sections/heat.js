// HEAT FIELD (Three.js): one particle system whose behaviour follows the lead
// temperature. Hot = embers rising fast and flickering; warm = slow amber motes;
// cold = six-armed snowflakes drifting down. Particles part around the cursor.
// Crisp shapes only (hard-edged discs/stars, no blur). Lazy-loaded by leads.js.
import {
  WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, BufferAttribute,
  Points, ShaderMaterial, AdditiveBlending, Vector2,
} from "three";

const vertexShader = /* glsl */ `
  uniform float uTime, uPhase, uHeat, uPix, uH, uW;
  uniform vec2 uMouse;
  attribute vec4 aSeed;
  varying float vSeed;
  varying float vFlick;
  void main() {
    float spd = 0.55 + aSeed.w * 0.9;
    float y = mod(aSeed.y * 2.0 * uH + uPhase * spd + uH, 2.0 * uH) - uH;
    float sway = sin(uTime * (0.5 + aSeed.w) + aSeed.x * 40.0) * mix(0.32, 0.05, uHeat);
    vec3 p = vec3((aSeed.x * 2.0 - 1.0) * uW + sway, y, mix(-3.2, 1.4, aSeed.z));
    vec2 d = p.xy - uMouse;
    float m = exp(-dot(d, d) * 2.2);
    p.xy += normalize(d + 1e-4) * m * 0.45;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    vFlick = mix(1.0, 0.55 + 0.45 * sin(uTime * (7.0 + aSeed.w * 11.0) + aSeed.x * 60.0), uHeat);
    float size = mix(7.5, 5.2, smoothstep(0.0, 0.6, uHeat)) * (0.55 + aSeed.w * 0.9);
    gl_PointSize = size * uPix * (5.0 / -mv.z);
    vSeed = aSeed.w;
  }`;

const fragmentShader = /* glsl */ `
  uniform float uHeat;
  varying float vSeed;
  varying float vFlick;
  void main() {
    vec2 c = gl_PointCoord * 2.0 - 1.0;
    float r = length(c);
    float a = atan(c.y, c.x);
    float star = step(r, 0.22 + 0.78 * pow(abs(cos(3.0 * a)), 10.0));   // six thin arms
    float disc = step(r, 1.0);
    float shape = mix(star, disc, smoothstep(0.2, 0.55, uHeat));
    if (shape < 0.5) discard;
    vec3 hot = mix(vec3(1.0, 0.24, 0.05), vec3(1.0, 0.8, 0.32), vSeed);
    vec3 warm = mix(vec3(1.0, 0.62, 0.16), vec3(1.0, 0.86, 0.5), vSeed);
    vec3 cold = vec3(0.8, 0.93, 1.0);
    vec3 col = uHeat > 0.5 ? mix(warm, hot, (uHeat - 0.5) * 2.0) : mix(cold, warm, uHeat * 2.0);
    float core = 1.0 - 0.45 * r * uHeat;
    float alpha = mix(0.6, 1.0, uHeat) * (0.5 + vSeed * 0.5);
    gl_FragColor = vec4(col * core * vFlick, alpha);
  }`;

export function initHeat(layer, heat) {
  if (!layer) return;
  let renderer;
  try { renderer = new WebGLRenderer({ alpha: true, antialias: false, powerPreference: "low-power" }); }
  catch { return; }
  const mobile = matchMedia("(max-width: 860px)").matches;
  const N = mobile ? 260 : 850;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  layer.appendChild(renderer.domElement);

  const scene = new Scene();
  const cam = new PerspectiveCamera(50, 1, 0.1, 50);
  cam.position.z = 5;
  const halfH = 5 * Math.tan((25 * Math.PI) / 180);

  const seeds = new Float32Array(N * 4);
  for (let i = 0; i < N * 4; i++) seeds[i] = Math.random();
  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(new Float32Array(N * 3), 3));
  geo.setAttribute("aSeed", new BufferAttribute(seeds, 4));
  const uniforms = {
    uTime: { value: 0 }, uPhase: { value: 0 }, uHeat: { value: heat.t }, uPix: { value: 1 },
    uH: { value: halfH * 1.35 }, uW: { value: 4 }, uMouse: { value: new Vector2(99, 99) },
  };
  const mat = new ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false, blending: AdditiveBlending });
  const pts = new Points(geo, mat);
  pts.frustumCulled = false;
  scene.add(pts);

  const resize = () => {
    const w = layer.clientWidth, h = layer.clientHeight;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    uniforms.uW.value = halfH * cam.aspect * 1.45;
    uniforms.uPix.value = renderer.getPixelRatio() * Math.min(1.4, Math.max(0.8, h / 900));
  };
  resize();
  addEventListener("resize", resize);

  const target = new Vector2(99, 99);
  addEventListener("pointermove", (e) => {
    target.set((e.clientX / innerWidth * 2 - 1) * halfH * cam.aspect, -(e.clientY / innerHeight * 2 - 1) * halfH);
  });

  let prev = performance.now(), cur = heat.t;
  renderer.setAnimationLoop((now) => {
    const dt = Math.min(0.05, (now - prev) / 1000);
    prev = now;
    if (!heat.active || document.hidden) return;
    cur += (heat.t - cur) * Math.min(1, dt * 4);
    const v = -0.34 + 1.2 * Math.pow(cur, 1.35);   // falls when cold, rises when hot
    uniforms.uPhase.value += v * dt;
    uniforms.uTime.value += dt;
    uniforms.uHeat.value = cur;
    uniforms.uMouse.value.lerp(target, Math.min(1, dt * 6));
    renderer.render(scene, cam);
  });
}
