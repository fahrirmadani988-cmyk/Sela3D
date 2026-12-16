import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { TransformControls } from "three/addons/controls/TransformControls.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";
import { OBJExporter } from "three/addons/exporters/OBJExporter.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import {
  createIcons,
  Folder,
  ChevronDown,
  Undo2,
  Redo2,
  Save,
  Upload,
  Plus,
  Grid3x3,
  Box,
  Scan,
  PanelRight,
  CircleHelp,
  SkipBack,
  Play,
  Pause,
  DiamondPlus,
  MousePointer2,
  Move,
  Rotate3d,
  Scaling,
  Hand,
  Eye,
  EyeOff,
  Copy,
  Trash2,
  X,
  FilePlus,
  FolderOpen,
  Download,
  Circle,
  Cylinder,
  Cone,
  Torus,
  Square,
  Boxes,
  Sun,
  Image,
  PenLine,
  RefreshCw,
  Triangle,
  Minus,
  Dot,
  ArrowUpFromLine,
  MonitorPlay,
  Settings2,
  CircleUserRound,
  Check,
  Clipboard,
  SlidersHorizontal,
  Cable,
  LogOut,
  Joystick,
  Activity,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Clapperboard,
  Paintbrush,
  Eraser,
  Video,
} from "lucide";
const icons = {
  Folder,
  ChevronDown,
  Undo2,
  Redo2,
  Save,
  Upload,
  Plus,
  Grid3x3,
  Box,
  Scan,
  PanelRight,
  CircleHelp,
  SkipBack,
  Play,
  Pause,
  DiamondPlus,
  MousePointer2,
  Move,
  Rotate3d,
  Scaling,
  Hand,
  Eye,
  EyeOff,
  Copy,
  Trash2,
  X,
  FilePlus,
  FolderOpen,
  Download,
  Circle,
  Cylinder,
  Cone,
  Torus,
  Square,
  Boxes,
  Sun,
  Image,
  PenLine,
  RefreshCw,
  Triangle,
  Minus,
  Dot,
  ArrowUpFromLine,
  MonitorPlay,
  Settings2,
  CircleUserRound,
  Check,
  Clipboard,
  SlidersHorizontal,
  Cable,
  LogOut,
  Joystick,
  Activity,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Clapperboard,
  Paintbrush,
  Eraser,
  Video,
};
const cloneKeys = (ks) => ks.map((k) => ({ f: k.f, v: [...k.v] }));
const $ = (s) => document.getElementById(s),
  icon = (n) => '<i data-lucide="' + n + '"></i>',
  refresh = () => createIcons({ icons }),
  V = T.Vector3;
const W = new WebAssembly.Instance(
  new WebAssembly.Module(
    Uint8Array.from(atob("__KERNEL__"), (c) => c.charCodeAt(0)),
  ),
).exports;
function read(n) {
  return new Float32Array(W.memory.buffer, W.data(), n * 3).slice();
}
const dialog = $("dialog");
function popup(title, items, extra = "") {
  $("content").innerHTML =
    '<h2></h2><button class="close" title="Tutup">' +
    icon("x") +
    "</button>" +
    extra;
  $("content").querySelector("h2").textContent = title;
  $("content").querySelector(".close").onclick = () => dialog.close();
  for (let [label, id, fn] of items) {
    let b = document.createElement("button");
    b.innerHTML = icon(id);
    b.append(label);
    b.onclick = () => {
      dialog.close();
      fn();
    };
    $("content").append(b);
  }
  refresh();
  dialog.showModal();
}
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};
let timer;
function toast(msg) {
  $("toast").textContent = msg;
  clearTimeout(timer);
  timer = setTimeout(() => ($("toast").textContent = ""), 2700);
}
if (
  !$("view").getContext("webgl2", {
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  })
) {
  document.body.textContent =
    "WebGL 2 tidak aktif. Perbarui WebView atau aktifkan akselerasi grafis.";
  throw Error("WebGL2");
}
const canvas = $("view"),
  renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(),
  world = new T.Group(),
  camera = new T.PerspectiveCamera(38, 1, 0.02, 2000);
const orbit = new OrbitControls(camera, canvas),
  gizmo = new TransformControls(camera, canvas),
  helper = gizmo.getHelper();
const grid = new T.GridHelper(60, 60, 0x83939d, 0x778998);
grid.material.transparent = true;
grid.material.opacity = 0.29;
const ground = new T.Mesh(
  new T.PlaneGeometry(120, 120),
  new T.ShadowMaterial({ opacity: 0.28 }),
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.012;
ground.receiveShadow = true;
const sun = new T.DirectionalLight(0xfff3e4, 2.25);
sun.position.set(4, 8, 5);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 });
sun.shadow.normalBias = 0.02;
const rim = new T.DirectionalLight(0xb0dfff, 2.2);
rim.position.set(-4, 5, -5);
scene.add(
  world,
  grid,
  ground,
  sun,
  rim,
  new T.HemisphereLight(0xf6f9ff, 0x8da1b5, 1.75),
  helper,
  camera,
);
let outline = null;
let selected,
  mode = "pick",
  wire = false,
  history = [],
  future = [],
  frame = 0,
  running = false,
  project = "Kibo",
  fps = 24,
  endFrame = 120,
  linear = false,
  autoKey = false,
  building = false,
  editMode = false,
  hit = null,
  overlay = null,
  dirty = true;
