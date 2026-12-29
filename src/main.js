import * as THREE from 'three'
import { canvas as painting, H, paint, W } from './art.js'
import { glyphSheet, RAMP } from './glyphs.js'

const COLS = 196, ROWS = 147 // how many characters across and down
const ARRIVE = 4.4           // seconds until every character is in place
const view = document.getElementById('scene')
let renderer
try { renderer = new THREE.WebGLRenderer({ canvas: view, antialias: false }) } catch (e) { document.getElementById('fallback').hidden = false; throw e }
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setClearColor(0x0b0705)
const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1)
const art = new THREE.CanvasTexture(painting), sheet = new THREE.CanvasTexture(glyphSheet())
art.generateMipmaps = true; art.minFilter = THREE.LinearMipmapLinearFilter; sheet.minFilter = THREE.LinearMipmapLinearFilter; sheet.anisotropy = 4

const uniforms = { art: { value: art }, sheet: { value: sheet }, time: { value: 0 }, scale: { value: new THREE.Vector2(1, 1) }, light: { value: new THREE.Vector3(0.5, 0.5, 0) }, rings: { value: Array.from({ length: 6 }, () => new THREE.Vector3(0, 0, -99)) } }
const g = new THREE.InstancedBufferGeometry(), quad = new THREE.PlaneGeometry(1, 1)
g.index = quad.index; g.setAttribute('position', quad.attributes.position); g.setAttribute('uv', quad.attributes.uv)
const cell = new Float32Array(COLS * ROWS * 3)
for (let i = 0; i < COLS * ROWS; i++) cell.set([(i % COLS + 0.5) / COLS, (Math.floor(i / COLS) + 0.5) / ROWS, Math.random()], i * 3)
g.setAttribute('cell', new THREE.InstancedBufferAttribute(cell, 3)); g.instanceCount = COLS * ROWS

const letters = new THREE.Mesh(g, new THREE.ShaderMaterial({
  uniforms, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  vertexShader: /* glsl */ `
  attribute vec3 cell; uniform sampler2D art; uniform float time; uniform vec2 scale; uniform vec3 light, rings[6];
  varying vec2 vUv, vGlyph; varying float vHere, vGlow, vFlat; varying vec3 vC;
  const vec2 SHAPE = vec2(${(W / H).toFixed(4)}, 1.);
  void main() {
    vec3 c = textureLod(art, cell.xy, 2.).rgb; float lum = dot(c, vec3(.3, .59, .11));
    vec2 q = (cell.xy - .5) * SHAPE; float far = length(q), id = cell.z;
    // each letter flies in from a spinning cloud
    float k = clamp((time - .5 - far * 1.3 - id * .9) / 1.7, 0., 1.); k = 1. - pow(1. - k, 3.);
    float a = id * 6.283 * 7. + time * .5 + (1. - k) * 2.6, r = .12 + fract(id * 91.7) * .85;
    vec2 p = mix(vec2(cos(a) * r * 1.2, sin(a) * r), q, k); p += (1. - k) * k * vec2(-q.y, q.x) * 1.6;
    // the light under the cursor, and the rings it leaves
    vec2 to = q - (light.xy - .5) * SHAPE; float d = length(to); vGlow = exp(-d * d * 120.) * light.z; float lift = vGlow * .9;
    for (int i = 0; i < 6; i++) { float age = time - rings[i].z; vec2 e = q - (rings[i].xy - .5) * SHAPE; float dist = length(e), w = exp(-pow((dist - age * .34) * 44., 2.)) * exp(-age * 2.1) * step(0., age); p += e / max(dist, .03) * w * .010; vGlow += w * .55; }
        float edge = smoothstep(1.02, .90, length((cell.xy - .5) * vec2(1.9, 1.86)) + .05 * sin(atan(q.y, q.x) * 5.) - .06);
    float pick = clamp(lum * 1.15 + (id - .5) * .16 + vGlow * .3, 0., .999);
    if (time > 4. && fract(id * 57. + floor(time * 3. + id * 9.) * .137) < .012) pick = fract(id * 13. + time); // a few letters keep changing
    vGlyph = vec2(floor(pick * ${RAMP.length}.), 0.); vC = c; vHere = edge * mix(.75, 1., k) * smoothstep(0., .35, time); vFlat = k;
    vec2 size = SHAPE / vec2(${COLS}., ${ROWS}.) * mix(1.5, 1.12 + lift * .6, k); vec2 at = p + position.xy * size;
    vUv = vec2(uv.x, uv.y); gl_Position = vec4(at * scale, 0., 1.);
  }`,
  fragmentShader: /* glsl */ `
  uniform sampler2D sheet; varying vec2 vUv, vGlyph; varying float vHere, vGlow, vFlat; varying vec3 vC;
  void main() {
    float ink = texture2D(sheet, vec2((vGlyph.x + clamp(vUv.x, .02, .98)) / ${RAMP.length}., vUv.y)).r;
    vec3 c = pow(vC, vec3(1.12)) * 1.95; c += vec3(1., .86, .58) * vGlow * .85;
    float back = .74 * vFlat; float a = max(ink, back) * vHere; if (a < .01) discard;
    gl_FragColor = vec4(mix(c * .46, c, ink) * a, a);
  }`,
}))
letters.frustumCulled = false; scene.add(letters)