const palette = [
  "#bd816a",
  "#c9a66f",
  "#96ac9f",
  "#869db2",
  "#aa96b4",
  "#edece6",
  "#222938",
];
const nodes = () => world.children;
function geometry(data) {
  let g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(data, 3));
  g.computeVertexNormals();
  return g;
}
function add(name, g, color, position = [0, 0, 0], smooth = false) {
  let m = new T.Mesh(
    g,
    new T.MeshStandardMaterial({
      color,
      side: T.DoubleSide,
      roughness: 0.46,
      metalness: 0.08,
      wireframe: wire,
    }),
  );
  m.castShadow = m.receiveShadow = true;
  m.name = name;
  m.position.fromArray(position);
  m.userData = { keys: [], smooth };
  world.add(m);
  return m;
}
function robot() {
  const orange = "#b56a43",
    white = "#f5eede",
    dark = "#202835",
    joint = "#424d5a",
    light = "#bbd1cf";
  const box = (name, s, p, r, c) =>
    add(name, new RoundedBoxGeometry(...s, 3, r), c, p, true);
  const ball = (name, r, p, c) =>
    add(name, new T.SphereGeometry(r, 24, 16).toNonIndexed(), c, p, true);
  const rod = (name, r, len, p, c, turn = false) => {
    let m = add(
      name,
      new T.CylinderGeometry(r, r, len, 32).toNonIndexed(),
      c,
      p,
      true,
    );
    if (turn) m.rotation.z = Math.PI / 2;
    return m;
  };
  const head = box("Helm", [2.34, 1.62, 1.66], [0, 3.05, 0], 0.45, orange);
  box("Bingkai", [2.12, 1.32, 0.52], [0, 3.04, 0.624], 0.25, white);
  box("Visor", [1.97, 1.18, 0.49], [0, 3.04, 0.705], 0.235, "#101b28");
  for (let d of [-1, 1]) {
    let side = d < 0 ? " kanan" : " kiri";
    let eye = box(
      "Optik" + side,
      [0.176, 0.44, 0.12],
      [d * 0.425, 3.07, 0.946],
      0.06,
      light,
    );
    eye.material.emissive.set("#1c2729");
    rod("Engsel" + side, 0.41, 0.19, [d * 1.19, 3.01, 0], joint, true);
    rod("Audio" + side, 0.335, 0.18, [d * 1.31, 3.01, 0], white, true);
    rod("Tutup" + side, 0.207, 0.028, [d * 1.41, 3.01, 0], orange, true);
    ball("Bahu" + side, 0.287, [d * 0.81, 1.77, 0], dark);
    let arm = box(
      "Lengan" + side,
      [0.53, 0.86, 0.68],
      [d * 1.05, 1.49, 0],
      0.22,
      orange,
    );
    arm.rotation.z = d * 0.18;
    ball("Sarung" + side, 0.294, [d * 1.14, 0.963, 0.05], joint);
    rod("Kaki" + side, 0.21, 0.55, [d * 0.422, 0.662, 0], joint);
    box(
      "Sepatu" + side,
      [0.755, 0.53, 1.05],
      [d * 0.43, 0.325, 0.1],
      0.17,
      white,
    );
    box("Sol" + side, [0.75, 0.163, 1.02], [d * 0.43, 0.084, 0.1], 0.07, dark);
  }
  rod("Leher", 0.43, 0.44, [0, 2.16, 0], dark);
  box("Badan", [1.62, 1.27, 1.19], [0, 1.493, 0], 0.34, white);
  box("Panel", [1.05, 0.55, 0.18], [0, 1.54, 0.542], 0.09, joint);
  for (let i = 0; i < 3; i++)
    box(
      "Indikator " + (i + 1),
      [0.143, 0.23, 0.05],
      [-0.275 + i * 0.265, 1.54, 0.64],
      0.023,
      i === 2 ? orange : light,
    );
  rod("Antena", 0.047, 0.55, [-0.7, 4.04, -0.08], joint);
  ball("Sinyal", 0.152, [-0.7, 4.325, -0.08], orange);
  return head;
}
// Baked poses keep the example editable with the same per-object tracks as user projects.
function greet() {
  const neck = new V(0, 2.17, 0),
    shoulder = new V(0.81, 1.77, 0);
  const head = /^(Helm|Bingkai|Visor|Optik|Engsel|Audio|Tutup|Antena|Sinyal)/;
  for (const o of nodes()) {
    const face = head.test(o.name),
      arm = /^(Lengan|Sarung) kiri/.test(o.name);
    if (!face && !arm) continue;
    for (let f = 0; f <= 120; f += 3) {
      const t = f / 120,
        fade = Math.sin(Math.PI * t) ** 2;
      const v = transform(o),
        q = new T.Quaternion();
      let pivot = neck;
      if (face) {
        q.setFromEuler(
          new T.Euler(
            0.09 * Math.sin(4 * Math.PI * t) * fade,
            0.38 * fade,
            0.105 * fade,
          ),
        );
        if (o.name.startsWith("Optik") && (f === 24 || f === 81)) v[7] = 0.08;
      } else {
        pivot = shoulder;
        const a = Math.min(
          1,
          Math.max(0, (f - 9) / 24),
          Math.max(0, (108 - f) / 24),
        );
        q.setFromEuler(
          new T.Euler(
            -0.15 * a,
            0,
            (1.82 + 0.28 * Math.sin(((f - 30) * Math.PI) / 10)) * W.ease(a),
          ),
        );
      }
      o.position.clone().sub(pivot).applyQuaternion(q).add(pivot).toArray(v, 0);
      const e = new T.Euler().setFromQuaternion(q.multiply(o.quaternion));
      v.splice(3, 3, e.x, e.y, e.z);
      putKey(o, f, v);
    }
  }
}

function home() {
  camera.position.set(5.5, 4.8, 10);
  orbit.target.set(0, 2.15, 0);
  orbit.update();
  dirty = true;
}
function resize() {
  let w = canvas.clientWidth,
    h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  gizmo.setSize(h < 440 ? 1.1 : 0.8);
  dirty = true;
}
new ResizeObserver(resize).observe($("viewport"));
orbit.addEventListener("change", () => (dirty = true));
gizmo.addEventListener("change", () => (dirty = true));
function transform(o) {
  return [
    ...o.position.toArray(),
    ...o.rotation.toArray().slice(0, 3),
    ...o.scale.toArray(),
  ];
}
function setT(o, a) {
  o.position.fromArray(a);
  o.rotation.set(a[3], a[4], a[5]);
  o.scale.fromArray(a, 6);
}
function snap() {
  return {
    version: 1,
    fps,
    endFrame,
    linear,
    project,
    frame,
    index: nodes().indexOf(selected),
    power: sun.intensity,
    objects: nodes().map((m) => ({
      name: m.name,
      block: !!m.userData.block,
      t: transform(m),
      data: m.geometry.attributes.position.array,
      norm: m.userData.smooth ? m.geometry.attributes.normal.array : null,
      color: m.material.color.getHex(),
      rough: m.material.roughness,
      texture: m.userData.texture,
      visible: m.visible,
      keys: cloneKeys(m.userData.keys),
    })),
  };
}
function encode() {
  return JSON.stringify(snap(), (k, v) =>
    v instanceof Float32Array ? Array.from(v) : v,
  );
}
function dispose(m) {
  world.remove(m);
  m.material.map?.dispose();
  m.geometry.dispose();
  m.material.dispose();
}
function restore(p) {
  gizmo.detach();
  [...nodes()].forEach(dispose);
  project = p.project;
  fps = p.fps ?? 24;
  endFrame = p.endFrame ?? 120;
  linear = !!p.linear;
  ticks();
  frame = p.frame;
  sun.intensity = p.power;
  for (let a of p.objects) {
    let g = geometry(new Float32Array(a.data));
    if (a.norm)
      g.setAttribute(
        "normal",
        new T.BufferAttribute(new Float32Array(a.norm), 3),
      );
    let m = add(a.name, g, a.color);
    m.userData = { keys: a.keys, smooth: !!a.norm, block: !!a.block };
    if (a.texture) setTexture(m, a.texture);
    m.visible = a.visible;
    m.material.roughness = a.rough;
    setT(m, a.t);
  }
  select(nodes()[p.index]);
  timeline();
}
function before() {
  stop();
  history.push(snap());
  if (history.length > 36) history.shift();
  future = [];
  buttons();
}
function buttons() {
  $("undo").disabled = !history.length;
  $("redo").disabled = !future.length;
  $("project").textContent = project;
}
function undo(from, to) {
  if (!from.length) return;
  stop();
  to.push(snap());
  restore(from.pop());
  buttons();
}
$("undo").onclick = () => undo(history, future);
$("redo").onclick = () => undo(future, history);
function clearHit() {
  hit = null;
  if (overlay) {
    overlay.removeFromParent();
    overlay.geometry.dispose();
    overlay.material.dispose();
    overlay = null;
  }
  dirty = true;
}
function select(o) {
  clearHit();
  if (outline) {
    outline.removeFromParent();
    outline.geometry.dispose();
    outline.material.dispose();
    outline = null;
  }
  if (o?.visible) {
    outline = new T.BoxHelper(o, prefs.accent);
    outline.material.transparent = true;
    outline.material.opacity = 0.42;
    outline.material.depthTest = false;
    scene.add(outline);
  }
  gizmo.detach();
  selected = o;
  if (
    o?.visible &&
    !editMode &&
    ["translate", "rotate", "scale"].includes(mode)
  ) {
    gizmo.setMode(mode);
    gizmo.attach(o);
  }
  renderList();
  detail();
  timeline();
  buttons();
  dirty = true;
}
function renderList() {
  $("list").replaceChildren();
  for (let o of nodes()) {
    let row = document.createElement("div");
    row.className = "line";
    row.innerHTML =
      "<button>" +
      icon("box") +
      '<span></span></button><button title="Visibilitas">' +
      icon(o.visible ? "eye" : "eye-off") +
      "</button>";
    row.querySelector("span").textContent = o.name;
    row.firstChild.onclick = () => {
      select(o);
      if (innerHeight < 570) $("inspector").scrollTop = 98;
    };
    row.lastChild.onclick = () => {
      before();
      o.visible = !o.visible;
      select(o);
    };
    if (selected === o) row.firstChild.classList.add("on");
    $("list").append(row);
  }
  $("stat").textContent =
    nodes().length +
    " objek  /  " +
    nodes()
      .reduce((s, o) => s + o.geometry.attributes.position.count / 3, 0)
      .toLocaleString("id-ID") +
    " tris";
  refresh();
}
function copy() {
  if (!selected) return;
  before();
  clearHit();
  let o = selected.clone();
  o.geometry = selected.geometry.clone();
  o.material = selected.material.clone();
  if (o.material.map) o.material.map = o.material.map.clone();
  o.position.x += 0.55;
  o.name += " salinan";
  o.userData.keys = [];
  world.add(o);
  select(o);
}
function remove() {
  if (selected) {
    before();
    gizmo.detach();
    dispose(selected);
    select(null);
  }
}
function uv(g) {
  g.computeBoundingBox();
  let min = g.boundingBox.min,
    size = g.boundingBox.getSize(new V()),
    pos = g.attributes.position,
    norm = g.attributes.normal;
  let a = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    let v = new V().fromBufferAttribute(pos, i).sub(min),
      n = new V().fromBufferAttribute(norm, i);
    let side = Math.abs(n.x) > Math.max(Math.abs(n.y), Math.abs(n.z)),
      top = !side && Math.abs(n.y) > Math.abs(n.z);
    a[i * 2] = side ? v.z / (size.z || 1) : v.x / (size.x || 1);
    a[i * 2 + 1] = top ? v.z / (size.z || 1) : v.y / (size.y || 1);
  }
  g.setAttribute("uv", new T.BufferAttribute(a, 2));
}
function setTexture(o, url) {
  o.material.map?.dispose();
  o.userData.texture = url;
  if (url) {
    uv(o.geometry);
    let tx = new T.TextureLoader().load(url, () => (dirty = true));
    tx.colorSpace = T.SRGBColorSpace;
    o.material.map = tx;
  } else o.material.map = null;
  o.material.needsUpdate = true;
  dirty = true;
}
let textureTarget;
async function textureFile(file, o) {
  const bitmap = await createImageBitmap(file);
  const r = Math.min(1, 1024 / Math.max(bitmap.width, bitmap.height));
  let c = document.createElement("canvas");
  c.width = Math.max(1, bitmap.width * r);
  c.height = Math.max(1, bitmap.height * r);
  c.getContext("2d").drawImage(bitmap, 0, 0, c.width, c.height);
  bitmap.close();
  if (!nodes().includes(o)) return;
  before();
  setTexture(o, c.toDataURL("image/webp", 0.88));
  o.material.color.set("#ffffff");
  detail();
}
function detail() {
  let o = selected,
    el = $("detail");
  el.replaceChildren();
  if (!o) {
    el.innerHTML =
      '<h3>Lingkungan</h3><label class="slider">Cahaya<input id="strength" type="range" min="0" max="6" step=".1"></label><p style="color:#b9c5d1;line-height:1.6">Pilih objek di viewport atau hierarki untuk mengubah posisi, ukuran, dan material.</p>';
    $("strength").value = sun.intensity;
    $("strength").onpointerdown = before;
    $("strength").oninput = (e) => {
      sun.intensity = +e.target.value;
      dirty = true;
    };
    return;
  }
  el.innerHTML =
    '<div class="actions"><input id="name"><button id="copy" title="Duplikat">' +
    icon("copy") +
    '</button><button id="del" title="Hapus">' +
    icon("trash-2") +
    "</button></div>";
  $("name").value = o.name;
  $("name").onchange = (e) => {
    before();
    o.name = e.target.value.trim().slice(0, 60) || "Objek";
    renderList();
  };
  $("copy").onclick = copy;
  $("del").onclick = remove;
  for (let [index, label] of ["Posisi", "Rotasi (°)", "Skala"].entries()) {
    let h = document.createElement("h3");
    h.textContent = label;
    el.append(h);
    let group = document.createElement("div");
    group.className = "fields";
    el.append(group);
    for (let j = 0; j < 3; j++) {
      let l = document.createElement("label");
      l.innerHTML =
        '<b style="color:' +
        ["#d59b96", "#a1bca5", "#9db3cf"][j] +
        '">' +
        "XYZ"[j] +
        '</b><input type="number" step="' +
        (index === 1 ? 5 : 0.1) +
        '">';
      group.append(l);
      let input = l.lastChild,
        arr = transform(o),
        k = index * 3 + j,
        unit = index === 1 ? 180 / Math.PI : 1;
      input.value = +(arr[k] * unit).toFixed(3);
      input.onchange = () => {
        let v = input.valueAsNumber / unit;
        if (!Number.isFinite(v)) return detail();
        before();
        let a = transform(o);
        a[k] = T.MathUtils.clamp(v, index === 2 ? 0.001 : -10000, 10000);
        setT(o, a);
        recordPose(o);
        detail();
        dirty = true;
      };
    }
  }
  let mat = document.createElement("div");
  el.append(mat);
  mat.innerHTML =
    '<h3>Material</h3><div class="swatches"></div><label class="slider">Kasar<input id="rough" type="range" min="0" max="1" step=".01"></label><label class="slider">Cahaya<input id="sun" type="range" min="0" max="6" step=".1"></label>';
  let img = document.createElement("button");
  img.innerHTML =
    icon("image") + (o.material.map ? "Lepas tekstur" : "Tekstur dari gambar");
  img.onclick = () => {
    if (o.material.map) {
      before();
      setTexture(o, null);
      detail();
    } else openFile("image/png,image/jpeg,image/webp", o);
  };
  mat.append(img);
  let sw = mat.firstElementChild.nextSibling;
  const paint = (c) => {
    before();
    o.material.color.set(c);
    detail();
    dirty = true;
  };
  for (let c of palette) {
    let b = document.createElement("button");
    b.style.background = c;
    b.title = c;
    if (c === "#" + o.material.color.getHexString()) b.className = "active";
    b.onclick = () => paint(c);
    sw.append(b);
  }
  let col = document.createElement("input");
  col.type = "color";
  col.value = "#" + o.material.color.getHexString();
  col.onchange = () => paint(col.value);
  sw.append(col);
  for (let [id, target, key] of [
    ["rough", o.material, "roughness"],
    ["sun", sun, "intensity"],
  ]) {
    let r = $(id);
    r.value = target[key];
    r.onpointerdown = before;
    r.oninput = () => {
      target[key] = +r.value;
      dirty = true;
    };
  }
  refresh();
}
function tools(next) {
  clearHit();
  mode = next;
  orbit.mouseButtons.LEFT = mode === "pan" ? T.MOUSE.PAN : T.MOUSE.ROTATE;
  orbit.touches.ONE = mode === "pan" ? T.TOUCH.PAN : T.TOUCH.ROTATE;
  building = next === "build";
  $("blocks").classList.toggle("on", building);
  $("brush").hidden = !building;
  $("tools").hidden = building;
  $("obj").classList.toggle("on", !editMode && !building);
  $("mesh").classList.toggle("on", editMode);
  let bar = $("tools");
  bar.replaceChildren();
  const list = editMode
    ? [
        ["vertex", "dot", "Titik"],
        ["edge", "minus", "Sisi"],
        ["face", "triangle", "Bidang"],
        ["extrude", "arrow-up-from-line", "Ekstrusi"],
      ]
    : [
        ["add", "plus", "Tambah"],
        ["pick", "mouse-pointer-2", "Pilih"],
        ["translate", "move", "Geser"],
        ["rotate", "rotate-3d", "Rotasi"],
        ["scale", "scaling", "Skala"],
        ["pan", "hand", "Pan"],
      ];
  for (let [id, ic, label] of list) {
    let b = document.createElement("button");
    b.id = id;
    b.title = label;
    b.innerHTML = icon(ic);
    if (id === mode) b.className = "on";
    b.onclick = () => (id === "add" ? addMenu() : tools(id));
    bar.append(b);
  }
  $("hint").textContent = building
    ? "Ketuk lantai atau sisi blok"
    : editMode
      ? "Ketuk mesh untuk mengedit"
      : mode === "pick"
        ? "Seret untuk orbit   ·   Cubit untuk zoom"
        : list.find((a) => a[0] === mode)?.[2];
  select(selected);
}
$("mesh").onclick = () => {
  editMode = true;
  tools("face");
};
$("obj").onclick = () => {
  editMode = false;
  tools("pick");
};
function addMenu() {
  popup(
    "Tambah objek",
    ["Kubus", "Bola", "Silinder", "Kerucut", "Torus", "Bidang"].map((s, i) => [
      s,
      ["box", "circle", "cylinder", "cone", "torus", "square"][i],
      () => {
        before();
        let o = add(
          s + " " + (nodes().length + 1),
          geometry(read(W.create(i))),
          palette[2],
          [0, i === 5 ? 0 : 1, 0],
        );
        o.position.x = nodes().length > 1 ? 2.6 : 0;
        editMode = false;
        selected = o;
        tools("translate");
        $("focus").click();
      },
    ]),
  );
}
$("add2").onclick = addMenu;
gizmo.addEventListener("dragging-changed", (e) => {
  orbit.enabled = !e.value;
  if (e.value) before();
  else {
    recordPose(selected);
    detail();
  }
});
let down = null,
  multi = false,
  fingers = new Set();