function resize() {
  const w = innerWidth, h = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, 2.5)); renderer.setSize(w, h, false)
  const screen = w / h, fit = Math.min(2, (2 * screen) / (W / H)) * 0.99 // as big as possible without cutting anything off
  uniforms.scale.value.set(fit / screen, fit)
}
addEventListener('resize', resize); resize()

// Where the light is: under the pointer, or wandering on its own.
const hand = { x: 0.5, y: 0.5, on: false, at: -9 }, light = { x: 0.5, y: 0.5 }, gaze = { x: 0, y: 0 }
let ring = 0, last = { x: 0, y: 0 }, now = 0
const toArt = (e) => { const s = uniforms.scale.value; return [((e.clientX / innerWidth) * 2 - 1) / s.x / (W / H) + 0.5, (1 - (e.clientY / innerHeight) * 2) / s.y + 0.5] }
const drop = (x, y) => { uniforms.rings.value[ring++ % 6].set(x, y, now) }
view.addEventListener('pointermove', (e) => { [hand.x, hand.y] = toArt(e); hand.on = true; hand.at = now })
view.addEventListener('pointerdown', (e) => { [hand.x, hand.y] = toArt(e); hand.on = true; hand.at = now; drop(hand.x, hand.y) })
view.addEventListener('pointerleave', () => { hand.on = false })

// Two quick blinks, then a long look, over and over.
const BLINKS = [6.2, 9.8, 13.6, 13.95, 18.4, 22.6, 25.8, 26.15]
const blink = (t) => { const m = t < 28 ? t : 6 + ((t - 6) % 22); return Math.max(0, ...BLINKS.map((b) => 1 - Math.abs(m - b) / 0.17)) }

function draw(t, dt) {
  now = t; const u = uniforms, idle = !hand.on || t - hand.at > 6
  const goal = idle ? { x: 0.5 + 0.36 * Math.sin(t * 0.7), y: 0.5 + 0.2 * Math.sin(t * 1.1 + 1) } : hand
  const k = 1 - Math.exp(-dt * 9); light.x += (goal.x - light.x) * k; light.y += (goal.y - light.y) * k
  const g = 1 - Math.exp(-dt * 6), clip = (v) => Math.max(-1, Math.min(1, v))
  gaze.x += (clip((light.x - 0.5) * 2.4) - gaze.x) * g; gaze.y += (clip((0.46 - light.y) * 2.6) - gaze.y) * g
  if (t > ARRIVE && Math.hypot(light.x - last.x, light.y - last.y) > 0.16) { last = { ...light }; drop(light.x, light.y) }
  const shut = blink(t); paint(gaze, shut * shut * (3 - 2 * shut)); art.needsUpdate = true
  u.time.value = t; u.light.value.set(light.x, light.y, Math.min(1, Math.max(0, (t - ARRIVE + 1) / 1)))
  renderer.render(scene, camera)
}

let start = performance.now(), held = null, before = 0
document.getElementById('replay').addEventListener('click', () => { start = performance.now(); held = null; uniforms.rings.value.forEach((r) => (r.z = -99)) })
window.film = { seek(t) { held = t } }
requestAnimationFrame(function loop(ms) { const t = held ?? Math.max(0, ms - start) / 1000; draw(t, Math.min(0.1, Math.abs(t - before) || 0.016)); before = t; requestAnimationFrame(loop) })