canvas.addEventListener(
  "pointerdown",
  (e) => {
    fingers.add(e.pointerId);
    multi = fingers.size > 1;
    if (!multi) down = [e.clientX, e.clientY, !!gizmo.axis];
  },
  true,
);
canvas.addEventListener("pointercancel", () => {
  fingers.clear();
  down = null;
});
canvas.addEventListener("pointerup", (e) => {
  fingers.delete(e.pointerId);
  if (
    multi ||
    !down ||
    down[2] ||
    e.button !== 0 ||
    Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5
  )
    return;
  const r = canvas.getBoundingClientRect(),
    ray = new T.Raycaster();
  ray.setFromCamera(
    new T.Vector2(
      (2 * (e.clientX - r.left)) / r.width - 1,
      1 - (2 * (e.clientY - r.top)) / r.height,
    ),
    camera,
  );
  let p = ray.intersectObjects(
    nodes().filter((x) => x.visible),
    false,
  )[0];
  if (building) return useBrush(ray, p);
  select(p?.object);
  if (!editMode || !p) return;
  let arr = selected.geometry.attributes.position.array,
    f = p.faceIndex;
  let pts = [0, 1, 2].map((i) => new V().fromArray(arr, f * 9 + 3 * i)),
    q = selected.worldToLocal(p.point.clone());
  let ds = pts.map((v, i) =>
    mode === "edge"
      ? new T.Line3(v, pts[(i + 1) % 3])
          .closestPointToPoint(q, true, new V())
          .distanceTo(q)
      : v.distanceTo(q),
  );
  let c = ds.indexOf(Math.min(...ds));
  let mat = {
    color: 0x64ffd0,
    depthTest: false,
    transparent: true,
    opacity: 0.85,
  };
  if (mode === "vertex") {
    overlay = new T.Points(
      new T.BufferGeometry().setFromPoints([pts[c]]),
      new T.PointsMaterial({ ...mat, size: 13, sizeAttenuation: false }),
    );
  } else if (mode === "edge") {
    overlay = new T.Line(
      new T.BufferGeometry().setFromPoints([pts[c], pts[(c + 1) % 3]]),
      new T.LineBasicMaterial(mat),
    );
  } else
    overlay = new T.Mesh(
      new T.BufferGeometry().setFromPoints(pts),
      new T.MeshBasicMaterial({ ...mat, side: T.DoubleSide, opacity: 0.55 }),
    );
  overlay.renderOrder = 8;
  selected.add(overlay);
  hit = { c, f };
  dirty = true;
  let list =
    mode === "extrude"
      ? [["Ekstrusi normal", "arrow-up-from-line", () => modify(0, 1)]]
      : ["X", "Y", "Z"].map((a, i) => [
          "Geser pada " + a,
          "move",
          () => modify(i, 1),
        ]);
  popup(
    { vertex: "Titik", edge: "Sisi", face: "Bidang", extrude: "Ekstrusi" }[
      mode
    ],
    list,
    '<p>Jarak lokal (gunakan nilai negatif untuk arah sebaliknya)</p><input id="delta" type="number" step=".1" value="0.25">',
  );
});
function modify(axis) {
  let d = $("delta").valueAsNumber;
  if (!Number.isFinite(d) || !d || Math.abs(d) > 1000)
    return toast("Jarak tidak valid");
  let arr = selected.geometry.attributes.position.array,
    ptr = W.reserve(arr.length / 3);
  new Float32Array(W.memory.buffer, ptr, arr.length).set(arr);
  let delta = [0, 0, 0];
  delta[axis] = d;
  let a = read(
    W.change(
      hit.f,
      ["vertex", "edge", "face", "extrude"].indexOf(mode),
      hit.c,
      ...delta,
    ),
  );
  if (!a.length) return;
  before();
  clearHit();
  selected.geometry.dispose();
  selected.geometry = geometry(a);
  selected.userData.smooth = false;
  if (selected.material.map) uv(selected.geometry);
  renderList();
  dirty = true;
}
$("grid").onclick = () => {
  $("grid").classList.toggle("on", (grid.visible = !grid.visible));
  dirty = true;
};
$("wire").onclick = () => {
  wire = !wire;
  nodes().forEach((o) => (o.material.wireframe = wire));
  $("wire").classList.toggle("on", wire);
  dirty = true;
};
$("side").onclick = () => {
  $("inspector").hidden = !$("inspector").hidden;
};
$("focus").onclick = () => {
  let box = new T.Box3().setFromObject(selected || world);
  if (box.isEmpty()) return home();
  let v = camera.position.clone().sub(orbit.target).normalize();
  box.getCenter(orbit.target);
  camera.position
    .copy(orbit.target)
    .addScaledVector(v, box.getSize(new V()).length() * 1.55);
  orbit.update();
};
$("persp").onclick = () =>
  popup("Kamera", [
    ["Perspektif", "box", home],
    ...[
      ["Depan", 0, 0, 1],
      ["Kanan", 1, 0, 0],
      ["Atas", 0, 1, 0.0001],
    ].map(([n, x, y, z]) => [
      n,
      "scan",
      () => {
        camera.position
          .copy(orbit.target)
          .addScaledVector(
            new V(x, y, z),
            camera.position.distanceTo(orbit.target),
          );
        orbit.update();
      },
    ]),
  ]);
let poseBuffer = null;
let ruler = $("ruler");
function ticks() {
  $("ticks").replaceChildren();
  $("rate").querySelector("span").textContent = fps + " fps";
  for (let step = 0; step <= 6; step++) {
    let i = Math.round((step * endFrame) / 6);
    let t = document.createElement("span");
    t.textContent = i;
    $("ticks").append(t);
  }
}
ticks();
function timeline() {
  $("frame").textContent = frame;
  $("needle").style.left = (frame * 100) / endFrame + "%";
  $("keys").replaceChildren();
  for (let k of selected?.userData.keys || []) {
    let b = document.createElement("b");
    b.style.left = (k.f * 100) / endFrame + "%";
    $("keys").append(b);
  }
  $("key").classList.toggle(
    "on",
    !!selected?.userData.keys.some((k) => k.f === frame),
  );
}
function sample(ks, f) {
  let b = ks.find((k) => k.f >= f) || ks.at(-1),
    a = ks.filter((k) => k.f <= f).at(-1) || b,
    x = (f - a.f) / (b.f - a.f || 1),
    t = linear ? x : W.ease(x);
  return a.v.map((x, i) => x + (b.v[i] - x) * t);
}
function seek(f) {
  frame = f;
  clearHit();
  for (let o of nodes()) {
    let ks = o.userData.keys;
    if (!ks.length) continue;
    setT(o, sample(ks, f));
  }
  timeline();
  dirty = true;
}
function stop() {
  if (running) {
    running = false;
    $("play").innerHTML = icon("play");
    refresh();
    detail();
  }
}
$("key").onclick = () => {
  if (!selected) return toast("Pilih objek dahulu");
  before();
  let ks = selected.userData.keys,
    i = ks.findIndex((k) => k.f === frame);
  if (i >= 0) ks.splice(i, 1);
  else ks.push({ f: frame, v: transform(selected) });
  ks.sort((a, b) => a.f - b.f);
  timeline();
  toast(i >= 0 ? "Keyframe dihapus" : "Keyframe ditambahkan");
};
let t0;
$("play").onclick = () => {
  if (running) return stop();
  running = true;
  t0 = performance.now() - ((frame === endFrame ? 0 : frame) * 1000) / fps;
  $("play").innerHTML = icon("pause");
  refresh();
};
$("start").onclick = () => {
  stop();
  seek(0);
  detail();
};
function scrub(e) {
  stop();
  let r = ruler.getBoundingClientRect();
  seek(
    T.MathUtils.clamp(
      Math.round(((e.clientX - r.left) / r.width) * endFrame),
      0,
      endFrame,
    ),
  );
  detail();
}
ruler.onpointerdown = (e) => {
  ruler.setPointerCapture(e.pointerId);
  scrub(e);
};
ruler.onpointermove = (e) => {
  if (ruler.hasPointerCapture(e.pointerId)) scrub(e);
};
function loop(now) {
  navigate(now);
  if (running) {
    let f = Math.floor((Math.max(0, now - t0) * fps) / 1000) % (endFrame + 1);
    if (f !== frame) seek(f);
  }
  if (dirty) {
    outline?.update();
    renderer.render(scene, camera);
    dirty = false;
  }
  requestAnimationFrame(loop);
}
function download(name, content, mime) {
  let file = name.replace(/[^A-Za-z0-9_. -]/g, "_"),
    blob = new Blob([content], { type: mime });
  if (window.Sela) {
    if (blob.size > 24000000) return toast("Batas ekspor Android 24 MB");
    let r = new FileReader();
    r.onload = () => Sela.save(file, r.result.split(",")[1]);
    r.readAsDataURL(blob);
    return;
  }
  let a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = file;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
$("save").onclick = () => {
  let data = encode();
  try {
    localStorage.setItem(projectKey(), data);
  } catch {
    toast("Cadangan lokal penuh. Simpan file ke perangkat.");
  }
  download(project + ".sela", data, "application/json");
};
function validate(p) {
  const arr = (a, l) =>
    Array.isArray(a) &&
    a.length === l &&
    a.every((n) => Number.isFinite(n) && Math.abs(n) < 1e7);
  if (
    p?.version !== 1 ||
    !Array.isArray(p.objects) ||
    typeof p.project !== "string" ||
    !Number.isFinite(p.power) ||
    ![12, 24, 30, 60].includes(p.fps ?? 24) ||
    !Number.isInteger(p.endFrame ?? 120) ||
    (p.endFrame ?? 120) < 1 ||
    (p.endFrame ?? 120) > 1200 ||
    !Number.isInteger(p.frame) ||
    p.frame < 0 ||
    p.frame > (p.endFrame ?? 120) ||
    p.objects.length > 1000
  )
    throw Error();
  for (let o of p.objects)
    if (
      !o ||
      typeof o.name !== "string" ||
      !arr(o.t, 9) ||
      !o.data?.length ||
      o.data.length % 9 ||
      !arr(o.data, o.data.length) ||
      (o.norm && !arr(o.norm, o.data.length)) ||
      !Number.isFinite(o.color) ||
      !Number.isFinite(o.rough) ||
      (o.texture &&
        (typeof o.texture !== "string" ||
          !/^data:image\/(png|jpeg|webp);base64,/.test(o.texture))) ||
      !Array.isArray(o.keys) ||
      !o.keys.every(
        (k, i) =>
          Number.isInteger(k.f) &&
          k.f >= 0 &&
          k.f <= (p.endFrame ?? 120) &&
          (!i || k.f > o.keys[i - 1].f) &&
          arr(k.v, 9),
      )
    )
      throw Error();
  return p;
}
function loadData(data) {
  let state = validate(JSON.parse(data));
  before();
  restore(state);
  home();
}
function openFile(ext, obj = null) {
  textureTarget = obj;
  let input = $("input");
  input.value = "";
  input.accept = ext;
  input.click();
}
$("input").onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    if (file.size > 24000000) return toast("Batas impor 24 MB");
    if (textureTarget) return await textureFile(file, textureTarget);
    if (/\.sela$/i.test(file.name)) return loadData(await file.text());
    let model;
    if (/\.obj$/i.test(file.name))
      model = new OBJLoader().parse(await file.text());
    else if (/\.glb$/i.test(file.name)) {
      let manager = new T.LoadingManager();
      manager.setURLModifier((u) => {
        if (!/^(blob:|data:)/.test(u)) throw Error();
        return u;
      });
      model = (
        await new GLTFLoader(manager).parseAsync(await file.arrayBuffer(), "")
      ).scene;
    } else throw Error();
    model.updateMatrixWorld(true);
    let pack = [],
      verts = 0;
    model.traverse((o) => {
      if (o.isMesh) {
        let g = o.geometry.index
          ? o.geometry.toNonIndexed()
          : o.geometry.clone();
        g.applyMatrix4(o.matrixWorld);
        if (!g.attributes.normal) g.computeVertexNormals();
        let c =
          g.boundingBox ||
          new T.Box3().setFromBufferAttribute(g.attributes.position);
        let center = c.getCenter(new V());
        g.translate(-center.x, -center.y, -center.z);
        verts += g.attributes.position.count;
        pack.push([
          o.name || "Mesh",
          g,
          o.material?.color?.getHex() ?? 0xdddddd,
          center.toArray(),
          true,
        ]);
      }
    });
    if (!pack.length || verts > 600000 || pack.length > 400) throw Error();
    before();
    for (let args of pack) selected = add(...args);
    select(selected);
    $("focus").click();
    toast("Geometri diimpor");
  } catch (err) {
    toast("Format tidak sesuai atau model terlalu besar");
  }
};
$("file").onclick = () =>
  popup("Proyek", [
    [
      "Contoh · Kibo menyapa",
      "clapperboard",
      () => {
        before();
        restore({ project: "Kibo", frame: 0, power: 2.25, objects: [] });
        editMode = false;
        selected = robot();
        greet();
        home();
        tools("pick");
        outline.visible = false;
        $("play").click();
      },
    ],
    [
      "Buat proyek kosong",
      "file-plus",
      () => {
        before();
        restore({ project: "Tanpa judul", frame: 0, power: 2.25, objects: [] });
        home();
      },
    ],
    [
      "Ganti nama",
      "pen-line",
      () => {
        popup(
          "Nama proyek",
          [
            [
              "Terapkan",
              "save",
              () => {
                before();
                project = $("rename").value.trim().slice(0, 50) || "Proyek";
                buttons();
              },
            ],
          ],
          '<input id="rename" maxlength="50">',
        );
        $("rename").value = project;
      },
    ],
    ["Buka .sela", "folder-open", () => openFile(".sela")],
    [
      "Buka simpanan lokal",
      "refresh-cw",
      () => {
        try {
          loadData(localStorage.getItem(projectKey()));
        } catch {
          toast("Belum ada simpanan lokal");
        }
      },
    ],
    ["Impor OBJ / GLB", "download", () => openFile(".obj,.glb")],
    [
      "Contoh Kibo",
      "boxes",
      () => {
        before();
        restore({ project: "Kibo", frame: 0, power: 2.25, objects: [] });
        select(robot());
        home();
      },
    ],
  ]);
async function saveGLB() {
  let root = exportScene(),
    tracks = [];
  nodes()
    .filter((m) => m.visible)
    .forEach((o, i) => {
      let keys = o.userData.keys;
      if (keys.length < 2) return;
      let name = root.children[i].uuid,
        times = [],
        positions = [],
        scales = [],
        rotations = [];
      for (let f = 0; f <= endFrame; f++) {
        let values = sample(keys, f);
        times.push(f / fps);
        positions.push(...values.slice(0, 3));
        scales.push(...values.slice(6, 9));
        rotations.push(
          ...new T.Quaternion()
            .setFromEuler(new T.Euler(...values.slice(3, 6)))
            .toArray(),
        );
      }
      tracks.push(
        new T.VectorKeyframeTrack(name + ".position", times, positions),
        new T.QuaternionKeyframeTrack(name + ".quaternion", times, rotations),
        new T.VectorKeyframeTrack(name + ".scale", times, scales),
      );
    });
  let animations = tracks.length
    ? [new T.AnimationClip("Sela", -1, tracks)]
    : [];
  let file = await new GLTFExporter().parseAsync(root, {
    binary: true,
    animations,
  });
  download(project + ".glb", file, "model/gltf-binary");
}
function exportScene() {
  let g = new T.Group();
  for (let o of nodes())
    if (o.visible) {
      let m = new T.Mesh(o.geometry, o.material.clone());
      m.name = o.name.replace(/[\r\n]/g, " ");
      m.material.wireframe = false;
      setT(m, transform(o));
      g.add(m);
    }
  g.updateMatrixWorld(true);
  return g;
}
$("export").onclick = () =>
  popup(
    "Ekspor",
    [
      ["Video animasi (.webm)", "video", film],
      [
        "Model OBJ",
        "box",
        () =>
          download(
            project + ".obj",
            new OBJExporter().parse(exportScene()),
            "text/plain",
          ),
      ],
      [
        "Model glTF biner (.glb)",
        "boxes",
        async () => {
          try {
            await saveGLB();
          } catch {
            toast("Ekspor gagal");
          }
        },
      ],
      [
        "Gambar PNG",
        "image",
        () => {
          const wasOutline = outline?.visible;
          helper.visible = false;
          if (outline) outline.visible = false;
          grid.visible = false;
          clearHit();
          renderer.render(scene, camera);
          canvas.toBlob((b) => download(project + ".png", b, "image/png"));
          helper.visible = true;
          if (outline) outline.visible = wasOutline;
          grid.visible = $("grid").classList.contains("on");
          dirty = true;
        },
      ],
    ],
    "<p>GLB menyertakan animasi objek dengan dua keyframe atau lebih. OBJ dan PNG menggunakan frame sekarang.</p>",
  );
$("help").onclick = () =>
  popup(
    "Kontrol Sela 3D",
    [],
    "<p>Ketuk objek, lalu pilih Geser, Rotasi atau Skala. Tarik sumbu berwarna untuk mengubahnya. Geser latar untuk orbit, gunakan dua jari untuk pan dan zoom.</p><p>Blok · Ketuk lantai, lalu ketuk sisi blok untuk menyusun. Pilih kuas atau penghapus untuk mengubah blok.</p><p>Joystick · Ketuk Kamera untuk menggerakkan objek. Gunakan WASD dan Q/E untuk naik atau turun. Auto menulis pose setelah perubahan.</p><p>Mesh · Pilih titik, sisi atau bidang segitiga. Ketuk model lalu masukkan jarak lokal. Ekstrusi menambah dinding baru.</p><p>Animasi · Tekan berlian di awal, geser waktu, ubah objek, lalu tekan berlian lagi. Tekan putar untuk melihat hasil.</p><p>Keyboard · G geser, R rotasi, T skala, F fokus, I keyframe, Ctrl+Z undo, Ctrl+S simpan.</p>",
  );
window.onkeydown = (e) => {
  if (["INPUT", "SELECT"].includes(e.target.tagName) || dialog.open) return;
  if (!e.ctrlKey && !e.metaKey && /^(Key[WASDQE])$/.test(e.code)) {
    e.preventDefault();
    if (!e.repeat) keysDown.add(e.code);
    return;
  }
  let k = e.key.toLowerCase();
  let id =
    e.ctrlKey || e.metaKey
      ? { s: "save", z: e.shiftKey ? "redo" : "undo", y: "redo", d: "copy" }[k]
      : {
          g: "translate",
          r: "rotate",
          t: "scale",
          f: "focus",
          i: "key",
          delete: "del",
          " ": "play",
        }[k];
  if (id) {
    e.preventDefault();
    $(id)?.click();
  }
};
import { decodeRecipe, shapes } from "./recipe.mjs";
import { preferences, setup, projectKey } from "./settings.js";
let prefs = preferences();
function applyPrefs(next) {
  prefs = next;
  renderer.setPixelRatio(Math.min(devicePixelRatio, prefs.quality));
  renderer.shadowMap.enabled = prefs.shadows;
  ground.visible = prefs.shadows;
  nodes().forEach((o) => (o.material.needsUpdate = true));
  orbit.rotateSpeed = prefs.speed;
  grid.visible = prefs.grid;
  $("grid").classList.toggle("on", grid.visible);
  if (outline) outline.material.color.set(prefs.accent);
  resize();
}
function openRecipe(link) {
  const recipe = decodeRecipe(link);
  before();
  editMode = false;
  restore({ project: recipe.name, frame: 0, power: 2.25, objects: [] });
  for (const [i, obj] of recipe.objects.entries()) {
    const m = add(
      obj.name,
      geometry(read(W.create(shapes.indexOf(obj.shape)))),
      obj.color,
      obj.position,
    );
    m.scale.fromArray(obj.scale);
    m.rotation.set(...obj.rotation.map(T.MathUtils.degToRad));
    const track = recipe.motion?.find((t) => t.object === i);
    if (track) {
      m.userData.keys = track.keys.map((k) => ({
        f: k.frame,
        v: [
          ...(k.position || obj.position),
          ...(k.rotation || obj.rotation).map(T.MathUtils.degToRad),
          ...(k.scale || obj.scale),
        ],
      }));
      setT(m, sample(m.userData.keys, 0));
    }
  }
  home();
  tools("pick");
  $("focus").click();
  select(nodes()[recipe.motion?.[0].object ?? 0]);
  toast("Adegan MCP dibuka");
}
// Blok, kontrol gerak, dan tombol pintas
let brush = "place",
  size = 1;
$("blocks").onclick = () => {
  editMode = false;
  tools("build");
};
for (const id of ["place", "paint", "erase"])
  $(id).onclick = () => {
    $(brush).classList.remove("on");
    brush = id;
    $(id).classList.add("on");
    $("hint").textContent = {
      place: "Ketuk lantai atau sisi blok",
      paint: "Ketuk blok untuk mewarnai",
      erase: "Ketuk blok untuk menghapus",
    }[id];
  };
$("blockSize").onclick = () => {
  size = size === 2 ? 0.5 : size * 2;
  $("blockSize").textContent = size + "×";
};
function useBrush(ray, p) {
  if (brush !== "place") {
    if (!p?.object.userData.block)
      return toast("Ketuk blok yang dibuat di mode Blok");
    before();
    if (brush === "paint") {
      p.object.material.color.set($("pigment").value);
      select(p.object);
    } else {
      dispose(p.object);
      select(null);
    }
    return;
  }
  let point = new V(),
    axis = -1,
    plane = 0;
  if (p) {
    const n = p.face.normal
      .clone()
      .applyNormalMatrix(new T.Matrix3().getNormalMatrix(p.object.matrixWorld));
    if (n.dot(ray.ray.direction) > 0) n.negate();
    point.copy(p.point).addScaledVector(n, size * 0.501);
    if (p.object.userData.block) {
      axis = n.toArray().findIndex((x) => Math.abs(x) > 0.9999);
      if (axis >= 0)
        plane = p.point.getComponent(axis) + (n.getComponent(axis) * size) / 2;
    }
  } else if (!ray.ray.intersectPlane(new T.Plane(new V(0, 1, 0), 0), point))
    return toast("Arahkan kamera ke lantai");
  const snap = (v) => size * (Math.floor(v / size) + 0.5);
  point.set(snap(point.x), Math.max(size * 0.5, snap(point.y)), snap(point.z));
  if (axis >= 0) point.setComponent(axis, plane);
  if (point.y < size / 2 - 0.001)
    return toast("Blok tidak bisa di bawah lantai");
  if (Math.max(Math.abs(point.x), Math.abs(point.z)) > 60)
    return toast("Pilih lokasi lebih dekat");
  const box = new T.Box3().setFromCenterAndSize(
    point,
    new V().setScalar(size - 0.002),
  );
  if (
    nodes().some(
      (o) =>
        o.userData.block &&
        o.visible &&
        box.intersectsBox(new T.Box3().setFromObject(o)),
    )
  )
    return toast("Ruang ini sudah terisi");
  if (nodes().length >= 1000) return toast("Maksimal 1.000 objek");
  before();
  const mesh = add(
    "Blok " + (nodes().length + 1),
    geometry(read(W.create(0))),
    $("pigment").value,
    point.toArray(),
  );
  mesh.scale.setScalar(size * 0.5);
  mesh.userData.block = true;
  select(mesh);
}
const keysDown = new Set(),
  stick = $("stick");
let moveObject = false,
  lastTick = 0,
  activeObject = null,
  dx = 0,
  dz = 0,
  lift = 0;
function finishMove() {
  if (activeObject && activeObject.parent === world) {
    recordPose(activeObject);
    if (activeObject === selected) detail();
  }
  activeObject = null;
}
function releasePad() {
  dx = dz = lift = 0;
  keysDown.clear();
  stick.firstElementChild.style.transform = "";
  finishMove();
}
window.addEventListener("keyup", (e) => keysDown.delete(e.code));
window.addEventListener("blur", releasePad);
$("padToggle").onclick = () => {
  releasePad();
  $("pad").hidden = !$("pad").hidden;
  $("padToggle").classList.toggle("on", !$("pad").hidden);
};
$("target").onclick = () => {
  releasePad();
  moveObject = !moveObject;
  $("target").classList.toggle("on", moveObject);
  $("target").textContent = moveObject ? "Objek" : "Kamera";
  if (moveObject && !selected) toast("Pilih objek untuk digerakkan");
};
function bindPad(el, update, reset) {
  let pointer = null;
  el.onpointerdown = (e) => {
    if (pointer !== null || e.button !== 0) return;
    e.preventDefault();
    pointer = e.pointerId;
    el.setPointerCapture(pointer);
    update(e);
  };
  el.onpointermove = (e) => {
    if (e.pointerId === pointer) update(e);
  };
  el.onlostpointercapture =
    el.onpointercancel =
    el.onpointerup =
      (e) => {
        if (pointer !== e.pointerId) return;
        pointer = null;
        reset();
        if (!dx && !dz && !lift) finishMove();
      };
}
bindPad(
  stick,
  (e) => {
    const r = stick.getBoundingClientRect(),
      x = e.clientX - r.left - r.width * 0.5,
      z = e.clientY - r.top - r.height * 0.5,
      limit = r.width * 0.34,
      max = Math.max(limit, Math.hypot(x, z));
    dx = x / max;
    dz = z / max;
    stick.firstElementChild.style.transform =
      "translate(" + dx * limit + "px," + dz * limit + "px)";
  },
  () => {
    dx = dz = 0;
    stick.firstElementChild.style.transform = "";
  },
);
for (const [id, d] of [
  ["rise", 1],
  ["fall", -1],
])
  bindPad(
    $(id),
    () => (lift = d),
    () => (lift = 0),
  );
function navigate(now) {
  const dt = Math.min(0.05, (now - lastTick) / 1000);
  lastTick = now;
  if (dialog.open) {
    releasePad();
    return;
  }
  const down = (k) => Number(keysDown.has("Key" + k));
  const x = dx + down("D") - down("A"),
    z = dz + down("S") - down("W"),
    y = lift + down("E") - down("Q");
  if (Math.hypot(x, y, z) < 0.06) {
    finishMove();
    return;
  }
  const forward = camera.getWorldDirection(new V());
  forward.y = 0;
  forward.normalize();
  const shift = new V()
    .crossVectors(forward, camera.up)
    .multiplyScalar(x)
    .addScaledVector(forward, -z);
  shift.y = y;
  shift
    .clampLength(0, 1)
    .multiplyScalar(
      dt *
        (moveObject
          ? 2.6
          : Math.min(
              16,
              Math.max(2, camera.position.distanceTo(orbit.target) * 0.52),
            )),
    );
  if (moveObject) {
    if (!selected?.visible) return;
    if (activeObject !== selected) {
      finishMove();
      before();
      activeObject = selected;
    }
    selected.position.add(shift);
  } else {
    camera.position.add(shift);
    orbit.target.add(shift);
    orbit.update();
  }
  dirty = true;
}

// Pose, durasi, dan rekaman
function putKey(o, f, v) {
  const ks = o.userData.keys,
    old = ks.find((k) => k.f === f);
  if (old) old.v = v;
  else {
    ks.push({ f, v });
    ks.sort((a, b) => a.f - b.f);
  }
}
function recordPose(o) {
  if (autoKey && o) {
    putKey(o, frame, transform(o));
    timeline();
  }
}
$("auto").onclick = () => {
  autoKey = !autoKey;
  $("auto").classList.toggle("on", autoKey);
  toast(autoKey ? "Auto aktif · Ubah pose untuk merekam" : "Auto nonaktif");
};
function jump(dir) {
  const ks = selected?.userData.keys || [];
  const next =
    dir > 0
      ? ks.find((k) => k.f > frame)
      : ks.filter((k) => k.f < frame).at(-1);
  stop();
  seek(next?.f ?? (dir > 0 ? endFrame : 0));
  detail();
}
$("nextKey").onclick = () => jump(1);
$("prevKey").onclick = () => jump(-1);
$("motion").onclick = $("rate").onclick = () => {
  stop();
  const s = selected;
  popup(
    "Studio animasi",
    [],
    `<div class="studio">
 <h3>Gerak instan</h3><div id="picked"></div>
 <div class="presets"><button id="spin">↻ Putar</button><button id="hop">↟ Lompat</button><button id="float">↕ Apung</button><button id="sway">↔ Ayun</button></div>
 <small>Gerakan mengisi satu putaran timeline. Urungkan untuk mengembalikan pose sebelumnya.</small>
 <div class="presets poseTools"><button id="copyPose">Salin pose</button><button id="pastePose">Tempel pose</button></div>
 <h3>Timeline</h3>
 <div class="timing"><label>Frame akhir<input id="duration" type="number" min="1" max="1200" step="1" value="${endFrame}"></label>
 <label>FPS<select id="fps">${[12, 24, 30, 60].map((f) => "<option " + (f === fps ? "selected" : "") + ">" + f + "</option>").join("")}</select></label>
 <label>Transisi<select id="easing"><option value="ease">Halus</option><option value="linear">Linear</option></select></label></div>
 <p id="durationHint"></p><button class="cta" id="applyTiming">Terapkan timeline</button></div>`,
  );
  $("picked").textContent = s
    ? s.name + " · " + s.userData.keys.length + " keyframe"
    : "Pilih satu objek untuk menambah gerakan";
  $("copyPose").disabled = !s;
  $("pastePose").disabled = !s || !poseBuffer;
  $("copyPose").onclick = () => {
    poseBuffer = transform(s);
    dialog.close();
    toast("Pose disalin · Pilih frame tujuan");
  };
  $("pastePose").onclick = () => {
    before();
    setT(s, poseBuffer);
    putKey(s, frame, [...poseBuffer]);
    dialog.close();
    timeline();
    detail();
    dirty = true;
    toast("Pose ditempel sebagai keyframe");
  };
  $("easing").value = linear ? "linear" : "ease";
  const duration = () =>
    ($("durationHint").textContent =
      "Durasi " +
      (Number($("duration").value) / Number($("fps").value)).toFixed(2) +
      " detik");
  $("duration").oninput = $("fps").onchange = duration;
  duration();
  $("applyTiming").onclick = () => {
    const end = $("duration").valueAsNumber;
    if (!Number.isInteger(end) || end < 1 || end > 1200)
      return ($("durationHint").textContent = "Pilih 1 sampai 1.200 frame.");
    if (nodes().some((o) => o.userData.keys.some((k) => k.f > end)))
      return ($("durationHint").textContent =
        "Ada keyframe setelah frame akhir. Pindahkan atau hapus dahulu.");
    before();
    fps = +$("fps").value;
    endFrame = end;
    linear = $("easing").value === "linear";
    ticks();
    seek(Math.min(frame, endFrame));
    detail();
    dialog.close();
  };
  for (const name of ["hop", "float", "spin", "sway"]) {
    const btn = $(name);
    btn.disabled = !s || endFrame < 4;
    btn.onclick = () => {
      before();
      dialog.close();
      const origin = transform(s);
      s.userData.keys = [];
      const length = name === "spin" ? Math.min(60, endFrame) : 4;
      for (let i = 0; i <= length; i++) {
        let t = i / length,
          v = origin.slice();
        if (name === "spin") v[4] += t * Math.PI * 2;
        if (name === "hop") {
          v[1] += [0, 1.5, 2, 1.5, 0][i];
        }
        if (name === "float") v[1] += [0, 0.45, 0.9, 0.45, 0][i];
        if (name === "sway") v[5] += [0, -0.66, 0, 0.66, 0][i];
        putKey(s, Math.round(t * endFrame), v);
      }
      seek(0);
      detail();
      $("play").click();
    };
  }
};
async function film() {
  if (
    !window.MediaRecorder ||
    !canvas.captureStream ||
    !MediaRecorder.isTypeSupported("video/webm")
  )
    return toast("WebM tidak tersedia di perangkat ini. Pilih GLB.");
  stop();
  releasePad();
  const at = frame,
    oldOutline = outline?.visible,
    bg = scene.background;
  let stream,
    rec,
    aborted = false;
  const chunks = [];
  popup(
    "Rekam animasi",
    [],
    '<p>Jaga jendela ini tetap terbuka selama perekaman.</p><progress id="progress" max="1" value="0"></progress><button id="cancelFilm">Batalkan</button>',
  );
  const cancel = () => {
    aborted = true;
    if (rec?.state === "recording") rec.stop();
  };
  $("cancelFilm").onclick = () => dialog.close();
  // A popup opened from the export menu can receive the previous close event.
  await new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve)),
  );
  if (!dialog.open) return;
  dialog.addEventListener("close", cancel, { once: true });
  try {
    if (aborted) return;
    helper.visible = grid.visible = false;
    if (outline) outline.visible = false;
    clearHit();
    scene.background = new T.Color(prefs.floor);
    stream = canvas.captureStream(fps);
    rec = new MediaRecorder(stream, {
      mimeType: "video/webm",
      videoBitsPerSecond: 4500000,
    });
    rec.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    const finished = new Promise((res, rej) => {
      rec.onstop = res;
      rec.onerror = rej;
    });
    rec.start(500);
    const start = performance.now();
    await new Promise((resolve) => {
      function draw(now) {
        const t = Math.min(1, ((now - start) * fps) / (1000 * endFrame));
        if (
          aborted ||
          !dialog.open ||
          rec.state !== "recording" ||
          chunks.reduce((n, c) => n + c.size, 0) >
            (window.Sela ? 23000000 : 160000000)
        ) {
          aborted = true;
          resolve();
          return;
        }
        seek(Math.round(t * endFrame));
        renderer.render(scene, camera);
        $("progress").value = t;
        if (t >= 1) resolve();
        else requestAnimationFrame(draw);
      }
      draw(start);
    });
    if (rec.state === "recording") rec.stop();
    await finished;
    if (!aborted && chunks.length)
      download(
        project + ".webm",
        new Blob(chunks, { type: "video/webm" }),
        "video/webm",
      );
    else toast("Rekaman dihentikan");
  } catch {
    toast("Perekaman gagal. Coba ekspor GLB.");
  } finally {
    dialog.removeEventListener("close", cancel);
    stream?.getTracks().forEach((t) => t.stop());
    if (dialog.open) dialog.close();
    scene.background = bg;
    helper.visible = true;
    grid.visible = prefs.grid;
    if (outline) outline.visible = oldOutline;
    seek(at);
    detail();
  }
}

setup({ applyPrefs, openRecipe, refresh, toast });
if (innerWidth <= 820) $("inspector").hidden = true;
home();
resize();
selected = robot();
greet();
tools("pick");
outline.visible = false;
loop(0);

if (location.hash.startsWith("#scene=")) {
  try {
    openRecipe(location.hash);
  } catch {
    toast("Tautan adegan tidak valid");
  }
}
