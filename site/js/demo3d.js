// Kelikamera 3D (Three.js): Batched OSM 3D tile + spatially localized road weather + rain/snow + live LAM 3D traffic.
import * as THREE from "../vendor/three/three.module.min.js";

const CLS_COLOR = {
  kuiva: "#34c77b",
  kostea: "#8fc7ff",
  "märkä": "#2f7bf6",
  luminen: "#f2f4f8",
  ohut: "#a9b6c8",
  "jää/kuura": "#ff4766",
  none: "#7f7f7f",
};
const I18N = {
  fi: {
    locale: "fi-FI",
    airFmi: "Ilma (FMI · Espoo)", snowDepth: "Lumensyvyys", roadSurface: "Tienpinta (lähimmät)",
    overview: "Yleiskuva", signs: "Opasteet", maint: "Suolaus ja auraus (3 h)", works: "Tietyöt ja häiriöt", radar: "Sadetutka",
    areaCams: "Kamerat alueella", forecast: "Ennuste", fogLbl: "Sumu / näkyvyys", windLbl: "Sivutuuli (puuska)",
    plow: "Auraus", salt: "Suolaus", sand: "Hiekoitus", simTitle: "Simulaatio & esikatselu",
    manual: "Manuaali", surfaceLbl: "Tienpinta", wDry: "Kuiva", wWet: "Märkä", wSnow: "Lumi",
    wIce: "Jää", wMixed: "Sekakeli", precipLbl: "Sade", pNone: "Ei", pRain: "Vesi", pSnow: "Lumi",
    seasonLbl: "Vuodenaika", sSpring: "Kevät", sSummer: "Kesä", sAutumn: "Syksy", sWinter: "Talvi",
    lightLbl: "Valaistus", tDawn: "Aamu", tDay: "Päivä", tDusk: "Ilta", tNight: "Yö",
    speedLbl: "Nopeus", cars: "Autot", lights: "Katuvalot",
    now: "Nyt", slip: (n) => `${n} liukasta · FI`, vis: "Näkyvyys", sun: "Aurinko", rain: "Sade",
    measured: "Mitattu", station: "asema", camShot: "Kamerakuva · Fintraffic", friction: "Kitka μ",
    slippery: "Liukas · jää ~0,1", grippy: "Pitävä · kuiva 0,82", roadT: "Tien lämpötila",
    airT: "Ilman lämpötila", water: "Vesi", snow: "Lumi", ice: "Jää", traffic: "Liikenne",
    trOk: "Sujuvaa", trSlow: "Hidastunut", trJam: "Ruuhka", vehH: (n) => `${n} ajon./h`,
    last24h: "Viimeiset 24 h", roadwork: "Tietyö", notice: "Liikennetiedote", warnings: "Liikennesäävaroitukset",
    worseTitle: "Liukastumassa", noWorse: "Ei liukastuvia kameroita juuri nyt.", noWarnings: "Ei voimassa olevia liikennesäävaroituksia.",
    inForce: "Voimassa", upcoming: "Tulossa", warnSrc: "Ilmatieteen laitos (FMI)",
    navHint: "Vedä: liikuta · Oikea nappi / Shift: kallista · Rulla: zoom",
    tipSalt: "Suolattu (< 3 h)", tipPlow: "Aurattu (< 3 h)", tipSand: "Hiekoitettu (< 3 h)",
    ago: (h) => (h <= 0 ? "< 1 h sitten" : `${h} h sitten`),
    frictionDrop: (a, b) => `Kitka ${a} → ${b}`,
    camSearchLabel: "Hae kameraa tai paikkaa", camSearchPh: "Hae kameraa, tietä tai paikkaa", clearSearch: "Tyhjennä haku",
    camNone: "Ei osumia", place3d: "3D-alue", map2d: "2D ↗",
    favCamsLabel: "Suosikkikamerat", camEye: "Kelikameran silmin", shareCam: "Kopioi linkki", favAdd: "Lisää suosikkeihin", favRem: "Poista suosikeista",
    cls: { kuiva: "Kuiva", kostea: "Kostea", "märkä": "Märkä", luminen: "Luminen", ohut: "Ohut kerros", "jää/kuura": "Jää / kuura", none: "Ei mittausta" },
  },
  en: {
    locale: "en-GB",
    airFmi: "Air (FMI · Espoo)", snowDepth: "Snow depth", roadSurface: "Road surface (nearest)",
    overview: "Overview", signs: "Signs", maint: "Salting & plowing (3 h)", works: "Roadworks & notices", radar: "Rain radar",
    areaCams: "Cameras in area", forecast: "Forecast", fogLbl: "Fog / visibility", windLbl: "Crosswind (gust)",
    plow: "Plowing", salt: "Salting", sand: "Sanding", simTitle: "Simulation & preview",
    manual: "Manual", surfaceLbl: "Road surface", wDry: "Dry", wWet: "Wet", wSnow: "Snow",
    wIce: "Ice", wMixed: "Mixed", precipLbl: "Precip.", pNone: "Off", pRain: "Rain", pSnow: "Snow",
    seasonLbl: "Season", sSpring: "Spring", sSummer: "Summer", sAutumn: "Autumn", sWinter: "Winter",
    lightLbl: "Lighting", tDawn: "Dawn", tDay: "Day", tDusk: "Dusk", tNight: "Night",
    speedLbl: "Speed", cars: "Traffic", lights: "Streetlights",
    now: "Now", slip: (n) => `${n} slippery · FI`, vis: "Visibility", sun: "Sun", rain: "Precip",
    measured: "Measured", station: "station", camShot: "Camera image · Fintraffic", friction: "Friction μ",
    slippery: "Slippery · ice ~0.1", grippy: "Grippy · dry 0.82", roadT: "Road temperature",
    airT: "Air temperature", water: "Water", snow: "Snow", ice: "Ice", traffic: "Traffic",
    trOk: "Smooth", trSlow: "Slow", trJam: "Congested", vehH: (n) => `${n} veh/h`,
    last24h: "Last 24 h", roadwork: "Roadwork", notice: "Traffic notice", warnings: "Traffic weather warnings",
    worseTitle: "Getting slippery", noWorse: "No cameras getting slippery right now.", noWarnings: "No active traffic weather warnings.",
    inForce: "Active", upcoming: "Upcoming", warnSrc: "Finnish Meteorological Institute (FMI)",
    navHint: "Drag: pan · Right-drag / Shift: tilt · Scroll: zoom",
    tipSalt: "Salted (< 3 h)", tipPlow: "Plowed (< 3 h)", tipSand: "Sanded (< 3 h)",
    ago: (h) => (h <= 0 ? "< 1 h ago" : `${h} h ago`),
    frictionDrop: (a, b) => `Friction ${a} → ${b}`,
    camSearchLabel: "Search cameras or places", camSearchPh: "Search camera, road or place", clearSearch: "Clear search",
    camNone: "No matches", place3d: "3D area", map2d: "2D ↗",
    favCamsLabel: "Favorite cameras", camEye: "Camera-eye view", shareCam: "Copy link", favAdd: "Add to favorites", favRem: "Remove from favorites",
    cls: { kuiva: "Dry", kostea: "Damp", "märkä": "Wet", luminen: "Snowy", ohut: "Thin layer", "jää/kuura": "Ice / frost", none: "No data" },
  },
};
const INIT_PARAMS = new URLSearchParams(location.search);
const INIT_CAM_ID = INIT_PARAMS.get("cam");
let LANG = INIT_PARAMS.get("lang") === "en" ? "en" : INIT_PARAMS.get("lang") === "fi" ? "fi" : (localStorage.getItem("lang") === "en" ? "en" : "fi");
const T = () => I18N[LANG];

function syncUrl() {
  try {
    const u = new URL(location);
    u.searchParams.set("view", "3d");
    u.searchParams.set("lang", LANG);
    if (app.openCam) u.searchParams.set("cam", app.openCam.id);
    else u.searchParams.delete("cam");
    history.replaceState(null, "", u);
  } catch (_) {}
  const b2 = $("btn-2d");
  if (b2) {
    const q = new URLSearchParams({ view: "2d", lang: LANG });
    if (app.openCam) q.set("cam", app.openCam.id);
    b2.href = `../?${q}`;
  }
}

function applyLangUI() {
  document.documentElement.lang = LANG;
  const L = T();
  for (const el of document.querySelectorAll("[data-i18n]")) {
    const v = L[el.dataset.i18n];
    if (typeof v === "string") el.textContent = v;
  }
  for (const b of document.querySelectorAll("#lang-seg button[data-lang]")) {
    b.setAttribute("aria-pressed", String(b.dataset.lang === LANG));
  }
  const camq = $("camq");
  if (camq) camq.placeholder = L.camSearchPh;
  const camclr = $("camclr");
  if (camclr) camclr.setAttribute("aria-label", L.clearSearch);
  syncUrl();
  if (app.tile) {
    renderUpdatedTime();
    renderFavCams();
    renderTimeline();
    renderCameraCards();
    renderWorsening();
    renderWarnings(app.warnings);
    applyAtmosphere();
    if (app.openCam) openCameraCard(app.openCam, true);
  }
}

const ROAD_WIDTH = {
  motorway: 12.2, motorway_link: 6.4,
  trunk: 10.6, trunk_link: 6.0,
  primary: 9.6, primary_link: 5.8,
  secondary: 8.0, secondary_link: 5.5,
  tertiary: 6.4, tertiary_link: 5.0,
  residential: 5.0, unclassified: 5.2,
  busway: 6.0, living_street: 4.4, service: 4.0,
};

const VIEWS = {
  interchange: { tx: 180, tz: 190, dist: 500, theta: -0.45, phi: 0.92 },
  leppavaara: { tx: -60, tz: -180, dist: 450, theta: 0.65, phi: 0.96 },
  overview: { tx: 40, tz: 40, dist: 1150, theta: -0.32, phi: 0.78 },
};

// 4 localized demo zones within ~1 km of Kehä I / Leppävaara to prove per-road weather works
const MIXED_ZONES = [
  { x: 260, z: -280, cond: "jää" },      // NE (Kehä I north / Perkkaa): icy blue
  { x: -340, z: -200, cond: "luminen" }, // NW (Leppävaara / Sello): snowy white
  { x: -240, z: 320, cond: "märkä" },    // SW (Turunväylä west): dark glossy wet
  { x: 320, z: 300, cond: "kuiva" },     // SE (Turunväylä east): dry asphalt
];

const $ = (id) => document.getElementById(id);
const canvas = $("scene");

// ---- Renderer & Scene ----
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x111722);
scene.fog = new THREE.FogExp2(0x111722, 0.00048);

// 1-draw-call vertical gradient Sky Dome with shader sun & subtle drifting Nordic clouds (0 extra draw calls!)
const skyUniforms = {
  topColor: { value: new THREE.Color(0x0b1120) },
  horizonColor: { value: new THREE.Color(0x182236) },
  sunDir: { value: new THREE.Vector3(0, 1, 0) },
  sunColor: { value: new THREE.Color(0xffe6b8) },
  sunIntensity: { value: 0.0 },
  cloudColor: { value: new THREE.Color(0x3a4a66) },
  cloudCover: { value: 0.44 },
  uTime: { value: 0.0 },
};
const skyDome = new THREE.Mesh(
  new THREE.SphereGeometry(3600, 28, 16),
  new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `
      varying vec3 vPos;
      void main() {
        vPos = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      uniform vec3 sunDir;
      uniform vec3 sunColor;
      uniform float sunIntensity;
      uniform vec3 cloudColor;
      uniform float cloudCover;
      uniform float uTime;
      varying vec3 vPos;
      float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise2(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash2(i), hash2(i + vec2(1.0, 0.0)), f.x),
          mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }
      float fbm(vec2 p) {
        float v = 0.0, a = 0.52;
        for (int i = 0; i < 4; i++) { v += a * noise2(p); p *= 2.04; a *= 0.5; }
        return v;
      }
      void main() {
        float h = clamp(vPos.y * 2.2, 0.0, 1.0);
        vec3 col = mix(horizonColor, topColor, pow(h, 0.65));
        if (vPos.y > 0.025) {
          vec2 uv = vPos.xz / (vPos.y + 0.16) * 0.72 + vec2(uTime * 0.35, uTime * 0.14);
          float n = fbm(uv);
          float c = smoothstep(1.0 - cloudCover, 1.0 - cloudCover + 0.32, n);
          float fade = smoothstep(0.025, 0.22, vPos.y) * smoothstep(0.95, 0.35, vPos.y);
          col = mix(col, cloudColor, c * fade * 0.42);
        }
        if (sunIntensity > 0.01 && vPos.y > 0.0) {
          float s = max(dot(vPos, sunDir), 0.0);
          float glow = pow(s, 18.0) * 0.42 + pow(s, 480.0) * 1.1;
          col += sunColor * glow * sunIntensity * smoothstep(0.0, 0.03, vPos.y);
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  })
);
scene.add(skyDome);

const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 2.5, 6000);

const hemiLight = new THREE.HemisphereLight(0x8ca8d4, 0x2a3345, 1.05);
scene.add(hemiLight);
const dirLight = new THREE.DirectionalLight(0xd0e2ff, 0.95);
dirLight.position.set(420, 640, -320);
scene.add(dirLight);

// ---- Smooth Damped Orbit/Pan/Zoom Camera Controller ----
const camState = {
  tx: VIEWS.interchange.tx, tz: VIEWS.interchange.tz,
  dist: VIEWS.interchange.dist, theta: VIEWS.interchange.theta, phi: VIEWS.interchange.phi,
  groundY: 12,
  targetTx: VIEWS.interchange.tx, targetTz: VIEWS.interchange.tz,
  targetDist: VIEWS.interchange.dist, targetTheta: VIEWS.interchange.theta, targetPhi: VIEWS.interchange.phi,
};

const CAM_MIN_DIST = 22, CAM_MAX_DIST = 1650, CAM_MIN_PHI = 0.18, CAM_MAX_PHI = 1.44;
const compassNeedle = $("c-needle");

function updateCameraTransform(dt) {
  const k = app.reducedMotion ? 1 : (1 - Math.exp(-8.5 * dt));
  const kY = app.reducedMotion ? 1 : (1 - Math.exp(-3.4 * dt)); // gentle vertical damping prevents terrain bobbing
  camState.tx += (camState.targetTx - camState.tx) * k;
  camState.tz += (camState.targetTz - camState.tz) * k;
  camState.dist += (camState.targetDist - camState.dist) * k;
  camState.theta += (camState.targetTheta - camState.theta) * k;
  camState.phi += (camState.targetPhi - camState.phi) * k;

  const targetGroundY = getTerrainY(camState.tx, camState.tz);
  camState.groundY += (targetGroundY - camState.groundY) * kY;

  const sinP = Math.sin(camState.phi);
  const cosP = Math.cos(camState.phi);
  const cx = camState.tx + camState.dist * sinP * Math.sin(camState.theta);
  const cz = camState.tz + camState.dist * sinP * Math.cos(camState.theta);
  const minSafeY = getTerrainY(cx, cz) + 3.2;
  const cy = Math.max(minSafeY, camState.groundY + camState.dist * cosP);
  camera.position.set(cx, cy, cz);
  camera.lookAt(camState.tx, camState.groundY + Math.min(4.5, camState.dist * 0.08), camState.tz);
  skyDome.position.copy(camera.position);
  if (compassNeedle) compassNeedle.style.transform = `rotate(${(-camState.theta * 180 / Math.PI).toFixed(1)}deg)`;
}

// Multi-touch + mouse camera controller (1-finger pan, 2-finger pinch zoom + twist/tilt, right/Shift-drag orbit)
const activePointers = new Map();
let pointerMode = null;
let lastX = 0, lastY = 0, downX = 0, downY = 0;
let pinchDist0 = 0, pinchAngle0 = 0, pinchMidY0 = 0;
let hadMultiTouch = false;

canvas.addEventListener("contextmenu", (e) => e.preventDefault());
canvas.addEventListener("pointerdown", (e) => {
  canvas.style.cursor = "";
  hideHoverTip();
  canvas.setPointerCapture(e.pointerId);
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

  if (activePointers.size === 1) {
    hadMultiTouch = false;
    lastX = downX = e.clientX;
    lastY = downY = e.clientY;
    pointerMode = (e.button === 2 || e.shiftKey || e.ctrlKey) ? "orbit" : "pan";
  } else if (activePointers.size === 2) {
    hadMultiTouch = true;
    pointerMode = "pinch";
    const [a, b] = [...activePointers.values()];
    pinchDist0 = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    pinchAngle0 = Math.atan2(b.y - a.y, b.x - a.x);
    pinchMidY0 = (a.y + b.y) * 0.5;
  }
});
canvas.addEventListener("pointermove", (e) => {
  if (!activePointers.has(e.pointerId)) {
    if (e.pointerType === "mouse") updateHoverCursor(e.clientX, e.clientY);
    return;
  }
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

  if (pointerMode === "pinch" && activePointers.size >= 2) {
    const [a, b] = [...activePointers.values()];
    const dist = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const angle = Math.atan2(b.y - a.y, b.x - a.x);
    const midY = (a.y + b.y) * 0.5;

    // Pinch zoom
    const ratio = pinchDist0 / dist;
    camState.targetDist = Math.max(CAM_MIN_DIST, Math.min(CAM_MAX_DIST, camState.targetDist * ratio));
    pinchDist0 = dist;

    // Two-finger twist to rotate + vertical drag to tilt
    let dAngle = angle - pinchAngle0;
    if (dAngle > Math.PI) dAngle -= Math.PI * 2;
    if (dAngle < -Math.PI) dAngle += Math.PI * 2;
    camState.targetTheta -= dAngle * 0.9;
    pinchAngle0 = angle;

    camState.targetPhi = Math.max(CAM_MIN_PHI, Math.min(CAM_MAX_PHI, camState.targetPhi - (midY - pinchMidY0) * 0.0045));
    pinchMidY0 = midY;
    return;
  }

  if (activePointers.size !== 1 || !pointerMode) return;
  const dx = e.clientX - lastX;
  const dy = e.clientY - lastY;
  lastX = e.clientX;
  lastY = e.clientY;

  if (pointerMode === "orbit") {
    camState.targetTheta -= dx * 0.0055;
    camState.targetPhi = Math.max(CAM_MIN_PHI, Math.min(CAM_MAX_PHI, camState.targetPhi - dy * 0.0045));
  } else if (pointerMode === "pan") {
    const panScale = Math.max(0.05, camState.targetDist * 0.0014);
    const cosT = Math.cos(camState.theta);
    const sinT = Math.sin(camState.theta);
    camState.targetTx = Math.max(-2300, Math.min(2300, camState.targetTx - (dx * cosT + dy * sinT) * panScale));
    camState.targetTz = Math.max(-1900, Math.min(1900, camState.targetTz - (-dx * sinT + dy * cosT) * panScale));
  }
});
function endPointer(e) {
  const wasSingle = activePointers.size === 1 && !hadMultiTouch;
  activePointers.delete(e.pointerId);
  if (activePointers.size === 1) {
    // Re-anchor remaining finger so lifting 1 finger never jumps the camera
    const rem = [...activePointers.values()][0];
    lastX = rem.x;
    lastY = rem.y;
    pointerMode = "pan";
    return;
  }
  if (activePointers.size === 0) {
    const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
    pointerMode = null;
    if (wasSingle && moved < 8 && (e.button === 0 || e.pointerType === "touch")) {
      handlePick(e.clientX, e.clientY);
    }
  }
}
canvas.addEventListener("pointerup", endPointer);
canvas.addEventListener("pointercancel", endPointer);
canvas.addEventListener("pointerleave", () => { canvas.style.cursor = ""; hideHoverTip(); });
const zoomPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const zoomHit = new THREE.Vector3();
canvas.addEventListener("wheel", (e) => {
  e.preventDefault();
  const prevDist = camState.targetDist;
  const factor = Math.exp(e.deltaY * 0.0011);
  const nextDist = Math.max(CAM_MIN_DIST, Math.min(CAM_MAX_DIST, prevDist * factor));
  // Smooth zoom-to-cursor on the ground plane (just like MapLibre / Catjam)
  if (nextDist < prevDist) {
    pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);
    zoomPlane.constant = -camState.groundY;
    if (raycaster.ray.intersectPlane(zoomPlane, zoomHit)) {
      const pull = Math.min(0.45, (1 - nextDist / prevDist) * 0.9);
      camState.targetTx = Math.max(-2300, Math.min(2300, camState.targetTx + (zoomHit.x - camState.targetTx) * pull));
      camState.targetTz = Math.max(-1900, Math.min(1900, camState.targetTz + (zoomHit.z - camState.targetTz) * pull));
    }
  }
  camState.targetDist = nextDist;
}, { passive: false });

$("c-zin")?.addEventListener("click", () => {
  camState.targetDist = Math.max(CAM_MIN_DIST, camState.targetDist * 0.72);
});
$("c-zout")?.addEventListener("click", () => {
  camState.targetDist = Math.min(CAM_MAX_DIST, camState.targetDist * 1.38);
});
$("c-compass")?.addEventListener("click", () => {
  camState.targetTheta = 0;
  camState.targetPhi = Math.min(camState.targetPhi, 0.96);
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---- Procedural Textures ----
function createWindowTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d");
  g.fillStyle = "#161b24";
  g.fillRect(0, 0, 512, 512);

  const cols = 8, rows = 6;
  const cw = 512 / cols, rh = 512 / rows;
  let seed = 4219;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  for (let r = 0; r < rows; r++) {
    g.fillStyle = "#12161e";
    g.fillRect(0, r * rh, 512, 10);
    for (let col = 0; col < cols; col++) {
      const p = rnd();
      const wx = col * cw + 14;
      const wy = r * rh + 24;
      const ww = cw - 28;
      const wh = rh - 42;
      if (p > 0.80) {
        const tone = rnd();
        if (tone > 0.45) {
          g.fillStyle = `rgba(255, 224, 162, ${0.52 + rnd() * 0.42})`; // warm lamp
        } else if (tone > 0.18) {
          g.fillStyle = `rgba(255, 242, 214, ${0.44 + rnd() * 0.36})`; // soft neutral white
        } else {
          g.fillStyle = `rgba(186, 218, 255, ${0.34 + rnd() * 0.32})`; // cool TV / monitor glow
        }
        g.fillRect(wx, wy, ww, wh);
        // Subtle half-drawn curtains on some rooms for natural variety
        if (rnd() > 0.65) {
          g.fillStyle = "rgba(14, 18, 26, 0.42)";
          g.fillRect(wx, wy, ww * 0.38, wh);
        }
      } else {
        g.fillStyle = p > 0.68 ? "#141a24" : "#0e1218";
        g.fillRect(wx, wy, ww, wh);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoadTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = "#626d7f";
  g.fillRect(0, 0, 256, 256);

  // Subtle tire tracks
  g.fillStyle = "rgba(25, 30, 38, 0.28)";
  g.fillRect(42, 0, 22, 256);
  g.fillRect(92, 0, 22, 256);
  g.fillRect(142, 0, 22, 256);
  g.fillRect(192, 0, 22, 256);

  // Edge lines
  g.fillStyle = "rgba(240, 245, 255, 0.65)";
  g.fillRect(10, 0, 5, 256);
  g.fillRect(241, 0, 5, 256);

  // Dashed lane divider
  g.fillStyle = "rgba(245, 248, 255, 0.72)";
  g.fillRect(126, 24, 4, 96);
  g.fillRect(126, 152, 4, 80);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Crisp Kelikamera badge sprite (dark glass disc + condition-colored ring + camera icon)
const camIconCache = new Map();
function createCameraIconTexture(ringColor) {
  if (camIconCache.has(ringColor)) return camIconCache.get(ringColor);
  const c = document.createElement("canvas");
  c.width = 128; c.height = 128;
  const g = c.getContext("2d");

  // Outer soft glow
  g.beginPath();
  g.arc(64, 64, 54, 0, Math.PI * 2);
  g.fillStyle = "rgba(12, 14, 18, 0.92)";
  g.fill();

  // Condition-colored ring
  g.lineWidth = 10;
  g.strokeStyle = ringColor;
  g.stroke();

  // Crisp camera glyph inside (rounded body + lens + top bump)
  g.fillStyle = "#fafafa";
  g.beginPath();
  g.roundRect(35, 48, 58, 38, 8);
  g.fill();
  g.beginPath();
  g.roundRect(50, 40, 22, 10, 4);
  g.fill();

  // Camera lens cutout + condition-colored center dot
  g.beginPath();
  g.arc(64, 67, 12, 0, Math.PI * 2);
  g.fillStyle = "#121418";
  g.fill();
  g.beginPath();
  g.arc(64, 67, 6, 0, Math.PI * 2);
  g.fillStyle = ringColor;
  g.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  camIconCache.set(ringColor, tex);
  return tex;
}

function createRailTexture() {
  const c = document.createElement("canvas");
  c.width = 128; c.height = 128;
  const g = c.getContext("2d");
  // Dark gravel ballast bed
  g.fillStyle = "#2b2f38";
  g.fillRect(0, 0, 128, 128);
  // Concrete/wood sleepers
  g.fillStyle = "#484f5c";
  for (let y = 4; y < 128; y += 16) g.fillRect(14, y, 100, 6);
  // Twin metallic steel rails
  g.fillStyle = "#b8c4d4";
  g.fillRect(34, 0, 6, 128);
  g.fillRect(88, 0, 6, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGlowTexture() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255, 212, 138, 0.52)");
  grad.addColorStop(0.5, "rgba(255, 196, 112, 0.22)");
  grad.addColorStop(1, "rgba(255, 180, 95, 0.0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ---- Multi-Tiered Nordic Spruce & Birch Tree Geometries (Vertex-colored trunks + foliage!) ----
function mergeColoredGeos(parts) {
  let totalVerts = 0;
  let totalIdx = 0;
  for (const p of parts) {
    const g = p.geo.index ? p.geo.toNonIndexed() : p.geo;
    p._g = g;
    totalVerts += g.attributes.position.count;
  }
  const pos = new Float32Array(totalVerts * 3);
  const norm = new Float32Array(totalVerts * 3);
  const col = new Float32Array(totalVerts * 3);
  let offset = 0;
  for (const p of parts) {
    const g = p._g;
    const n = g.attributes.position.count;
    pos.set(g.attributes.position.array, offset * 3);
    norm.set(g.attributes.normal.array, offset * 3);
    const c = new THREE.Color(p.color);
    for (let i = 0; i < n; i++) {
      col[(offset + i) * 3] = c.r;
      col[(offset + i) * 3 + 1] = c.g;
      col[(offset + i) * 3 + 2] = c.b;
    }
    offset += n;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  out.setAttribute("normal", new THREE.BufferAttribute(norm, 3));
  out.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return out;
}

function createSpruceGeometry() {
  const trunk = new THREE.CylinderGeometry(0.32, 0.52, 3.6, 5);
  trunk.translate(0, 1.8, 0);
  const t1 = new THREE.ConeGeometry(3.2, 5.2, 6);
  t1.translate(0, 5.2, 0);
  const t2 = new THREE.ConeGeometry(2.45, 4.6, 6);
  t2.rotateY(0.5);
  t2.translate(0, 8.0, 0);
  const t3 = new THREE.ConeGeometry(1.55, 3.8, 6);
  t3.rotateY(1.0);
  t3.translate(0, 10.6, 0);
  return mergeColoredGeos([
    { geo: trunk, color: 0x3a2b20 },
    { geo: t1, color: 0x3b5844 },
    { geo: t2, color: 0x45664f },
    { geo: t3, color: 0x52785e },
  ]);
}

function createBirchGeometry() {
  const trunk = new THREE.CylinderGeometry(0.24, 0.38, 4.4, 5);
  trunk.translate(0, 2.2, 0);
  const c1 = new THREE.IcosahedronGeometry(2.6, 0);
  c1.scale(1.15, 0.95, 1.05);
  c1.translate(0.4, 6.2, 0.2);
  const c2 = new THREE.IcosahedronGeometry(2.0, 0);
  c2.translate(-1.1, 7.2, -0.5);
  return mergeColoredGeos([
    { geo: trunk, color: 0x9aa0a6 },
    { geo: c1, color: 0x4c6b4d },
    { geo: c2, color: 0x5a7d58 },
  ]);
}

function makeMergedGeo(positions, normals, uvs, indices, colors = null) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  if (uvs) geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  if (colors) geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  if (indices) geo.setIndex(indices);
  geo.computeBoundingSphere();
  return geo;
}

function createDayWindowTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d");
  // Light neutral plaster/concrete base (tinted per-building by vertex colors!)
  g.fillStyle = "#cfd6df";
  g.fillRect(0, 0, 512, 512);
  const cols = 8, rows = 6;
  const cw = 512 / cols, rh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      g.fillStyle = "#52657c";
      g.fillRect(col * cw + 12, r * rh + 16, cw - 24, rh - 30);
      g.fillStyle = "#6e849e";
      g.fillRect(col * cw + 14, r * rh + 18, cw - 28, (rh - 34) * 0.45);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ---- Materials ----
const winTex = createWindowTexture();
const dayWinTex = createDayWindowTexture();
const roadTex = createRoadTexture();
const railTex = createRailTexture();
const glowTex = createGlowTexture();

const mats = {
  ground: new THREE.MeshStandardMaterial({ color: 0x252d3b, roughness: 0.96, metalness: 0.0 }),
  green: new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.95, metalness: 0.0 }),
  urban: new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.94, metalness: 0.0, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 }),
  water: new THREE.MeshStandardMaterial({ color: 0x193352, roughness: 0.22, metalness: 0.35 }),
  highway: new THREE.MeshStandardMaterial({ color: 0xffffff, map: roadTex, vertexColors: true, roughness: 0.78, metalness: 0.08, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
  street: new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.88, metalness: 0.05, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }),
  wall: new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    map: winTex,
    emissive: new THREE.Color(0xffe4b5),
    emissiveMap: winTex,
    emissiveIntensity: 0.8,
    roughness: 0.88,
    side: THREE.DoubleSide,
  }),
  wallPlain: new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }),
  roof: new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }),
  spruce: new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.92 }),
  birch: new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.90 }),
  lampPole: new THREE.MeshStandardMaterial({ color: 0x353e4e, roughness: 0.7, metalness: 0.4 }),
  lampPool: new THREE.MeshBasicMaterial({
    map: glowTex,
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }),
  lampBulb: new THREE.MeshBasicMaterial({ color: 0xffe8bd }),
  carBody: new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.42, metalness: 0.35 }),
  headlight: new THREE.MeshBasicMaterial({ color: 0xffffff }),
  taillight: new THREE.MeshBasicMaterial({ color: 0xff3b5c }),
  snow: new THREE.PointsMaterial({ color: 0xeaf2ff, size: 2.3, transparent: true, opacity: 0.8, depthWrite: false }),
  rain: new THREE.LineBasicMaterial({ color: 0xa8c8f0, transparent: true, opacity: 0.48, depthWrite: false }),
  rail: new THREE.MeshStandardMaterial({ color: 0xffffff, map: railTex, roughness: 0.72, metalness: 0.35, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
  pitch: new THREE.MeshStandardMaterial({ color: 0x265438, roughness: 0.92 }),
  track: new THREE.MeshStandardMaterial({ color: 0x8f7153, roughness: 0.94, metalness: 0.0, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
  bridgeWall: new THREE.MeshStandardMaterial({ color: 0x525c6e, roughness: 0.85, side: THREE.DoubleSide }),
  bridgePier: new THREE.MeshStandardMaterial({ color: 0x3b4352, roughness: 0.9 }),
  tunnelPortal: new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.88 }),
  tunnelLine: new THREE.LineDashedMaterial({ color: 0x8fb0d8, transparent: true, opacity: 0.32, dashSize: 10, gapSize: 10, depthWrite: false }),
};

const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), mats.ground);
groundMesh.rotation.x = -Math.PI / 2;
groundMesh.position.y = -1.2;
scene.add(groundMesh);

// Fast bilinear terrain elevation sampler (returns 0 if tile has no DEM)
function getTerrainY(x, z) {
  const t = app.tile && app.tile.terrain;
  if (!t) return 0;
  const u = Math.max(0, Math.min(1, (x - t.minX) / (t.maxX - t.minX)));
  const v = Math.max(0, Math.min(1, (z - t.minZ) / (t.maxZ - t.minZ)));
  const fx = u * (t.cols - 1);
  const fz = v * (t.rows - 1);
  const x0 = Math.floor(fx), z0 = Math.floor(fz);
  const x1 = Math.min(t.cols - 1, x0 + 1);
  const z1 = Math.min(t.rows - 1, z0 + 1);
  const tx = fx - x0, tz = fz - z0;
  const h = t.h;
  const h00 = h[z0 * t.cols + x0];
  const h10 = h[z0 * t.cols + x1];
  const h01 = h[z1 * t.cols + x0];
  const h11 = h[z1 * t.cols + x1];
  return (h00 * (1 - tx) + h10 * tx) * (1 - tz) + (h01 * (1 - tx) + h11 * tx) * tz;
}

// ---- Scene State ----
const app = {
  tile: null,
  weatherMode: "live", // live | kuiva | märkä | luminen | jää | mixed
  precipMode: "auto",  // auto | none | rain | snow
  seasonMode: "auto",  // auto | spring | summer | autumn | winter
  timeMode: "auto",    // auto | dawn | day | dusk | night
  liveCondition: "kuiva",
  slot: 24,            // 0..24 (24 = Nyt)
  trafficRatio: 1.0,   // 0.06..1.0 scaled by hour of day relative to live LAM
  trafficSpeedMul: 1.0,
  playing: false,
  playTimer: null,
  fmiHistory: [],      // [{ms, t2m, snow_aws, ri_10min, vis, wawa}]
  fmiForecast: [],     // [{ms, t2m, precip1h, gust, cloud}]
  windGust: 0,
  radarOn: false,
  radarMesh: null,
  classes: ["kuiva", "kostea", "märkä", "luminen", "jää/kuura"],
  speedMult: 1,
  flowOn: true,
  lightsOn: true,
  signsOn: true,
  maintOn: false,
  worksOn: false,
  updatedAt: null,
  warnings: [],
  reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  cameras: [],
  camPoints: [], // [{x, z, cond}]
  lamStations: [],
  lamById: new Map(),
  routes: [],    // chained road routes
  vehicles: [],
  beaconMeshes: [],
  beaconCamMap: new Map(),
  workMeshes: [],
  workMsgMap: new Map(),
  signPickables: [],
  signTipMap: new Map(),
  maintPickables: [],
  maintKindMap: new Map(),
  gantryGroup: null,
  maintGroup: null,
  worksGroup: null,
  hwMesh: null,
  stMesh: null,
  greenMesh: null,
  roofMesh: null,
  roofBaseShades: [],
  carBodyMesh: null,
  carBodyMeshes: [],
  headlightMesh: null,
  taillightMesh: null,
  lampPoleMesh: null,
  lampPoolMesh: null,
  lampBulbMesh: null,
  snowPoints: null,
  rainLines: null,
};

// ---- Spatial Per-Vertex Weather Evaluator ----
function normCond(c) {
  if (!c || c === "none") return "kuiva";
  if (c === "jää/kuura") return "jää";
  if (c === "kostea") return "märkä";
  if (c === "ohut") return "luminen";
  return c;
}

function getActiveSeason() {
  if (app.seasonMode !== "auto") return app.seasonMode;
  const m = getActiveDate().getMonth(); // 0=Jan..11=Dec
  if (m >= 3 && m <= 4) return "spring";
  if (m >= 5 && m <= 7) return "summer";
  if (m >= 8 && m <= 10) return "autumn";
  return "winter";
}

function getActiveDate() {
  return new Date(Date.now() + (app.slot - 24) * 3600000);
}

// Astronomical solar position (altitude in degrees, azimuth in radians from North clockwise)
function computeSolarPosition(date, latDeg = 60.215, lonDeg = 24.816) {
  const rad = Math.PI / 180;
  const dayMs = 86400000;
  const J1970 = 2440588, J2000 = 2451545;
  const d = date.valueOf() / dayMs - 0.5 + J1970 - J2000;
  const M = (357.5291 + 0.98560028 * d) * rad;
  const C = (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M)) * rad;
  const L = M + C + 102.9372 * rad + Math.PI;
  const eps = 23.4397 * rad;
  const dec = Math.asin(Math.sin(eps) * Math.sin(L));
  const ra = Math.atan2(Math.sin(L) * Math.cos(eps), Math.cos(L));
  const lw = -lonDeg * rad;
  const phi = latDeg * rad;
  const th = (280.16 + 360.9856235 * d) * rad - lw;
  const H = th - ra;
  const alt = Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H));
  const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(phi) - Math.tan(dec) * Math.cos(phi)) + Math.PI;
  return { altDeg: alt / rad, azRad: az };
}

function getActiveFmi() {
  if (!app.fmiHistory.length) return null;
  const targetMs = getActiveDate().getTime();
  let best = app.fmiHistory[app.fmiHistory.length - 1];
  let bestDiff = Infinity;
  for (const row of app.fmiHistory) {
    const diff = Math.abs(row.ms - targetMs);
    if (diff < bestDiff) { bestDiff = diff; best = row; }
  }
  return best;
}

function getEffectiveTimeBucket() {
  if (app.timeMode !== "auto") return app.timeMode;
  const { altDeg, azRad } = computeSolarPosition(getActiveDate());
  if (altDeg <= -7) return "night";
  if (altDeg >= -1) return "day";
  return azRad < Math.PI ? "dawn" : "dusk";
}

function getConditionPalette(cond, t) {
  const s = getActiveSeason();
  const isBright = t === "day";
  const isWarm = t === "dawn" || t === "dusk";

  // Seasonal park/grass base when not covered by snow or ice
  const seasonGreen = s === "summer"
    ? (isBright ? 0x3a6e44 : isWarm ? 0x2c5234 : 0x1f3a27)
    : s === "spring"
    ? (isBright ? 0x4f7a49 : isWarm ? 0x3b5c38 : 0x263d28)
    : s === "autumn"
    ? (isBright ? 0x6b5c3b : isWarm ? 0x4f432b : 0x30291d)
    : (isBright ? 0x364c3d : isWarm ? 0x2d4336 : 0x293e31);

  if (cond === "luminen") {
    return isBright
      ? { hw: 0xd0d9e6, st: 0xaab7cb, green: 0xdce6f2, roof: 0xe8eff8 }
      : isWarm
      ? { hw: 0x9daac0, st: 0x6b7c96, green: 0x7285a0, roof: 0x8ea4c2 }
      : { hw: 0x8d9cb2, st: 0x5c6e8a, green: 0x5c718f, roof: 0x7389a8 };
  }
  if (cond === "jää") {
    return isBright
      ? { hw: 0x76b8f0, st: 0x67a0d6, green: 0x5d7882, roof: 0x7d94ad }
      : isWarm
      ? { hw: 0x5aa2e3, st: 0x4b82ba, green: 0x314a57, roof: 0x475e78 }
      : { hw: 0x529ce0, st: 0x4278b0, green: 0x2b4554, roof: 0x3f5670 };
  }
  if (cond === "märkä") {
    return isBright
      ? { hw: 0x4b5563, st: 0x3c4554, green: seasonGreen, roof: 0x3d4654 }
      : isWarm
      ? { hw: 0x3c4554, st: 0x303947, green: seasonGreen, roof: 0x364152 }
      : { hw: 0x343d4c, st: 0x2c3544, green: seasonGreen, roof: 0x323d4f };
  }
  return isBright
    ? { hw: 0xb0bac7, st: 0x5d6878, green: seasonGreen, roof: 0x4a5361 }
    : isWarm
    ? { hw: 0x909cad, st: 0x4c5769, green: seasonGreen, roof: 0x3f4a5c }
    : { hw: 0x8692a3, st: 0x465163, green: seasonGreen, roof: 0x394456 };
}

const tmpC = new THREE.Color();
function evalLocalizedColor(x, z, slot, t) {
  const mode = app.weatherMode;
  if (mode !== "live" && mode !== "mixed") {
    return tmpC.setHex(getConditionPalette(mode, t)[slot]);
  }
  const pts = mode === "mixed" ? MIXED_ZONES : app.camPoints;
  if (!pts.length) {
    return tmpC.setHex(getConditionPalette(app.liveCondition, t)[slot]);
  }
  // Inverse-distance weighted blend (sharp enough so 500m-1km roads look clearly distinct!)
  let r = 0, g = 0, b = 0, wSum = 0;
  const c2 = new THREE.Color();
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const d2 = (x - p.x) * (x - p.x) + (z - p.z) * (z - p.z) + 12000;
    const w = 1 / (d2 * d2); // sharp localized falloff
    c2.setHex(getConditionPalette(p.cond, t)[slot]);
    r += c2.r * w;
    g += c2.g * w;
    b += c2.b * w;
    wSum += w;
  }
  return tmpC.setRGB(r / wSum, g / wSum, b / wSum);
}

function recolorLocalizedMeshes() {
  const t = getEffectiveTimeBucket();
  const updateGeo = (mesh, slot, shades = null) => {
    if (!mesh) return;
    const pos = mesh.geometry.attributes.position;
    const col = mesh.geometry.attributes.color;
    for (let i = 0; i < pos.count; i++) {
      const c = evalLocalizedColor(pos.getX(i), pos.getZ(i), slot, t);
      const s = shades ? shades[i] : 1;
      col.setXYZ(i, c.r * s, c.g * s, c.b * s);
    }
    col.needsUpdate = true;
  };
  updateGeo(app.hwMesh, "hw");
  updateGeo(app.stMesh, "st");
  updateGeo(app.greenMesh, "green");
  updateGeo(app.roofMesh, "roof", app.roofBaseShades);
}

// ---- Build Batched World from OSM Tile + DEM Terrain ----
function buildWorldFromTile(tile) {
  // 0. 3D Terrain Mesh (1 draw call, real MML/Terrarium DEM hills & valleys!)
  if (tile.terrain) {
    const t = tile.terrain;
    const tGeo = new THREE.PlaneGeometry(t.maxX - t.minX, t.maxZ - t.minZ, t.cols - 1, t.rows - 1);
    tGeo.rotateX(-Math.PI / 2);
    const pos = tGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      pos.setY(i, t.h[i] || 0);
    }
    tGeo.computeVertexNormals();
    const terrainMesh = new THREE.Mesh(tGeo, mats.ground);
    terrainMesh.position.set((t.minX + t.maxX) * 0.5, 0, (t.minZ + t.maxZ) * 0.5);
    scene.add(terrainMesh);
  }

  // 1. Parks & Forests (1 draw call) + Mixed Spruce & Birch Instanced Trees (2 draw calls)
  const gPos = [], gNorm = [], gCol = [], gIdx = [];
  const sprucePts = [], birchPts = [];
  let gVert = 0;
  let tSeed = 1337;
  const trnd = () => { tSeed = (tSeed * 16807) % 2147483647; return (tSeed - 1) / 2147483646; };

  function pointInPoly(px, pz, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], zi = poly[i][1];
      const xj = poly[j][0], zj = poly[j][1];
      if (((zi > pz) !== (zj > pz)) && (px < (xj - xi) * (pz - zi) / (zj - zi + 1e-9) + xi)) {
        inside = !inside;
      }
    }
    return inside;
  }

  for (const g of tile.greens || []) {
    const pts = g.p;
    if (pts.length < 3) continue;
    const contour = pts.map(([x, z]) => new THREE.Vector2(x, z));
    const tris = THREE.ShapeUtils.triangulateShape(contour, []);
    for (const [x, z] of pts) {
      gPos.push(x, getTerrainY(x, z) + 0.18, z);
      gNorm.push(0, 1, 0);
      gCol.push(0.2, 0.3, 0.25);
    }
    for (const [a, b, c] of tris) gIdx.push(gVert + a, gVert + c, gVert + b);
    gVert += pts.length;

    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const [x, z] of pts) {
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
    }
    const step = g.w ? 22 : 34;
    for (let x = minX + 7; x < maxX - 7; x += step) {
      for (let z = minZ + 7; z < maxZ - 7; z += step) {
        const jx = x + (trnd() - 0.5) * step * 0.78;
        const jz = z + (trnd() - 0.5) * step * 0.78;
        if (sprucePts.length + birchPts.length < 4800 && pointInPoly(jx, jz, pts)) {
          const scale = g.w ? (0.58 + trnd() * 0.34) : (0.48 + trnd() * 0.28);
          const isBirch = g.w ? trnd() > 0.72 : trnd() > 0.38;
          (isBirch ? birchPts : sprucePts).push([jx, jz, scale, trnd()]);
        }
      }
    }
  }
  if (gIdx.length) {
    app.greenMesh = new THREE.Mesh(makeMergedGeo(gPos, gNorm, null, gIdx, gCol), mats.green);
    scene.add(app.greenMesh);
  }

  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  if (sprucePts.length) {
    const sMesh = new THREE.InstancedMesh(createSpruceGeometry(), mats.spruce, sprucePts.length);
    for (let i = 0; i < sprucePts.length; i++) {
      const [x, z, s, v] = sprucePts[i];
      dummy.position.set(x, getTerrainY(x, z) - 0.25, z);
      dummy.scale.set(s, s * (0.88 + v * 0.35), s);
      dummy.rotation.set(0, v * Math.PI * 2, 0);
      dummy.updateMatrix();
      sMesh.setMatrixAt(i, dummy.matrix);
      const shade = 0.78 + v * 0.36;
      sMesh.setColorAt(i, tint.setRGB(shade, shade * 1.05, shade));
    }
    sMesh.instanceMatrix.needsUpdate = true;
    if (sMesh.instanceColor) sMesh.instanceColor.needsUpdate = true;
    scene.add(sMesh);
  }
  if (birchPts.length) {
    const bMesh = new THREE.InstancedMesh(createBirchGeometry(), mats.birch, birchPts.length);
    for (let i = 0; i < birchPts.length; i++) {
      const [x, z, s, v] = birchPts[i];
      dummy.position.set(x, getTerrainY(x, z) - 0.25, z);
      dummy.scale.set(s * 0.95, s * (0.85 + v * 0.3), s * 0.95);
      dummy.rotation.set(0, v * Math.PI * 2, 0);
      dummy.updateMatrix();
      bMesh.setMatrixAt(i, dummy.matrix);
      const shade = 0.8 + v * 0.32;
      bMesh.setColorAt(i, tint.setRGB(shade, shade * 1.02, shade * 0.95));
    }
    bMesh.instanceMatrix.needsUpdate = true;
    if (bMesh.instanceColor) bMesh.instanceColor.needsUpdate = true;
    scene.add(bMesh);
  }

  // 2. Water bodies (1 draw call)
  // 2a. Compact parking lots only (skip huge landuse polygons that slice across 3D DEM hills!)
  const uPos = [], uNorm = [], uCol = [], uIdx = [];
  let uVert = 0;
  for (const u of tile.urbans || []) {
    if (u.k !== 2) continue; // only amenity=parking
    const pts = u.p;
    if (!pts || pts.length < 3) continue;
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const [x, z] of pts) {
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
      const y = getTerrainY(x, z);
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
    if (maxX - minX > 110 || maxZ - minZ > 110 || maxY - minY > 2.2) continue;
    const contour = pts.map(([x, z]) => new THREE.Vector2(x, z));
    const tris = THREE.ShapeUtils.triangulateShape(contour, []);
    const [cr, cg, cb] = [0.09, 0.11, 0.14];
    for (const [x, z] of pts) {
      uPos.push(x, getTerrainY(x, z) + 0.16, z);
      uNorm.push(0, 1, 0);
      uCol.push(cr, cg, cb);
    }
    for (const [a, b, c] of tris) uIdx.push(uVert + a, uVert + c, uVert + b);
    uVert += pts.length;
  }
  if (uIdx.length) scene.add(new THREE.Mesh(makeMergedGeo(uPos, uNorm, null, uIdx, uCol), mats.urban));

  const wPos = [], wNorm = [], wIdx = [];
  let wVert = 0;
  for (const pts of tile.waters || []) {
    if (pts.length < 3) continue;
    const contour = pts.map(([x, z]) => new THREE.Vector2(x, z));
    const tris = THREE.ShapeUtils.triangulateShape(contour, []);
    for (const [x, z] of pts) {
      wPos.push(x, getTerrainY(x, z) + 0.20, z);
      wNorm.push(0, 1, 0);
    }
    for (const [a, b, c] of tris) wIdx.push(wVert + a, wVert + c, wVert + b);
    wVert += pts.length;
  }
  if (wIdx.length) scene.add(new THREE.Mesh(makeMergedGeo(wPos, wNorm, null, wIdx), mats.water));

  // 2b. Sports pitches (e.g. Leppävaaran urheilupuisto) + Railways (Rantarata) when present in tile
  const pPos = [], pNorm = [], pIdx = [];
  let pVert = 0;
  for (const pts of tile.pitches || []) {
    if (pts.length < 3) continue;
    const contour = pts.map(([x, z]) => new THREE.Vector2(x, z));
    const tris = THREE.ShapeUtils.triangulateShape(contour, []);
    for (const [x, z] of pts) { pPos.push(x, getTerrainY(x, z) + 0.22, z); pNorm.push(0, 1, 0); }
    for (const [a, b, c] of tris) pIdx.push(pVert + a, pVert + c, pVert + b);
    pVert += pts.length;
  }
  if (pIdx.length) scene.add(new THREE.Mesh(makeMergedGeo(pPos, pNorm, null, pIdx), mats.pitch));

  // 2c. Racing & athletics tracks (leisure=track, both multipolygon ovals like Vermo & linear lanes)
  const trPos = [], trNorm = [], trIdx = [];
  let trVert = 0;
  for (const tr of tile.tracks || []) {
    const rawPts = tr.p;
    if (!rawPts || rawPts.length < 3) continue;
    if (Array.isArray(tr.holes)) {
      const contour = rawPts.map(([x, z]) => new THREE.Vector2(x, z));
      const holes = tr.holes.map((h) => h.map(([x, z]) => new THREE.Vector2(x, z)));
      const tris = THREE.ShapeUtils.triangulateShape(contour, holes);
      const allPts = [...rawPts, ...tr.holes.flat()];
      for (const [x, z] of allPts) {
        trPos.push(x, getTerrainY(x, z) + 0.23, z);
        trNorm.push(0, 1, 0);
      }
      for (const [a, b, c] of tris) trIdx.push(trVert + a, trVert + c, trVert + b);
      trVert += allPts.length;
      continue;
    }
    const halfW = (tr.w || 10) * 0.5;
    const pts = [rawPts[0]];
    for (let i = 0; i < rawPts.length - 1; i++) {
      const a = rawPts[i], b = rawPts[i + 1];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const steps = Math.max(1, Math.ceil(d / 16));
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
    }
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, z0] = pts[i], [x1, z1] = pts[i + 1];
      const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz);
      if (len < 0.2) continue;
      const nx = (-dz / len) * halfW, nz = (dx / len) * halfW;
      const y0 = Math.max(getTerrainY(x0, z0), getTerrainY(x0 + nx, z0 + nz), getTerrainY(x0 - nx, z0 - nz)) + 0.24;
      const y1 = Math.max(getTerrainY(x1, z1), getTerrainY(x1 + nx, z1 + nz), getTerrainY(x1 - nx, z1 - nz)) + 0.24;
      trPos.push(x0 + nx, y0, z0 + nz, x0 - nx, y0, z0 - nz, x1 + nx, y1, z1 + nz, x1 - nx, y1, z1 - nz);
      for (let k = 0; k < 4; k++) trNorm.push(0, 1, 0);
      trIdx.push(trVert, trVert + 2, trVert + 1, trVert + 1, trVert + 2, trVert + 3);
      trVert += 4;
    }
  }
  if (trIdx.length) scene.add(new THREE.Mesh(makeMergedGeo(trPos, trNorm, null, trIdx), mats.track));

  const rlPos = [], rlNorm = [], rlUv = [], rlIdx = [];
  let rlVert = 0, rlWayIdx = 0;
  for (const rawPts of tile.rails || []) {
    if (rawPts.length < 2) continue;
    const ry = 0.28 + (rlWayIdx++ % 10) * 0.008;
    // Subdivide long railway segments every 16 m so tracks never dip under terrain humps!
    const pts = [rawPts[0]];
    for (let i = 0; i < rawPts.length - 1; i++) {
      const a = rawPts[i], b = rawPts[i + 1];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const steps = Math.max(1, Math.ceil(d / 16));
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
    }
    let rDist = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, z0] = pts[i], [x1, z1] = pts[i + 1];
      const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz);
      if (len < 0.2) continue;
      const nx = (-dz / len) * 2.1, nz = (dx / len) * 2.1;
      const y0 = Math.max(getTerrainY(x0, z0), getTerrainY(x0 + nx, z0 + nz), getTerrainY(x0 - nx, z0 - nz)) + ry + 0.35;
      const y1 = Math.max(getTerrainY(x1, z1), getTerrainY(x1 + nx, z1 + nz), getTerrainY(x1 - nx, z1 - nz)) + ry + 0.35;
      rlPos.push(x0 + nx, y0, z0 + nz, x0 - nx, y0, z0 - nz, x1 + nx, y1, z1 + nz, x1 - nx, y1, z1 - nz);
      for (let k = 0; k < 4; k++) rlNorm.push(0, 1, 0);
      const v0 = rDist / 8;
      rDist += len;
      const v1 = rDist / 8;
      rlUv.push(0, v0, 1, v0, 0, v1, 1, v1);
      rlIdx.push(rlVert, rlVert + 2, rlVert + 1, rlVert + 1, rlVert + 2, rlVert + 3);
      rlVert += 4;
    }
  }
  if (rlIdx.length) scene.add(new THREE.Mesh(makeMergedGeo(rlPos, rlNorm, rlUv, rlIdx), mats.rail));

  // Balanced bridge elevation: clear 1.65 m overpass separation above railways & cross roads
  // without extreme roller-coaster cliffs on multi-level interchanges
  const BRIDGE_H = 1.65;
  const RAMP_LEN = 30.0;
  const roadFam = (k) => k.endsWith("_link") ? "link" : (k === "motorway" || k === "trunk") ? "hw" : "other";
  const ptKey = (pt, fam) => `${fam}:${Math.round(pt[0] * 2)},${Math.round(pt[1] * 2)}`;
  const adj = new Map();
  const nodeDist = new Map();
  const queue = [];

  for (const r of tile.roads || []) {
    if (r.b < 0) continue; // skip underground tunnels (e.g. Leppävaara tunnel)
    const pts = r.p;
    if (pts.length < 2) continue;
    const isBr = r.b > 0;
    const fam = roadFam(r.k);
    for (let i = 0; i < pts.length; i++) {
      const k = ptKey(pts[i], fam);
      if (isBr && !nodeDist.has(k)) {
        nodeDist.set(k, 0);
        queue.push(k);
      }
      if (i > 0) {
        const pk = ptKey(pts[i - 1], fam);
        const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        if (!adj.has(k)) adj.set(k, []);
        if (!adj.has(pk)) adj.set(pk, []);
        adj.get(k).push([pk, d]);
        adj.get(pk).push([k, d]);
      }
    }
  }
  for (let qi = 0; qi < queue.length; qi++) {
    const u = queue[qi];
    const du = nodeDist.get(u);
    if (du >= RAMP_LEN) continue;
    for (const [v, w] of adj.get(u) || []) {
      const nd = du + w;
      if (nd < RAMP_LEN && (nodeDist.get(v) ?? Infinity) > nd) {
        nodeDist.set(v, nd);
        queue.push(v);
      }
    }
  }
  function computeRoadElevations(pts, isBridge, roadKind = "motorway") {
    if (isBridge) return pts.map(() => BRIDGE_H);
    const fam = roadFam(roadKind);
    return pts.map((pt) => {
      const d = nodeDist.get(ptKey(pt, fam));
      if (d === undefined || d >= RAMP_LEN) return 0;
      const u = 1 - d / RAMP_LEN;
      return BRIDGE_H * u * u * (3 - 2 * u);
    });
  }
  app.computeRoadElevations = computeRoadElevations;

  // 3. Roads (2 vertex-colored draw calls: highways + streets) + Bridge decks/railings/piers + Streetlights
  const hwPos = [], hwNorm = [], hwUv = [], hwCol = [], hwIdx = [];
  const stPos = [], stNorm = [], stCol = [], stIdx = [];
  const brPos = [], brNorm = [], brIdx = [];
  const pierPts = [];
  let hwVert = 0, stVert = 0, brSideVert = 0;
  const lampPoints = [];
  const lampGrid = new Set();

  // Micro-height hierarchy so ramps & minor roads tuck cleanly underneath mainlines at merge points!
  const ROAD_LAYER_Y = {
    motorway: 0.28, trunk: 0.27,
    primary: 0.24, secondary: 0.22,
    motorway_link: 0.23, trunk_link: 0.22,
    primary_link: 0.20, secondary_link: 0.19,
    tertiary: 0.17, residential: 0.15,
  };

  // Subdivide long road segments every ~16 m so roads hug terrain hill crests cleanly without dipping underground
  function subdivideRoad(pts, ys, maxStep = 16) {
    const outP = [pts[0]];
    const outY = [ys[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const ya = ys[i], yb = ys[i + 1];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const steps = Math.max(1, Math.ceil(d / maxStep));
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        outP.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
        outY.push(ya + (yb - ya) * t);
      }
    }
    return { pts: outP, ys: outY };
  }

  let roadOrderIdx = 0;
  for (const r of tile.roads || []) {
    if (r.b < 0) continue; // skip underground tunnels
    if (r.p.length < 2) continue;
    const isMajor = r.k.startsWith("motorway") || r.k.startsWith("trunk") || r.k.startsWith("primary") || r.k.startsWith("secondary") || r.k === "tertiary";
    const isLink = r.k.endsWith("_link");
    const halfW = (ROAD_WIDTH[r.k] || 5.5) * 0.5;
    const isBridge = r.b > 0;
    const baseY = (ROAD_LAYER_Y[r.k] ?? (isMajor ? 0.24 : 0.16)) + (roadOrderIdx++ % 16) * 0.0025;
    const pos = isMajor ? hwPos : stPos;
    const norm = isMajor ? hwNorm : stNorm;
    const col = isMajor ? hwCol : stCol;
    const idx = isMajor ? hwIdx : stIdx;
    let vBase = isMajor ? hwVert : stVert;

    const rawYs = computeRoadElevations(r.p, isBridge, r.k);
    const sub = subdivideRoad(r.p, rawYs, 16);
    const pts = sub.pts;
    const ys = sub.ys;

    // Precompute continuous mitered left/right vertex offsets along the entire polyline (no notches or sticking-out corners!)
    const segDirs = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const dx = pts[i + 1][0] - pts[i][0];
      const dz = pts[i + 1][1] - pts[i][1];
      const len = Math.hypot(dx, dz) || 1;
      segDirs.push({ dx: dx / len, dz: dz / len, len });
    }

    const leftPts = [];
    const rightPts = [];
    const cumV = [0];
    for (let i = 0; i < pts.length; i++) {
      if (i > 0) cumV.push(cumV[i - 1] + segDirs[i - 1].len);
      let nx, nz;
      if (i === 0) {
        nx = -segDirs[0].dz; nz = segDirs[0].dx;
      } else if (i === pts.length - 1) {
        const last = segDirs[segDirs.length - 1];
        nx = -last.dz; nz = last.dx;
      } else {
        const d0 = segDirs[i - 1], d1 = segDirs[i];
        const n0x = -d0.dz, n0z = d0.dx;
        const n1x = -d1.dz, n1z = d1.dx;
        let mx = n0x + n1x, mz = n0z + n1z;
        const ml = Math.hypot(mx, mz);
        if (ml < 0.05) {
          nx = n0x; nz = n0z;
        } else {
          mx /= ml; mz /= ml;
          const miterScale = Math.min(1.45, 1 / Math.max(0.5, mx * n0x + mz * n0z));
          nx = mx * miterScale; nz = mz * miterScale;
        }
      }
      // Gently taper ramp tips where they merge into mainlines
      const wScale = isLink && (i === 0 || i === pts.length - 1) ? 0.65 : 1.0;
      const hw = halfW * wScale;
      const lx = pts[i][0] + nx * hw, lz = pts[i][1] + nz * hw;
      const rx = pts[i][0] - nx * hw, rz = pts[i][1] - nz * hw;
      // Sample terrain at center + both road edges so side-slopes never bury the uphill edge
      const tyMax = Math.max(getTerrainY(pts[i][0], pts[i][1]), getTerrainY(lx, lz), getTerrainY(rx, rz));
      const y = tyMax + baseY + 0.28 + ys[i];
      leftPts.push([lx, y, lz]);
      rightPts.push([rx, y, rz]);
    }

    // Emit continuous triangle strip (2 vertices per polyline point!)
    for (let i = 0; i < pts.length; i++) {
      const lp = leftPts[i], rp = rightPts[i];
      pos.push(lp[0], lp[1], lp[2], rp[0], rp[1], rp[2]);
      norm.push(0, 1, 0, 0, 1, 0);
      col.push(0.55, 0.6, 0.68, 0.55, 0.6, 0.68);
      if (isMajor) {
        const vv = cumV[i] / 22;
        hwUv.push(0, vv, 1, vv);
      }
    }
    for (let i = 0; i < pts.length - 1; i++) {
      const a = vBase + i * 2;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
    vBase += pts.length * 2;

    // Bridge side walls, guardrails, piers & streetlights
    let lampAccum = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const d = segDirs[i];
      if (d.len < 0.2) continue;
      const l0 = leftPts[i], r0 = rightPts[i];
      const l1 = leftPts[i + 1], r1 = rightPts[i + 1];
      const y0 = l0[1], y1 = l1[1];
      const nx = -d.dz, nz = d.dx;

      // Only draw subtle bridge parapet edges on actual bridge spans
      if (isBridge) {
        const yBot0 = Math.max(0.05, y0 - 0.55), yBot1 = Math.max(0.05, y1 - 0.55);
        const yTop0 = y0 + 0.55, yTop1 = y1 + 0.55;
        brPos.push(
          l0[0], yBot0, l0[2], l1[0], yBot1, l1[2], l1[0], yTop1, l1[2], l0[0], yTop0, l0[2],
          r0[0], yBot0, r0[2], r1[0], yBot1, r1[2], r1[0], yTop1, r1[2], r0[0], yTop0, r0[2]
        );
        for (let k = 0; k < 4; k++) brNorm.push(nx, 0, nz);
        for (let k = 0; k < 4; k++) brNorm.push(-nx, 0, -nz);
        brIdx.push(
          brSideVert, brSideVert + 1, brSideVert + 2, brSideVert, brSideVert + 2, brSideVert + 3,
          brSideVert + 4, brSideVert + 6, brSideVert + 5, brSideVert + 4, brSideVert + 7, brSideVert + 6
        );
        brSideVert += 8;
      }

      if ((r.k === "motorway" || r.k === "trunk" || r.k === "primary") && lampPoints.length < 1100) {
        lampAccum += d.len;
        if (lampAccum >= 34) {
          lampAccum = 0;
          const mx = (pts[i][0] + pts[i + 1][0]) * 0.5;
          const mz = (pts[i][1] + pts[i + 1][1]) * 0.5;
          const gKey = `${Math.round(mx / 26)},${Math.round(mz / 26)}`;
          if (!lampGrid.has(gKey)) {
            lampGrid.add(gKey);
            const px = mx + nx * (halfW + 1.4);
            const pz = mz + nz * (halfW + 1.4);
            const angle = Math.atan2(-nx, -nz);
            const roadYaw = Math.atan2(d.dx, d.dz);
            const pitch = -Math.atan2(y1 - y0, d.len);
            const roadY = (y0 + y1) * 0.5;
            lampPoints.push({ x: px, z: pz, lx: mx, lz: mz, poleY: getTerrainY(px, pz), roadY, angle, roadYaw, pitch });
          }
        }
      }
    }
    if (isMajor) hwVert = vBase; else stVert = vBase;
  }

  if (hwIdx.length) {
    app.hwMesh = new THREE.Mesh(makeMergedGeo(hwPos, hwNorm, hwUv, hwIdx, hwCol), mats.highway);
    scene.add(app.hwMesh);
  }
  if (stIdx.length) {
    app.stMesh = new THREE.Mesh(makeMergedGeo(stPos, stNorm, null, stIdx, stCol), mats.street);
    scene.add(app.stMesh);
  }
  if (brIdx.length) {
    scene.add(new THREE.Mesh(makeMergedGeo(brPos, brNorm, null, brIdx), mats.bridgeWall));
  }

  // 3b. Tunnel portals (concrete archway + dark mouth at each tunnel entrance) + subtle dashed underground trace
  const tunnelPortals = [];
  const tunnelLinePos = [];
  const portalSeen = new Set();
  const surfaceEnds = new Set();
  for (const r of tile.roads || []) {
    if ((r.b ?? 0) >= 0 && r.p.length >= 2) {
      surfaceEnds.add(`${Math.round(r.p[0][0] * 2)},${Math.round(r.p[0][1] * 2)}`);
      surfaceEnds.add(`${Math.round(r.p[r.p.length - 1][0] * 2)},${Math.round(r.p[r.p.length - 1][1] * 2)}`);
    }
  }
  for (const r of tile.roads || []) {
    if ((r.b ?? 0) >= 0 || r.p.length < 2) continue;
    const pts = r.p;
    const isMain = r.k.startsWith("motorway") || r.k.startsWith("trunk") || r.k.startsWith("primary");
    if (!isMain) continue;
    // Subtle dashed underground trace
    for (let i = 0; i < pts.length - 1; i++) {
      tunnelLinePos.push(
        pts[i][0], getTerrainY(pts[i][0], pts[i][1]) + 0.45, pts[i][1],
        pts[i + 1][0], getTerrainY(pts[i + 1][0], pts[i + 1][1]) + 0.45, pts[i + 1][1]
      );
    }
    // Check both endpoints for portal transitions to surface roads
    const checks = [
      { pt: pts[0], next: pts[1] },
      { pt: pts[pts.length - 1], next: pts[pts.length - 2] },
    ];
    for (const ch of checks) {
      const k = `${Math.round(ch.pt[0] * 2)},${Math.round(ch.pt[1] * 2)}`;
      if (surfaceEnds.has(k) && !portalSeen.has(k)) {
        portalSeen.add(k);
        const dx = ch.next[0] - ch.pt[0];
        const dz = ch.next[1] - ch.pt[1];
        tunnelPortals.push({
          x: ch.pt[0],
          z: ch.pt[1],
          yaw: Math.atan2(dx, dz),
          w: (ROAD_WIDTH[r.k] || 11) * 1.06,
        });
      }
    }
  }
  if (tunnelLinePos.length) {
    const tlGeo = new THREE.BufferGeometry();
    tlGeo.setAttribute("position", new THREE.Float32BufferAttribute(tunnelLinePos, 3));
    const tl = new THREE.LineSegments(tlGeo, mats.tunnelLine);
    tl.computeLineDistances();
    scene.add(tl);
  }
  if (tunnelPortals.length) {
    // Sleek concrete tunnel portal archway with dark recessed mouth + warm sodium interior strip
    const leftWall = new THREE.BoxGeometry(1.4, 5.2, 5.5); leftWall.translate(-6.2, 2.6, 2.5);
    const rightWall = new THREE.BoxGeometry(1.4, 5.2, 5.5); rightWall.translate(6.2, 2.6, 2.5);
    const lintel = new THREE.BoxGeometry(13.8, 1.5, 5.8); lintel.translate(0, 5.4, 2.5);
    const mouth = new THREE.BoxGeometry(11.0, 4.6, 4.8); mouth.translate(0, 2.3, 2.7);
    const portalGeo = mergeColoredGeos([
      { geo: leftWall, color: 0x5c6678 },
      { geo: rightWall, color: 0x5c6678 },
      { geo: lintel, color: 0x6a768a },
      { geo: mouth, color: 0x090b10 },
    ]);
    const pMesh = new THREE.InstancedMesh(portalGeo, mats.tunnelPortal, tunnelPortals.length);
    for (let i = 0; i < tunnelPortals.length; i++) {
      const tp = tunnelPortals[i];
      dummy.position.set(tp.x, getTerrainY(tp.x, tp.z), tp.z);
      dummy.rotation.set(0, tp.yaw, 0);
      dummy.scale.set(tp.w / 12.2, 1, 1);
      dummy.updateMatrix();
      pMesh.setMatrixAt(i, dummy.matrix);
    }
    pMesh.instanceMatrix.needsUpdate = true;
    scene.add(pMesh);
  }
  if (pierPts.length) {
    const pierGeo = new THREE.CylinderGeometry(0.65, 0.78, BRIDGE_H, 8);
    pierGeo.translate(0, BRIDGE_H * 0.5, 0);
    const pierMesh = new THREE.InstancedMesh(pierGeo, mats.bridgePier, pierPts.length);
    for (let i = 0; i < pierPts.length; i++) {
      dummy.position.set(pierPts[i][0], 0, pierPts[i][1]);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pierMesh.setMatrixAt(i, dummy.matrix);
    }
    pierMesh.instanceMatrix.needsUpdate = true;
    scene.add(pierMesh);
  }

  // Streetlight poles + heads + soft light wash (3 instanced draw calls)
  if (lampPoints.length) {
    const poleGeo = new THREE.CylinderGeometry(0.14, 0.22, 9.2, 5);
    poleGeo.translate(0, 4.6, 0);
    const poleMesh = new THREE.InstancedMesh(poleGeo, mats.lampPole, lampPoints.length);

    const bulbGeo = new THREE.BoxGeometry(0.45, 0.18, 1.35);
    bulbGeo.translate(0, 9.15, 0.85);
    const bulbMesh = new THREE.InstancedMesh(bulbGeo, mats.lampBulb, lampPoints.length);

    const poolGeo = new THREE.PlaneGeometry(42, 42);
    poolGeo.rotateX(-Math.PI / 2);
    const poolMesh = new THREE.InstancedMesh(poolGeo, mats.lampPool, lampPoints.length);

    for (let i = 0; i < lampPoints.length; i++) {
      const lp = lampPoints[i];
      dummy.position.set(lp.x, lp.poleY, lp.z);
      dummy.rotation.set(0, lp.angle, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      poleMesh.setMatrixAt(i, dummy.matrix);
      bulbMesh.setMatrixAt(i, dummy.matrix);

      // Place light pool 0.22 m directly above the actual road surface (including DEM + road cushion)
      dummy.position.set(lp.lx, lp.roadY + 0.22, lp.lz);
      dummy.rotation.order = "YXZ";
      dummy.rotation.set(lp.pitch || 0, lp.roadYaw || 0, 0);
      dummy.updateMatrix();
      poolMesh.setMatrixAt(i, dummy.matrix);
      dummy.rotation.order = "XYZ";
    }
    poleMesh.instanceMatrix.needsUpdate = true;
    bulbMesh.instanceMatrix.needsUpdate = true;
    poolMesh.instanceMatrix.needsUpdate = true;
    app.lampPoleMesh = poleMesh;
    app.lampPoolMesh = poolMesh;
    app.lampBulbMesh = bulbMesh;
    scene.add(poleMesh);
    scene.add(bulbMesh);
    scene.add(poolMesh);
  }

  // 4. Buildings (3 draw calls with subtle per-building Nordic architectural shade variation!)
  const bWallPos = [], bWallNorm = [], bWallUv = [], bWallCol = [], bWallIdx = [];
  const pWallPos = [], pWallNorm = [], pWallCol = [], pWallIdx = [];
  const bRoofPos = [], bRoofNorm = [], bRoofCol = [], bRoofIdx = [];
  app.roofBaseShades = [];
  let bwVert = 0, pwVert = 0, brVert = 0;

  let bIdx = 0;
  for (const b of tile.buildings || []) {
    bIdx++;
    const pts = b.p;
    const h = b.h || 10;
    if (pts.length < 3) continue;

    let area = 0;
    for (let i = 0; i < pts.length; i++) {
      const [x0, z0] = pts[i];
      const [x1, z1] = pts[(i + 1) % pts.length];
      area += x0 * z1 - x1 * z0;
    }
    const ring = area < 0 ? [...pts].reverse() : pts;

    // Nordic architectural palette (brick, ochre, warm plaster, timber, concrete) — 0 extra draw calls!
    const PAL_TALL = [
      [0.84, 0.81, 0.76], // warm off-white plaster
      [0.82, 0.75, 0.65], // warm sand / beige
      [0.73, 0.48, 0.39], // Finnish red-brick / terracotta
      [0.83, 0.76, 0.58], // pale ochre / cream
      [0.73, 0.76, 0.79], // light concrete
      [0.70, 0.75, 0.72], // soft sage-grey
    ];
    const PAL_LOW = [
      [0.68, 0.35, 0.28], // Finnish punamulta (red-ochre)
      [0.79, 0.67, 0.43], // warm yellow timber
      [0.83, 0.82, 0.78], // Nordic white
      [0.57, 0.46, 0.36], // warm brown timber
      [0.52, 0.58, 0.65], // Nordic slate blue-grey
    ];
    const hash = ((bIdx * 2654435761) >>> 0);
    const v = hash / 4294967296;
    const pal = h >= 10 ? PAL_TALL : PAL_LOW;
    const baseCol = pal[hash % pal.length];
    const jitter = 0.92 + ((hash >>> 8) % 17) * 0.01;
    const wr = Math.min(1, baseCol[0] * jitter);
    const wg = Math.min(1, baseCol[1] * jitter);
    const wb = Math.min(1, baseCol[2] * jitter);
    const roofShade = 0.86 + v * 0.28;

    // Compute terrain foundation range so buildings embed solidly into slopes (zero floating corners!)
    let minTY = Infinity, maxTY = -Infinity;
    for (const [x, z] of ring) {
      const ty = getTerrainY(x, z);
      if (ty < minTY) minTY = ty;
      if (ty > maxTY) maxTY = ty;
    }
    const baseBot = minTY - 4.0;
    const roofY = maxTY + h;
    const wallH = roofY - baseBot;

    // Roof
    const contour = ring.map(([x, z]) => new THREE.Vector2(x, z));
    const tris = THREE.ShapeUtils.triangulateShape(contour, []);
    for (const [x, z] of ring) {
      bRoofPos.push(x, roofY, z);
      bRoofNorm.push(0, 1, 0);
      bRoofCol.push(0.25, 0.3, 0.38);
      app.roofBaseShades.push(roofShade);
    }
    for (const [a, b2, c] of tris) bRoofIdx.push(brVert + a, brVert + c, brVert + b2);
    brVert += ring.length;

    const hasWindows = b.t === 1 && h >= 8.5;
    let uAccum = 0;
    for (let i = 0; i < ring.length; i++) {
      const [x0, z0] = ring[i];
      const [x1, z1] = ring[(i + 1) % ring.length];
      const dx = x1 - x0, dz = z1 - z0;
      const len = Math.hypot(dx, dz);
      if (len < 0.2) continue;
      const nx = dz / len, nz = -dx / len;

      if (hasWindows) {
        const u0 = uAccum / 28;
        uAccum += len;
        const u1 = uAccum / 28;
        const v1 = wallH / 20;
        bWallPos.push(x0, baseBot, z0, x1, baseBot, z1, x1, roofY, z1, x0, roofY, z0);
        for (let k = 0; k < 4; k++) {
          bWallNorm.push(nx, 0, nz);
          bWallCol.push(wr, wg, wb);
        }
        bWallUv.push(u0, 0, u1, 0, u1, v1, u0, v1);
        bWallIdx.push(bwVert, bwVert + 2, bwVert + 1, bwVert, bwVert + 3, bwVert + 2);
        bwVert += 4;
      } else {
        pWallPos.push(x0, baseBot, z0, x1, baseBot, z1, x1, roofY, z1, x0, roofY, z0);
        for (let k = 0; k < 4; k++) {
          pWallNorm.push(nx, 0, nz);
          pWallCol.push(wr, wg, wb);
        }
        pWallIdx.push(pwVert, pwVert + 2, pwVert + 1, pwVert, pwVert + 3, pwVert + 2);
        pwVert += 4;
      }
    }
  }
  if (bWallIdx.length) scene.add(new THREE.Mesh(makeMergedGeo(bWallPos, bWallNorm, bWallUv, bWallIdx, bWallCol), mats.wall));
  if (pWallIdx.length) scene.add(new THREE.Mesh(makeMergedGeo(pWallPos, pWallNorm, null, pWallIdx, pWallCol), mats.wallPlain));
  if (bRoofIdx.length) {
    app.roofMesh = new THREE.Mesh(makeMergedGeo(bRoofPos, bRoofNorm, null, bRoofIdx, bRoofCol), mats.roof);
    scene.add(app.roofMesh);
  }

  // 5. Snowfall (1 draw call) + Rain streaks (1 draw call)
  const snowCount = 2400;
  const sPos = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i++) {
    sPos[i * 3] = (Math.random() - 0.5) * 1400;
    sPos[i * 3 + 1] = Math.random() * 260;
    sPos[i * 3 + 2] = (Math.random() - 0.5) * 1400;
  }
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
  app.snowPoints = new THREE.Points(sGeo, mats.snow);
  app.snowPoints.visible = false;
  scene.add(app.snowPoints);

  const rainCount = 1600;
  const rPos = new Float32Array(rainCount * 6);
  for (let i = 0; i < rainCount; i++) {
    const rx = (Math.random() - 0.5) * 1300;
    const ry = Math.random() * 280;
    const rz = (Math.random() - 0.5) * 1300;
    rPos[i * 6] = rx;
    rPos[i * 6 + 1] = ry;
    rPos[i * 6 + 2] = rz;
    rPos[i * 6 + 3] = rx - 2.2;
    rPos[i * 6 + 4] = ry - 14.0;
    rPos[i * 6 + 5] = rz - 1.2;
  }
  const rGeo = new THREE.BufferGeometry();
  rGeo.setAttribute("position", new THREE.BufferAttribute(rPos, 3));
  app.rainLines = new THREE.LineSegments(rGeo, mats.rain);
  app.rainLines.visible = false;
  scene.add(app.rainLines);
}

// ---- Live Digitraffic LAM + Kelikamera Loader ----
function lonLatToLocal(lon, lat, center) {
  const cosLat = Math.cos(center[1] * (Math.PI / 180));
  return [
    (lon - center[0]) * 111320 * cosLat,
    -(lat - center[1]) * 110540,
  ];
}

function findNearestLamLocal(x, z) {
  let best = null;
  let bestD = 7500;
  for (const s of app.lamStations) {
    if (s.flow1 + s.flow2 <= 0) continue;
    const d = Math.hypot(s.x - x, s.z - z);
    if (d < bestD) { bestD = d; best = s; }
  }
  return best;
}

async function fetchFmi24h() {
  const startIso = new Date(Date.now() - 25 * 3600000).toISOString().slice(0, 19) + "Z";
  const url = `https://opendata.fmi.fi/wfs?service=WFS&version=2.0.0&request=getFeature&storedquery_id=fmi::observations::weather::simple&place=Espoo&timestep=60&starttime=${encodeURIComponent(startIso)}&parameters=t2m,snow_aws,ri_10min,vis,wawa`;
  try {
    const res = await fetch(url);
    if (!res.ok) return [];
    const xmlText = await res.text();
    const doc = new DOMParser().parseFromString(xmlText, "text/xml");
    const els = doc.getElementsByTagNameNS("http://xml.fmi.fi/schema/wfs/2.0", "BsWfsElement");
    const byTime = new Map();
    for (let i = 0; i < els.length; i++) {
      const el = els[i];
      const t = el.getElementsByTagNameNS("*", "Time")[0]?.textContent;
      const p = el.getElementsByTagNameNS("*", "ParameterName")[0]?.textContent;
      const v = Number(el.getElementsByTagNameNS("*", "ParameterValue")[0]?.textContent);
      if (!t || !p || Number.isNaN(v)) continue;
      if (!byTime.has(t)) byTime.set(t, { ms: new Date(t).getTime(), time: t });
      byTime.get(t)[p] = v;
    }
    return [...byTime.values()].sort((a, b) => a.ms - b.ms);
  } catch (err) {
    console.warn("FMI fetch skipped:", err);
    return [];
  }
}

async function fetchFmiForecast6h() {
  const startIso = new Date().toISOString().slice(0, 19) + "Z";
  const endIso = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 19) + "Z";
  const url = `https://opendata.fmi.fi/wfs?service=WFS&version=2.0.0&request=getFeature&storedquery_id=fmi::forecast::harmonie::surface::point::simple&place=Espoo&timestep=60&starttime=${encodeURIComponent(startIso)}&endtime=${encodeURIComponent(endIso)}&parameters=Temperature,Precipitation1h,WindGust,TotalCloudCover`;
  try {
    const res = await fetch(url);
    if (!res.ok) return [];
    const xmlText = await res.text();
    const doc = new DOMParser().parseFromString(xmlText, "text/xml");
    const els = doc.getElementsByTagNameNS("http://xml.fmi.fi/schema/wfs/2.0", "BsWfsElement");
    const byTime = new Map();
    for (let i = 0; i < els.length; i++) {
      const el = els[i];
      const t = el.getElementsByTagNameNS("*", "Time")[0]?.textContent;
      const p = el.getElementsByTagNameNS("*", "ParameterName")[0]?.textContent;
      const v = Number(el.getElementsByTagNameNS("*", "ParameterValue")[0]?.textContent);
      if (!t || !p || Number.isNaN(v)) continue;
      if (!byTime.has(t)) byTime.set(t, { ms: new Date(t).getTime(), time: t });
      byTime.get(t)[p] = v;
    }
    return [...byTime.values()].sort((a, b) => a.ms - b.ms).map((r) => ({
      ms: r.ms,
      t2m: r.Temperature ?? null,
      precip1h: r.Precipitation1h ?? 0,
      gust: r.WindGust ?? 0,
      cloud: r.TotalCloudCover ?? null,
    }));
  } catch (_) {
    return [];
  }
}

async function initAll() {
  const headers = { "Digitraffic-User": "kelikamera-3d-demo" };
  const [tileRes, camsRes, stRes, dataRes, fmiRows, fmiFcRows, signsRes, maintRes, trafficRes, warnRes, wxRes] = await Promise.all([
    fetch("../data/tile_leppavaara.json"),
    fetch("../data/latest.json"),
    fetch("https://tie.digitraffic.fi/api/tms/v1/stations", { headers }),
    fetch("https://tie.digitraffic.fi/api/tms/v1/stations/data", { headers }),
    fetchFmi24h(),
    fetchFmiForecast6h(),
    fetch("https://tie.digitraffic.fi/api/variable-sign/v1/signs", { headers }).catch(() => null),
    fetch("../data/maintenance.json").catch(() => null),
    fetch("../data/traffic.json").catch(() => null),
    fetch("../data/warnings.json").catch(() => null),
    fetch("https://tie.digitraffic.fi/api/weather/v2/stations/data", { headers }).catch(() => null),
  ]);

  app.fmiHistory = fmiRows || [];
  app.fmiForecast = fmiFcRows || [];
  app.tile = await tileRes.json();
  buildWorldFromTile(app.tile);

  const camsJson = camsRes.ok ? await camsRes.json() : { cameras: [] };
  if (camsJson.classes) app.classes = camsJson.classes;
  const stJson = stRes.ok ? await stRes.json() : { features: [] };
  const dataJson = dataRes.ok ? await dataRes.json() : { stations: [] };
  const signsJson = signsRes && signsRes.ok ? await signsRes.json() : { features: [] };
  const maintJson = maintRes && maintRes.ok ? await maintRes.json() : { lines: [] };
  const trafficJson = trafficRes && trafficRes.ok ? await trafficRes.json() : { messages: [] };
  const warnJson = warnRes && warnRes.ok ? await warnRes.json() : { warnings: [] };
  const wxJson = wxRes && wxRes.ok ? await wxRes.json() : null;

  // Merge live Digitraffic weather station observations (same as 2D live.js) so readings & timestamp are live!
  let latestLiveMs = 0;
  if (wxJson && Array.isArray(wxJson.stations) && camsJson.rules) {
    const R = camsJson.rules;
    const maxKm = camsJson.maxKm ?? 5;
    const nowMs = Date.now();
    const wxBySt = new Map();
    for (const s of wxJson.stations) {
      const v = {};
      for (const sv of s.sensorValues || []) v[sv.name] = sv;
      wxBySt.set(s.id, v);
    }
    const pickVal = (v, n) => (v[n] && v[n].value != null ? Math.round(v[n].value * 100) / 100 : null);
    for (const c of camsJson.cameras || []) {
      if (c.km == null || c.km > maxKm || !wxBySt.has(c.st)) continue;
      const v = wxBySt.get(c.st);
      const opt = v.OPTISEN_ANTURIN_KELI1;
      if (opt && opt.value != null && nowMs - Date.parse(opt.measuredTime) <= (R.maxAgeMin || 90) * 60000) {
        const mtMs = Date.parse(opt.measuredTime);
        if (mtMs > latestLiveMs) latestLiveMs = mtMs;
        const cls = R.codes?.[Math.trunc(opt.value)] || null;
        const fr = pickVal(v, "KITKA1_LUKU");
        const ice = pickVal(v, "JÄÄN_MÄÄRÄ1"), snow = pickVal(v, "LUMEN_MÄÄRÄ1");
        c.mt = opt.measuredTime;
        c.cls = cls;
        c.friction = fr;
        c.water = pickVal(v, "VEDEN_MÄÄRÄ1");
        c.snow = snow;
        c.ice = ice;
        c.roadT = pickVal(v, "TIE_1");
        c.roadTr = pickVal(v, "TIE_1_DERIVAATTA");
        c.airT = pickVal(v, "ILMA");
        const visV = pickVal(v, "NÄKYVYYS_M") ?? pickVal(v, "NÄKYVYYS_DSC_1");
        const gustV = pickVal(v, "MAKSIMITUULI") ?? pickVal(v, "TUULEN_NOPEUS");
        c.vis = visV != null && visV < 1500 ? Math.round(visV) : null;
        c.gust = gustV != null && gustV >= 12 ? gustV : null;
        c.thin = Boolean((cls === "jää/kuura" || cls === "luminen") && fr != null && fr >= R.thinFriction && Math.max(ice || 0, snow || 0) < R.thinLayer);
      }
    }
  }
  app.updatedAt = latestLiveMs ? new Date(latestLiveMs).toISOString()
    : (app.fmiHistory.length ? app.fmiHistory[app.fmiHistory.length - 1].time : (camsJson.live || camsJson.run || null));
  renderUpdatedTime();

  const sensorMap = new Map();
  for (const s of dataJson.stations || []) {
    const vals = {};
    for (const sv of s.sensorValues || []) vals[sv.name] = sv.value;
    sensorMap.set(s.id, {
      flow1: Math.max(0, Number(vals.OHITUKSET_5MIN_LIUKUVA_SUUNTA1 ?? vals.OHITUKSET_60MIN_KIINTEA_SUUNTA1 ?? 0) || 0),
      flow2: Math.max(0, Number(vals.OHITUKSET_5MIN_LIUKUVA_SUUNTA2 ?? vals.OHITUKSET_60MIN_KIINTEA_SUUNTA2 ?? 0) || 0),
      speed1: Math.max(15, Number(vals.KESKINOPEUS_5MIN_LIUKUVA_SUUNTA1 ?? vals.KESKINOPEUS_60MIN_KIINTEA_SUUNTA1 ?? 80) || 80),
      speed2: Math.max(15, Number(vals.KESKINOPEUS_5MIN_LIUKUVA_SUUNTA2 ?? vals.KESKINOPEUS_60MIN_KIINTEA_SUUNTA2 ?? 80) || 80),
    });
  }

  const center = app.tile.center;
  for (const f of stJson.features || []) {
    const p = f.properties || {};
    if (p.collectionStatus !== "GATHERING") continue;
    const [lon, lat] = f.geometry.coordinates;
    const [x, z] = lonLatToLocal(lon, lat, center);
    const live = sensorMap.get(p.id) || { flow1: 0, flow2: 0, speed1: 80, speed2: 80 };
    const item = { id: p.id, name: p.names?.fi || p.name || `LAM ${p.id}`, lon, lat, x, z, ...live };
    app.lamStations.push(item);
    app.lamById.set(item.id, item);
  }

  app.allCameras = camsJson.cameras || [];
  const [south, west, north, east] = app.tile.bounds;
  const localCams = app.allCameras.filter(
    (c) => c.lat >= south && c.lat <= north && c.lon >= west && c.lon <= east
  );
  app.cameras = localCams;
  app.times = camsJson.times || [];

  const condCounts = {};
  app.camPoints = [];
  for (const c of localCams) {
    const cls = c.thin ? "ohut" : (c.cls || "none");
    const [x, z] = lonLatToLocal(c.lon, c.lat, center);
    if (cls !== "none") {
      condCounts[cls] = (condCounts[cls] || 0) + 1;
      app.camPoints.push({ x, z, cond: normCond(cls) });
    }

    const hexCol = CLS_COLOR[cls] || CLS_COLOR.none;
    const col = new THREE.Color(hexCol);
    // Use local neighborhood max terrainY so the camera base ring never sinks beneath a nearby road
    const ty = Math.max(
      getTerrainY(x, z),
      getTerrainY(x + 6, z), getTerrainY(x - 6, z),
      getTerrainY(x, z + 6), getTerrainY(x, z - 6)
    ) + 0.62;
    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4, 0.4, 24, 6),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.72 })
    );
    mast.position.set(x, ty + 12, z);
    scene.add(mast);

    // Crisp camera icon billboard badge (depthWrite: false prevents square cutout over streetlight pools!)
    const badge = new THREE.Sprite(new THREE.SpriteMaterial({
      map: createCameraIconTexture(hexCol),
      transparent: true,
      depthTest: true,
      depthWrite: false,
      alphaTest: 0.04,
    }));
    badge.position.set(x, ty + 27.5, z);
    badge.scale.set(16, 16, 1);
    badge.renderOrder = 10;
    scene.add(badge);
    app.beaconMeshes.push(badge);
    app.beaconCamMap.set(badge, c);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(4.2, 5.8, 20),
      new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, transparent: true, opacity: 0.5, depthWrite: false })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, ty + 0.08, z);
    ring.renderOrder = 5;
    scene.add(ring);
  }

  const dominant = Object.entries(condCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "kuiva";
  app.liveCondition = normCond(dominant);

  buildTrafficVehicles();
  buildVariableSignGantries(signsJson.features || []);
  buildMaintenanceTracks(maintJson.lines || []);
  buildTrafficMessages(trafficJson.messages || []);
  app.warnings = warnJson.warnings || [];
  renderWarnings(app.warnings);
  renderWorsening();
  renderFavCams();
  renderCameraCards();
  renderTimeline();
  applyAtmosphere();
  if (INIT_CAM_ID) {
    const initCam = app.cameras.find((c) => c.id === INIT_CAM_ID);
    if (initCam) openCameraCard(initCam);
  }
  const ld = $("d3-loading");
  if (ld) ld.classList.add("gone");
}

// ---- 1. Live Roadside Variable Signs (Digitraffic /api/variable-sign/v1/signs) ----
function findNearestHighwayYaw(x, z) {
  let bestD = Infinity, bestYaw = 0;
  for (const r of app.tile.roads || []) {
    if ((r.b ?? 0) < 0 || (!r.k.startsWith("motorway") && !r.k.startsWith("trunk") && !r.k.startsWith("primary"))) continue;
    const pts = r.p;
    for (let i = 0; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) * 0.5;
      const mz = (pts[i][1] + pts[i + 1][1]) * 0.5;
      const d = Math.hypot(mx - x, mz - z);
      if (d < bestD) {
        bestD = d;
        bestYaw = Math.atan2(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
      }
    }
  }
  return bestYaw;
}

function createVariableSignTexture(signs) {
  const info = signs.find((s) => s.type === "INFORMATION" && s.textRows && s.textRows.length);
  const spd = signs.find((s) => s.type === "SPEEDLIMIT" && s.displayValue);
  const warn = signs.find((s) => s.type === "WARNING");

  const isWide = Boolean(info) || Boolean(spd && warn);
  const c = document.createElement("canvas");
  c.width = isWide ? 512 : 256;
  c.height = isWide ? 210 : 256;
  const g = c.getContext("2d");

  // Dark anodized LED sign face with crisp outer border
  g.fillStyle = "#0b0e13";
  g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = "#4c586b";
  g.lineWidth = 8;
  g.strokeRect(4, 4, c.width - 8, c.height - 8);

  if (info) {
    // Glowing amber LED road-weather / temperature text board
    g.fillStyle = "#ffc444";
    g.textAlign = "center";
    g.textBaseline = "middle";
    const rows = info.textRows.slice(0, 2).map((r) => (r.text || "").trim()).filter(Boolean);
    const maxLen = Math.max(1, ...rows.map((r) => r.length));
    const fontSize = maxLen > 14 ? 36 : 46;
    g.font = `700 ${fontSize}px Geist, system-ui, sans-serif`;
    if (rows.length === 1) {
      g.fillText(rows[0], c.width * 0.5, c.height * 0.5, c.width - 36);
    } else if (rows.length >= 2) {
      g.fillText(rows[0], c.width * 0.5, c.height * 0.34, c.width - 36);
      g.fillText(rows[1], c.width * 0.5, c.height * 0.68, c.width - 36);
    }
  } else if (isWide) {
    // Speed limit + warning side by side
    if (spd) {
      const cx = 148, cy = c.height * 0.5;
      g.beginPath();
      g.arc(cx, cy, 68, 0, Math.PI * 2);
      g.fillStyle = "#111";
      g.fill();
      g.lineWidth = 14;
      g.strokeStyle = "#ff3b4e";
      g.stroke();
      g.fillStyle = "#ffffff";
      g.font = "700 60px Geist, system-ui, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(String(spd.displayValue), cx, cy + 3);
    }
    if (warn) {
      const wx = 364, cy = c.height * 0.5;
      g.beginPath();
      g.moveTo(wx, cy - 64);
      g.lineTo(wx + 66, cy + 56);
      g.lineTo(wx - 66, cy + 56);
      g.closePath();
      g.fillStyle = "#1a1400";
      g.fill();
      g.lineWidth = 12;
      g.strokeStyle = "#f5c518";
      g.stroke();
      g.fillStyle = "#f5c518";
      g.font = "700 62px Geist, system-ui, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("!", wx, cy + 20);
    }
  } else {
    // Single square roadside variable sign (speed limit OR warning)
    const cx = 128, cy = 128;
    if (spd) {
      g.beginPath();
      g.arc(cx, cy, 86, 0, Math.PI * 2);
      g.fillStyle = "#111";
      g.fill();
      g.lineWidth = 18;
      g.strokeStyle = "#ff3b4e";
      g.stroke();
      g.fillStyle = "#ffffff";
      g.font = "700 78px Geist, system-ui, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(String(spd.displayValue), cx, cy + 4);
    } else if (warn) {
      g.beginPath();
      g.moveTo(cx, 38);
      g.lineTo(cx + 84, 198);
      g.lineTo(cx - 84, 198);
      g.closePath();
      g.fillStyle = "#1a1400";
      g.fill();
      g.lineWidth = 14;
      g.strokeStyle = "#f5c518";
      g.stroke();
      g.fillStyle = "#f5c518";
      g.font = "700 76px Geist, system-ui, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("!", cx, 152);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return { tex, isWide, isInfo: Boolean(info) };
}

function buildVariableSignGantries(features) {
  const [south, west, north, east] = app.tile.bounds;
  const center = app.tile.center;
  const local = [];
  for (const f of features) {
    const [lon, lat] = f.geometry?.coordinates || [];
    if (lat < south || lat > north || lon < west || lon <= east && lon < west) continue;
    if (lon > east) continue;
    const p = f.properties || {};
    const hasContent = Boolean(p.displayValue) || (Array.isArray(p.textRows) && p.textRows.length > 0);
    if (!hasContent) continue; // skip blank/inactive signs
    const [x, z] = lonLatToLocal(lon, lat, center);
    local.push({ x, z, type: p.type, displayValue: p.displayValue, textRows: p.textRows || [], road: p.roadAddress || "" });
  }
  if (!local.length) return;

  // Cluster co-located roadside signs within 14 m onto one roadside stand
  const clusters = [];
  for (const s of local) {
    const hit = clusters.find((cl) => Math.hypot(cl.x - s.x, cl.z - s.z) < 14);
    if (hit) hit.signs.push(s);
    else clusters.push({ x: s.x, z: s.z, signs: [s] });
  }

  const group = new THREE.Group();
  const postMat = new THREE.MeshStandardMaterial({ color: 0x7c8798, roughness: 0.55, metalness: 0.6 });
  const cabinetMat = new THREE.MeshStandardMaterial({ color: 0x161b24, roughness: 0.7, metalness: 0.25 });

  for (let i = 0; i < clusters.length; i++) {
    const cl = clusters[i];
    const ty = getTerrainY(cl.x, cl.z);
    const yaw = findNearestHighwayYaw(cl.x, cl.z);
    const { tex, isWide, isInfo } = createVariableSignTexture(cl.signs);

    // Realistic roadside variable sign cabinet mounted cleanly ON TOP of slim posts (no beam across text!)
    const boardW = isInfo ? 5.6 : isWide ? 4.8 : 2.9;
    const boardH = isWide ? 2.3 : 2.9;
    const postH = 4.2;
    const boardY = postH + boardH * 0.5;

    const stand = new THREE.Group();
    stand.position.set(cl.x, ty, cl.z);
    stand.rotation.set(0, yaw, 0);

    // Slim galvanized roadside post(s) ending cleanly at the bottom of the sign cabinet
    if (isWide) {
      const postGeo = new THREE.CylinderGeometry(0.14, 0.16, postH, 6);
      const pL = new THREE.Mesh(postGeo, postMat);
      pL.position.set(-boardW * 0.34, postH * 0.5, 0);
      const pR = new THREE.Mesh(postGeo, postMat);
      pR.position.set(boardW * 0.34, postH * 0.5, 0);
      stand.add(pL, pR);
    } else {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, postH, 6), postMat);
      post.position.set(0, postH * 0.5, 0);
      stand.add(post);
    }

    // Dark aluminum cabinet housing
    const cabinet = new THREE.Mesh(new THREE.BoxGeometry(boardW, boardH, 0.32), cabinetMat);
    cabinet.position.set(0, boardY, 0);
    stand.add(cabinet);

    // Register sign cabinet for hover tooltip
    const infoSign = cl.signs.find((s) => s.type === "INFORMATION" && s.textRows && s.textRows.length);
    const spdSign = cl.signs.find((s) => s.type === "SPEEDLIMIT" && s.displayValue);
    const tipTxt = infoSign
      ? infoSign.textRows.slice(0, 2).map((r) => (r.text || "").trim()).filter(Boolean).join(" · ")
      : spdSign ? `${spdSign.displayValue} km/h` : "Opaste";
    app.signPickables.push(cabinet);
    app.signTipMap.set(cabinet, tipTxt);

    // Front & back glowing LED display faces cleanly proud of cabinet (±0.18 m)
    const faceGeo = new THREE.PlaneGeometry(boardW - 0.14, boardH - 0.14);
    const faceMat = new THREE.MeshBasicMaterial({ map: tex });
    const front = new THREE.Mesh(faceGeo, faceMat);
    front.position.set(0, boardY, 0.18);
    const back = new THREE.Mesh(faceGeo, faceMat);
    back.position.set(0, boardY, -0.18);
    back.rotation.y = Math.PI;
    stand.add(front, back);

    group.add(stand);
  }
  app.gantryGroup = group;
  scene.add(group);
}

// ---- 2. Road-Snapped Maintenance Overlay (Auraus / Suolaus / Hiekoitus from maintenance.json) ----
function ptSegDist2D(px, pz, ax, az, bx, bz) {
  const vx = bx - ax, vz = bz - az;
  const len2 = vx * vx + vz * vz;
  if (len2 < 1e-4) return Math.hypot(px - ax, pz - az);
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / len2));
  return Math.hypot(px - (ax + vx * t), pz - (az + vz * t));
}

function buildMaintenanceTracks(lines) {
  const [south, west, north, east] = app.tile.bounds;
  const center = app.tile.center;
  const MAINT_COLOR = { plow: 0x22d3ee, salt: 0xec4899, sand: 0xf59e0b };
  const segsByKind = { plow: [], salt: [], sand: [] };

  for (const item of lines) {
    if (!Array.isArray(item) || item.length < 2) continue;
    const [kind, coords] = item;
    const dst = segsByKind[kind];
    if (!dst || !Array.isArray(coords) || coords.length < 2) continue;
    const inBounds = coords.some(([lon, lat]) => lat >= south && lat <= north && lon >= west && lon <= east);
    if (!inBounds) continue;
    const localPts = coords.map(([lon, lat]) => lonLatToLocal(lon, lat, center));
    for (let i = 0; i < localPts.length - 1; i++) {
      const [ax, az] = localPts[i], [bx, bz] = localPts[i + 1];
      const len = Math.hypot(bx - ax, bz - az);
      if (len < 1) continue;
      dst.push({
        ax, az, bx, bz,
        dx: (bx - ax) / len, dz: (bz - az) / len,
        minX: Math.min(ax, bx) - 16, maxX: Math.max(ax, bx) + 16,
        minZ: Math.min(az, bz) - 16, maxZ: Math.max(az, bz) + 16,
      });
    }
  }

  const buckets = {
    plow: { pos: [], norm: [], idx: [], v: 0 },
    salt: { pos: [], norm: [], idx: [], v: 0 },
    sand: { pos: [], norm: [], idx: [], v: 0 },
  };
  const calcY = app.computeRoadElevations || ((pts) => pts.map(() => 0));
  const roadKinds = new Set(["motorway", "motorway_link", "trunk", "trunk_link", "primary", "primary_link", "secondary", "secondary_link"]);

  // Snap maintenance coverage cleanly onto actual OSM road segments so it never cuts across grass or medians
  for (const r of app.tile.roads || []) {
    if ((r.b ?? 0) < 0 || !roadKinds.has(r.k) || r.p.length < 2) continue;
    const halfW = (ROAD_WIDTH[r.k] || 8) * 0.46;
    const ys = calcY(r.p, r.b > 0, r.k);

    for (let i = 0; i < r.p.length - 1; i++) {
      const a = r.p[i], b = r.p[i + 1], ya = ys[i], yb = ys[i + 1];
      const segDx = b[0] - a[0], segDz = b[1] - a[1];
      const segLen = Math.hypot(segDx, segDz);
      if (segLen < 0.5) continue;
      const rdx = segDx / segLen, rdz = segDz / segLen;
      const nx = -rdz * halfW, nz = rdx * halfW;
      const steps = Math.max(1, Math.ceil(segLen / 16));

      for (let s = 0; s < steps; s++) {
        const t0 = s / steps, t1 = (s + 1) / steps;
        const x0 = a[0] + segDx * t0, z0 = a[1] + segDz * t0;
        const x1 = a[0] + segDx * t1, z1 = a[1] + segDz * t1;
        const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;

        // Check if this road sub-segment is covered by any maintenance track (within 11.5 m & aligned heading)
        for (const kind of ["salt", "plow", "sand"]) {
          const segs = segsByKind[kind];
          if (!segs.length) continue;
          let matched = false;
          for (let j = 0; j < segs.length; j++) {
            const ms = segs[j];
            if (mx < ms.minX || mx > ms.maxX || mz < ms.minZ || mz > ms.maxZ) continue;
            const align = Math.abs(rdx * ms.dx + rdz * ms.dz);
            if (align < 0.62) continue;
            if (ptSegDist2D(mx, mz, ms.ax, ms.az, ms.bx, ms.bz) < 11.5) {
              matched = true;
              break;
            }
          }
          if (!matched) continue;
          const bk = buckets[kind];
          const y0 = Math.max(getTerrainY(x0, z0), getTerrainY(x0 + nx, z0 + nz), getTerrainY(x0 - nx, z0 - nz)) + ya + (yb - ya) * t0 + 0.44;
          const y1 = Math.max(getTerrainY(x1, z1), getTerrainY(x1 + nx, z1 + nz), getTerrainY(x1 - nx, z1 - nz)) + ya + (yb - ya) * t1 + 0.44;
          bk.pos.push(x0 + nx, y0, z0 + nz, x0 - nx, y0, z0 - nz, x1 + nx, y1, z1 + nz, x1 - nx, y1, z1 - nz);
          for (let k = 0; k < 4; k++) bk.norm.push(0, 1, 0);
          bk.idx.push(bk.v, bk.v + 2, bk.v + 1, bk.v + 1, bk.v + 2, bk.v + 3);
          bk.v += 4;
        }
      }
    }
  }

  const group = new THREE.Group();
  let hasAny = false;
  for (const [kind, bk] of Object.entries(buckets)) {
    if (!bk.idx.length) continue;
    hasAny = true;
    const mat = new THREE.MeshBasicMaterial({
      color: MAINT_COLOR[kind],
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    });
    const m = new THREE.Mesh(makeMergedGeo(bk.pos, bk.norm, null, bk.idx), mat);
    m.renderOrder = 3;
    app.maintPickables.push(m);
    app.maintKindMap.set(m, kind);
    group.add(m);
  }
  if (hasAny) {
    group.visible = app.maintOn;
    app.maintGroup = group;
    scene.add(group);
    $("maint-key").hidden = !app.maintOn;
  }
}

// ---- 3. Roadworks & Traffic Incidents (traffic.json) ----
function createWorkIconTexture() {
  const c = document.createElement("canvas");
  c.width = 128; c.height = 128;
  const g = c.getContext("2d");
  g.beginPath();
  g.arc(64, 64, 52, 0, Math.PI * 2);
  g.fillStyle = "rgba(18, 14, 8, 0.94)";
  g.fill();
  g.lineWidth = 10;
  g.strokeStyle = "#f59e0b";
  g.stroke();
  // Warning triangle inside
  g.beginPath();
  g.moveTo(64, 30); g.lineTo(94, 88); g.lineTo(34, 88); g.closePath();
  g.fillStyle = "#f59e0b";
  g.fill();
  g.fillStyle = "#120e08";
  g.font = "800 36px Geist, system-ui, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("!", 64, 70);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildTrafficMessages(messages) {
  const [south, west, north, east] = app.tile.bounds;
  const center = app.tile.center;
  const local = messages.filter((m) => m.lat >= south && m.lat <= north && m.lon >= west && m.lon <= east);
  if (!local.length) return;

  const group = new THREE.Group();
  const tex = createWorkIconTexture();
  for (const m of local) {
    const [x, z] = lonLatToLocal(m.lon, m.lat, center);
    const ty = getTerrainY(x, z);
    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.35, 18, 6),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.72 })
    );
    mast.position.set(x, ty + 9, z);
    group.add(mast);

    const badge = new THREE.Sprite(new THREE.SpriteMaterial({
      map: tex, transparent: true, depthTest: true, depthWrite: false, alphaTest: 0.04,
    }));
    badge.position.set(x, ty + 20, z);
    badge.scale.set(14, 14, 1);
    badge.renderOrder = 9;
    group.add(badge);
    app.workMeshes.push(badge);
    app.workMsgMap.set(badge, m);
  }
  group.visible = app.worksOn;
  app.worksGroup = group;
  scene.add(group);
}

function openWorkCard(m) {
  app.openCam = null;
  const p = $("panel");
  const title = m.t?.fi || "Liikennetiedote";
  const desc = m.d?.fi || "";
  p.innerHTML = `
    <div class="status" style="--c:var(--warn)">
      <div>
        <b>${m.type === "work" ? "Tietyö" : "Liikennetiedote"}</b>
        <small><span>${ICONS.clock}Fintraffic</span></small>
      </div>
      <div class="status-acts">
        <button type="button" class="sharebtn" id="panel-eye" aria-label="${escHtml(L.camEye)}" title="${escHtml(L.camEye)}">${ICONS.eye}</button>
        <button type="button" class="sharebtn" id="panel-share" aria-label="${escHtml(L.shareCam)}" title="${escHtml(L.shareCam)}">${ICONS.link}</button>
        <button type="button" class="favbtn" id="panel-fav" aria-pressed="${isFavCam(cam.id)}" aria-label="${escHtml(isFavCam(cam.id) ? L.favRem : L.favAdd)}" title="${escHtml(isFavCam(cam.id) ? L.favRem : L.favAdd)}">${ICONS.star}</button>
        <button type="button" class="x" id="panel-close" aria-label="Sulje">${CLOSE_SVG}</button>
      </div>
    </div>
    <div class="scroll">
      <div class="place"><h2>${title}</h2></div>
      ${desc ? `<div class="empty">${desc}</div>` : ""}
    </div>
  `;
  $("panel-close").addEventListener("click", closeCameraPanel);
  $("panel-eye")?.addEventListener("click", () => {
    const yaw = findNearestHighwayYaw(x, z);
    camState.targetTx = x + Math.sin(yaw) * 40;
    camState.targetTz = z + Math.cos(yaw) * 40;
    camState.targetTheta = yaw + Math.PI;
    camState.targetDist = 36;
    camState.targetPhi = 1.38;
  });
  $("panel-share")?.addEventListener("click", (e) => {
    const b = e.currentTarget;
    navigator.clipboard?.writeText(location.href).catch(() => {});
    b.dataset.copied = "true";
    setTimeout(() => { delete b.dataset.copied; }, 1400);
  });
  $("panel-fav")?.addEventListener("click", (e) => {
    const b = e.currentTarget;
    toggleFavCam(cam.id);
    const on = isFavCam(cam.id);
    b.setAttribute("aria-pressed", String(on));
    const lbl = on ? T().favRem : T().favAdd;
    b.setAttribute("aria-label", lbl);
    b.title = lbl;
  });
  p.inert = false;
  p.classList.add("on");
}

// ---- 4. Header Timestamp, Getting Slippery (Liukastumassa) & FMI Traffic Weather Warnings ----
function renderUpdatedTime() {
  const el = $("d3-updated");
  if (!el || !app.updatedAt) return;
  const d = new Date(app.updatedAt);
  const L = T();
  el.textContent = d.toLocaleString(L.locale, { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" });
  el.dateTime = app.updatedAt;
}

const WORSE_ORDER = ["jää/kuura", "luminen", "ohut", "märkä", "kostea", "kuiva", "none"];
const WORSE_SLIP = ["jää/kuura", "luminen"];

function histClsAt(c, i) {
  const x = c.h ? c.h[i] : -1;
  if (x < 0 || !app.classes[x]) return "none";
  return c.th && c.th.includes(i) ? "ohut" : app.classes[x];
}

function computeWorsening() {
  const out = [];
  for (const c of app.allCameras || []) {
    if (!c.h) continue;
    const f = c.hf || [];
    const cur = histClsAt(c, 24);
    const isWorse = (a, b) => WORSE_ORDER.indexOf(a) < WORSE_ORDER.indexOf(b);
    let since = null, reason = null;
    if (WORSE_SLIP.includes(cur)) {
      for (let i = 23; i >= 18; i--) {
        const k = histClsAt(c, i);
        if (k !== "none" && isWorse(cur, k)) {
          since = 24 - (i + 1);
          reason = { from: k, to: cur };
          break;
        }
      }
    }
    if (!reason && f[24] != null && f[24] < 0.5) {
      const prev = f.slice(18, 24).filter((x) => x != null);
      const mx = prev.length ? Math.max(...prev) : null;
      if (mx != null && mx - f[24] >= 0.25) {
        since = 24 - (18 + f.slice(18, 24).indexOf(mx)) - 1;
        reason = { drop: [mx, f[24]], to: cur };
      }
    }
    if (reason) out.push({ c, since: Math.max(0, since), reason });
  }
  return out.sort((a, b) => (WORSE_ORDER.indexOf(a.reason.to) - WORSE_ORDER.indexOf(b.reason.to)) || (a.since - b.since));
}

function renderWorsening() {
  const bd = $("d3-worse-n"), body = $("d3-worse-body");
  if (!bd || !body) return;
  const list = computeWorsening();
  const L = T();
  bd.hidden = !list.length;
  bd.textContent = list.length ? String(list.length) : "";
  if (!list.length) {
    body.innerHTML = `<p class="blank">${escHtml(L.noWorse)}</p>`;
    return;
  }
  const localIds = new Set((app.cameras || []).map((c) => c.id));
  const sorted = [...list].sort((a, b) => (localIds.has(b.c.id) ? 1 : 0) - (localIds.has(a.c.id) ? 1 : 0));
  body.innerHTML = `<ul class="list d3-camlist">${sorted.slice(0, 12).map(({ c, since, reason }) => {
    const to = reason.to;
    const isLocal = localIds.has(c.id);
    const title = (c.names && (c.names[LANG] || c.names.fi)) || c.name || c.id;
    const what = reason.drop
      ? L.frictionDrop(fmtFi(reason.drop[0], 2), fmtFi(reason.drop[1], 2))
      : `${L.cls[reason.from] || reason.from} → ${L.cls[to] || to}`;
    const right = isLocal ? L.ago(since) : `${L.ago(since)} · ${L.map2d}`;
    return `<li><button type="button" class="item" data-worse-id="${escHtml(c.id)}">
      <span class="sw" style="background:${CLS_COLOR[to] || CLS_COLOR.none}"></span>
      <div><b>${escHtml(title)}</b><small>${escHtml(what)}</small></div>
      <span class="ago">${escHtml(right)}</span>
    </button></li>`;
  }).join("")}</ul>`;
  body.querySelectorAll("button[data-worse-id]").forEach((b) => {
    b.onclick = () => {
      const id = b.dataset.worseId;
      const localCam = (app.cameras || []).find((c) => c.id === id);
      if (localCam) {
        if (window.innerWidth <= 720) {
          const key = $("key");
          if (key && !key.classList.contains("collapsed")) {
            key.classList.add("collapsed");
            $("d3-fold")?.setAttribute("aria-expanded", "false");
          }
        }
        openCameraCard(localCam);
      } else {
        location.href = `../?view=2d&cam=${encodeURIComponent(id)}&lang=${encodeURIComponent(LANG)}`;
      }
    };
  });
}

function fmtWarnTime(iso) {
  return new Date(iso).toLocaleString(T().locale, { weekday: "short", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" });
}

function openWarnCard(w) {
  app.openCam = null;
  syncUrl();
  renderCameraCards();
  const L = T();
  const now = Date.now();
  const on = new Date(w.onset).getTime() <= now;
  const title = (w.headline && (w.headline[LANG] || w.headline.fi)) || L.warnings;
  const desc = (w.description && (w.description[LANG] || w.description.fi)) || "";
  const p = $("panel");
  p.innerHTML = `
    <div class="status" style="--c:var(--warn)">
      <div>
        <b>${escHtml(on ? L.inForce : L.upcoming)}</b>
        <small><span>${ICONS.clock}<span class="num">${escHtml(fmtWarnTime(w.onset))} – ${escHtml(fmtWarnTime(w.expires))}</span></span></small>
      </div>
      <div class="status-acts">
        <button type="button" class="sharebtn" id="panel-eye" aria-label="${escHtml(L.camEye)}" title="${escHtml(L.camEye)}">${ICONS.eye}</button>
        <button type="button" class="sharebtn" id="panel-share" aria-label="${escHtml(L.shareCam)}" title="${escHtml(L.shareCam)}">${ICONS.link}</button>
        <button type="button" class="favbtn" id="panel-fav" aria-pressed="${isFavCam(cam.id)}" aria-label="${escHtml(isFavCam(cam.id) ? L.favRem : L.favAdd)}" title="${escHtml(isFavCam(cam.id) ? L.favRem : L.favAdd)}">${ICONS.star}</button>
        <button type="button" class="x" id="panel-close" aria-label="Sulje">${CLOSE_SVG}</button>
      </div>
    </div>
    <div class="scroll">
      <div class="place"><h2>${escHtml(title)}</h2></div>
      <div class="wpanel">
        <p>${escHtml(desc)}</p>
        <p class="src">${escHtml(L.warnSrc)}</p>
      </div>
    </div>
  `;
  $("panel-close").addEventListener("click", closeCameraPanel);
  $("panel-eye")?.addEventListener("click", () => {
    const yaw = findNearestHighwayYaw(x, z);
    camState.targetTx = x + Math.sin(yaw) * 40;
    camState.targetTz = z + Math.cos(yaw) * 40;
    camState.targetTheta = yaw + Math.PI;
    camState.targetDist = 36;
    camState.targetPhi = 1.38;
  });
  $("panel-share")?.addEventListener("click", (e) => {
    const b = e.currentTarget;
    navigator.clipboard?.writeText(location.href).catch(() => {});
    b.dataset.copied = "true";
    setTimeout(() => { delete b.dataset.copied; }, 1400);
  });
  $("panel-fav")?.addEventListener("click", (e) => {
    const b = e.currentTarget;
    toggleFavCam(cam.id);
    const on = isFavCam(cam.id);
    b.setAttribute("aria-pressed", String(on));
    const lbl = on ? T().favRem : T().favAdd;
    b.setAttribute("aria-label", lbl);
    b.title = lbl;
  });
  p.inert = false;
  p.classList.add("on");
}

function renderWarnings(warnings) {
  const cnt = $("d3-warn-n"), body = $("d3-warn-body");
  if (!cnt || !body) return;
  const L = T();
  const now = Date.now();
  const list = (warnings || []).filter((w) => new Date(w.expires).getTime() > now)
    .sort((a, b) => new Date(a.onset) - new Date(b.onset));
  cnt.textContent = String(list.length);
  if (!list.length) {
    body.innerHTML = `<p class="note" style="padding:4px 4px 6px">${escHtml(L.noWarnings)}</p>`;
    return;
  }
  body.innerHTML = list.map((w, i) => {
    const on = new Date(w.onset).getTime() <= now;
    const h = (w.headline && (w.headline[LANG] || w.headline.fi)) || "";
    const colon = h.indexOf(":");
    const area = (colon > 0 ? h.slice(colon + 1) : h).replace(/,\s*[^,]*\d[.:]\d\d.*$/, "").trim() || h;
    const rawDesc = ((w.description && (w.description[LANG] || w.description.fi)) || "").replace(/^[^:]{0,30}:\s*/, "");
    const first = rawDesc.split(/(?<=\.)\s/)[0];
    const hz = first.length > 105 ? first.slice(0, 102).replace(/\s\S*$/, "") + "…" : first;
    return `<button type="button" class="warn${on ? " now" : ""}" data-wi="${i}">
      <b data-st="${escHtml(on ? L.inForce : L.upcoming)}">${escHtml(area)}</b>
      ${hz ? `<span class="hz">${escHtml(hz)}</span>` : ""}
      <span class="num">${escHtml(fmtWarnTime(w.onset))} – ${escHtml(fmtWarnTime(w.expires))}</span>
    </button>`;
  }).join("");
  body.querySelectorAll("button[data-wi]").forEach((b) => {
    b.onclick = () => openWarnCard(list[Number(b.dataset.wi)]);
  });
}

// ---- Chain Connected OSM Ways into Continuous Routes + Realistic LAM Traffic ----
function chainRoadSegments(rawRoads) {
  const calcY = app.computeRoadElevations || ((pts) => pts.map(() => 0));
  const pool = rawRoads
    .filter((r) => (r.b ?? 0) >= 0 && r.p.length >= 2 && (r.k === "motorway" || r.k === "trunk" || r.k === "primary" || r.k === "secondary"))
    .map((r) => {
      const ys = calcY(r.p, r.b > 0, r.k);
      // Subdivide long route edges so cars stay cleanly on top of terrain crests too
      const subPts = [];
      const halfW = (ROAD_WIDTH[r.k] || 9) * 0.5;
      for (let i = 0; i < r.p.length - 1; i++) {
        const a = r.p[i], b = r.p[i + 1], ya = ys[i], yb = ys[i + 1];
        const dx = b[0] - a[0], dz = b[1] - a[1];
        const d = Math.hypot(dx, dz) || 1;
        const nx = (-dz / d) * halfW, nz = (dx / d) * halfW;
        const steps = Math.max(1, Math.ceil(d / 16));
        for (let s = 0; s < steps; s++) {
          const t = s / steps;
          const px = a[0] + dx * t, pz = a[1] + dz * t;
          const tyMax = Math.max(getTerrainY(px, pz), getTerrainY(px + nx, pz + nz), getTerrainY(px - nx, pz - nz));
          subPts.push([px, pz, tyMax + 0.34 + ya + (yb - ya) * t]);
        }
      }
      const last = r.p[r.p.length - 1];
      subPts.push([last[0], last[1], getTerrainY(last[0], last[1]) + 0.34 + ys[ys.length - 1]]);
      return { pts: subPts, k: r.k, o: !!r.o, used: false };
    });

  const chains = [];
  for (const seg of pool) {
    if (seg.used) continue;
    seg.used = true;
    const pts = [...seg.pts];

    // Extend forward while matching end->start of same road class
    let extended = true;
    while (extended) {
      extended = false;
      const tail = pts[pts.length - 1];
      const prev = pts[pts.length - 2];
      const h1x = tail[0] - prev[0], h1z = tail[1] - prev[1];
      const h1l = Math.hypot(h1x, h1z) || 1;

      for (const cand of pool) {
        if (cand.used || cand.k !== seg.k || cand.o !== seg.o) continue;
        const head = cand.pts[0];
        if (Math.hypot(head[0] - tail[0], head[1] - tail[1]) < 2.0) {
          const next = cand.pts[1];
          const h2x = next[0] - head[0], h2z = next[1] - head[1];
          const h2l = Math.hypot(h2x, h2z) || 1;
          const dot = (h1x * h2x + h1z * h2z) / (h1l * h2l);
          if (dot > 0.72) {
            cand.used = true;
            for (let i = 1; i < cand.pts.length; i++) pts.push(cand.pts[i]);
            extended = true;
            break;
          }
        }
      }
    }
    chains.push({ pts, k: seg.k, o: seg.o });
  }
  return chains;
}

function buildTrafficVehicles() {
  const chains = chainRoadSegments(app.tile.roads || []);
  const routes = [];

  for (const ch of chains) {
    const pts = ch.pts;
    const cum = [0];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      cum.push(total);
    }
    if (total < 120) continue; // skip tiny disconnected stubs
    const mid = pts[Math.floor(pts.length / 2)];
    const lam = findNearestLamLocal(mid[0], mid[1]);
    if (!lam) continue;

    const isMainHw = ch.k === "motorway" || ch.k === "trunk";
    const totalFlow = lam.flow1 + lam.flow2;
    const avgSpeed = (lam.speed1 + lam.speed2) * 0.5;
    let flow1 = 0, flow2 = 0;
    if (ch.o) {
      const share = isMainHw ? 0.5 : ch.k === "primary" ? 0.22 : 0.08;
      flow1 = totalFlow * share;
    } else {
      const share = isMainHw ? 0.5 : ch.k === "primary" ? 0.18 : 0.07;
      flow1 = lam.flow1 * share;
      flow2 = lam.flow2 * share;
    }

    // Cap speeds realistically by road class while preserving live LAM congestion slowdowns!
    const roadSpeedCap = ch.k === "motorway" ? 110 : ch.k === "trunk" ? 85 : ch.k === "primary" ? 55 : 40;
    const spd1 = Math.min(lam.speed1 || avgSpeed, roadSpeedCap);
    const spd2 = Math.min(lam.speed2 || avgSpeed, roadSpeedCap);

    routes.push({
      pts, cum, len: total, oneway: ch.o,
      laneOffset: ch.o ? 0 : (isMainHw ? 3.2 : 2.1),
      flow1, flow2,
      speed1: spd1,
      speed2: spd2,
      congested1: isMainHw ? spd1 < 50 : spd1 < 30,
      congested2: isMainHw ? spd2 < 50 : spd2 < 30,
      cars1: [],
      cars2: [],
    });
  }

  app.routes = routes;
  app.vehicles = [];
  let carry1 = 0, carry2 = 0;

  for (const rt of routes) {
    carry1 += rt.len * (rt.flow1 / (rt.speed1 * 1000));
    carry2 += rt.len * (rt.flow2 / (rt.speed2 * 1000));
    const c1 = Math.floor(carry1);
    const c2 = Math.floor(carry2);
    carry1 -= c1;
    carry2 -= c2;

    // Evenly spaced initial placement with gentle jitter so cars never spawn overlapping
    for (let i = 0; i < c1; i++) {
      const v = {
        rt, dir: 1,
        dist: ((i + 0.15 + Math.random() * 0.7) / Math.max(1, c1)) * rt.len,
        baseSpeed: (rt.speed1 / 3.6) * (0.92 + Math.random() * 0.16),
        speed: rt.speed1 / 3.6,
        slow: rt.congested1,
        braking: rt.congested1,
      };
      rt.cars1.push(v);
      app.vehicles.push(v);
    }
    for (let i = 0; i < c2; i++) {
      const v = {
        rt, dir: -1,
        dist: ((i + 0.15 + Math.random() * 0.7) / Math.max(1, c2)) * rt.len,
        baseSpeed: (rt.speed2 / 3.6) * (0.92 + Math.random() * 0.16),
        speed: rt.speed2 / 3.6,
        slow: rt.congested2,
        braking: rt.congested2,
      };
      rt.cars2.push(v);
      app.vehicles.push(v);
    }
  }

  const count = app.vehicles.length;
  $("st-cars").textContent = String(count);
  if (!count) return;

  // 4 distinct Nordic vehicle silhouettes (sedan, van/SUV, HSL-style bus, semi-truck)
  // Body parts use white (0xffffff) so instanceColor tints the paint, while cabin glass stays dark (0x141922)!
  function makeSedanGeo() {
    const base = new THREE.BoxGeometry(1.85, 0.78, 4.4);
    base.translate(0, 0.56, 0);
    const cabin = new THREE.BoxGeometry(1.62, 0.56, 2.25);
    cabin.translate(0, 1.18, -0.2);
    const roof = new THREE.BoxGeometry(1.56, 0.14, 1.9);
    roof.translate(0, 1.48, -0.22);
    return mergeColoredGeos([
      { geo: base, color: 0xffffff },
      { geo: cabin, color: 0x161c26 },
      { geo: roof, color: 0xf0f4f8 },
    ]);
  }
  function makeVanGeo() {
    const base = new THREE.BoxGeometry(2.0, 1.75, 5.1);
    base.translate(0, 1.05, 0);
    const glass = new THREE.BoxGeometry(2.04, 0.55, 1.5);
    glass.translate(0, 1.45, 1.45);
    return mergeColoredGeos([
      { geo: base, color: 0xffffff },
      { geo: glass, color: 0x161c26 },
    ]);
  }
  function makeBusGeo() {
    const body = new THREE.BoxGeometry(2.45, 2.7, 11.4);
    body.translate(0, 1.55, 0);
    const winBand = new THREE.BoxGeometry(2.5, 0.95, 10.4);
    winBand.translate(0, 2.05, 0.1);
    return mergeColoredGeos([
      { geo: body, color: 0xffffff },
      { geo: winBand, color: 0x1a2433 },
    ]);
  }
  function makeTruckGeo() {
    const cab = new THREE.BoxGeometry(2.4, 2.6, 2.8);
    cab.translate(0, 1.5, 4.8);
    const cabGlass = new THREE.BoxGeometry(2.44, 0.75, 1.1);
    cabGlass.translate(0, 2.1, 5.5);
    const trailer = new THREE.BoxGeometry(2.5, 3.1, 9.8);
    trailer.translate(0, 1.85, -1.8);
    return mergeColoredGeos([
      { geo: cab, color: 0xffffff },
      { geo: cabGlass, color: 0x161c26 },
      { geo: trailer, color: 0xdce3ed },
    ]);
  }

  // Realistic Finnish road palette (muted metallic/Nordic tones + HSL bus blue/orange)
  const CAR_COLORS = [0xd8dde6, 0xa8b2c0, 0x5c6675, 0x384150, 0x2d5585, 0x8f2d38, 0x3b5949, 0x85705a, 0xc2c9d4, 0x454f5e];
  const VAN_COLORS = [0xe2e6ec, 0xb6c0cc, 0x3d4756, 0x2e527a, 0x7d353b];
  const BUS_COLORS = [0x1c75c4, 0x1c75c4, 0x1c75c4, 0xd96b27]; // HSL blue & trunk-line orange
  const TRUCK_COLORS = [0xc93b3b, 0x2a5a94, 0xdce2ea, 0x3e6b4f, 0xd48e2a];

  const buckets = { sedan: [], van: [], bus: [], truck: [] };
  const halfLenMap = { sedan: 2.25, van: 2.6, bus: 5.75, truck: 6.25 };

  // Realistic Finnish highway diurnal traffic curve (hours 0..23, normalized to peak = 1.0)
  const DIURNAL_TRAFFIC = [
    0.14, 0.09, 0.07, 0.06, 0.10, 0.24,
    0.58, 0.95, 1.00, 0.78, 0.72, 0.76,
    0.80, 0.82, 0.88, 0.98, 1.05, 0.92,
    0.72, 0.56, 0.44, 0.34, 0.24, 0.17,
  ];
  function updateTrafficForHour() {
    if (app.slot >= 24) {
      app.trafficRatio = 1.0;
      app.trafficSpeedMul = 1.0;
    } else {
      const nowH = new Date().getHours();
      const targetH = getActiveDate().getHours();
      const base = Math.max(0.2, DIURNAL_TRAFFIC[nowH]);
      app.trafficRatio = Math.max(0.06, Math.min(1.0, DIURNAL_TRAFFIC[targetH] / base));
      // Slightly faster free-flow at quiet night, slightly slower at peak rush
      app.trafficSpeedMul = DIURNAL_TRAFFIC[targetH] < 0.25 ? 1.12 : DIURNAL_TRAFFIC[targetH] > 0.9 ? 0.9 : 1.0;
    }
    if (app.vehicles.length) {
      let active = 0;
      for (let i = 0; i < app.vehicles.length; i++) {
        if (app.vehicles[i].activityRank <= app.trafficRatio) active++;
      }
      $("st-cars").textContent = String(active);
    }
  }
  app.updateTrafficForHour = updateTrafficForHour;

  for (let i = 0; i < count; i++) {
    const r = Math.random();
    const type = r < 0.73 ? "sedan" : r < 0.88 ? "van" : r < 0.94 ? "bus" : "truck";
    const v = app.vehicles[i];
    v.type = type;
    v.halfLen = halfLenMap[type];
    v.activityRank = Math.random();
    v.bucketIdx = buckets[type].length;
    buckets[type].push(v);
  }

  const defs = [
    { key: "sedan", geo: makeSedanGeo(), palette: CAR_COLORS },
    { key: "van", geo: makeVanGeo(), palette: VAN_COLORS },
    { key: "bus", geo: makeBusGeo(), palette: BUS_COLORS },
    { key: "truck", geo: makeTruckGeo(), palette: TRUCK_COLORS },
  ];

  app.carBodyMeshes = [];
  const cTmp = new THREE.Color();
  for (const def of defs) {
    const list = buckets[def.key];
    if (!list.length) continue;
    const mesh = new THREE.InstancedMesh(def.geo, mats.carBody, list.length);
    for (let i = 0; i < list.length; i++) {
      const hex = def.palette[Math.floor(Math.random() * def.palette.length)];
      mesh.setColorAt(i, cTmp.setHex(hex));
      list[i].bodyMesh = mesh;
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    scene.add(mesh);
    app.carBodyMeshes.push(mesh);
  }
  app.carBodyMesh = app.carBodyMeshes[0] || null;

  const headGeo = new THREE.BoxGeometry(1.55, 0.34, 0.35);
  const tailGeo = new THREE.BoxGeometry(1.55, 0.30, 0.32);

  app.headlightMesh = new THREE.InstancedMesh(headGeo, mats.headlight, count);
  app.taillightMesh = new THREE.InstancedMesh(tailGeo, mats.taillight, count);

  const warmWhite = new THREE.Color(0xfff4d6);
  const amber = new THREE.Color(0xff9f1c);
  for (let i = 0; i < count; i++) {
    app.headlightMesh.setColorAt(i, app.vehicles[i].slow ? amber : warmWhite);
  }
  if (app.headlightMesh.instanceColor) app.headlightMesh.instanceColor.needsUpdate = true;

  scene.add(app.headlightMesh);
  scene.add(app.taillightMesh);
}

function sampleRoad(rt, dist) {
  const cum = rt.cum;
  let lo = 0, hi = cum.length - 2;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (cum[mid] <= dist) lo = mid; else hi = mid - 1;
  }
  const segLen = cum[lo + 1] - cum[lo];
  const t = segLen > 0 ? (dist - cum[lo]) / segLen : 0;
  const a = rt.pts[lo], b = rt.pts[lo + 1];
  const dx = b[0] - a[0], dz = b[1] - a[1];
  const l = Math.hypot(dx, dz) || 1;
  const y = (a[2] || 0) + ((b[2] || 0) - (a[2] || 0)) * t;
  const ty = ((b[2] || 0) - (a[2] || 0)) / l;
  return { x: a[0] + dx * t, y, z: a[1] + dz * t, tx: dx / l, tz: dz / l, ty };
}

// ---- Authentic Finnish Seasonal Daylight, Sky Gradient & Weather Atmosphere ----
const SKY_PRESETS = {
  summer: {
    dawn:  { top: 0x3f7ec2, hor: 0xf4c89e, hemi: 0xdceeff, gnd: 0x5c685e, hI: 1.25, dir: 0xffd9a8, dI: 1.25, sun: [1300, 520, 420], win: 0.04, lamp: 0.0 },
    day:   { top: 0x2b74cc, hor: 0x9ec8f0, hemi: 0xeaf4ff, gnd: 0x566958, hI: 1.38, dir: 0xfff8eb, dI: 1.48, sun: [-420, 1180, 650], win: 0.0,  lamp: 0.0 },
    dusk:  { top: 0x2f5a9e, hor: 0xf09f6d, hemi: 0xffd7b8, gnd: 0x4b544c, hI: 1.12, dir: 0xffa45c, dI: 1.28, sun: [-1550, 320, -340], win: 0.14, lamp: 0.10 },
    night: { top: 0x16294a, hor: 0x3b587d, hemi: 0x8fb0dc, gnd: 0x2e3b48, hI: 0.98, dir: 0x9ec0eb, dI: 0.72, sun: null, win: 0.42, lamp: 0.45 }, // valoisa kesäyö!
  },
  spring: {
    dawn:  { top: 0x375f9c, hor: 0xe6b49c, hemi: 0xffdfc8, gnd: 0x4a5258, hI: 1.12, dir: 0xffc694, dI: 1.22, sun: [1450, 380, 320], win: 0.15, lamp: 0.15 },
    day:   { top: 0x4282c8, hor: 0xb2d2ec, hemi: 0xe6f0fa, gnd: 0x525e56, hI: 1.30, dir: 0xfff6e5, dI: 1.40, sun: [-480, 980, 620], win: 0.02, lamp: 0.0 },
    dusk:  { top: 0x284375, hor: 0xd98c72, hemi: 0xe8b9a6, gnd: 0x383e48, hI: 0.96, dir: 0xff9a68, dI: 1.05, sun: [-1600, 240, -300], win: 0.42, lamp: 0.42 },
    night: { top: 0x0e182c, hor: 0x21324d, hemi: 0x86a4d4, gnd: 0x263040, hI: 0.98, dir: 0xc2d8ff, dI: 0.85, sun: null, win: 0.76, lamp: 0.74 },
  },
  autumn: {
    dawn:  { top: 0x343f59, hor: 0xb88673, hemi: 0xe0bca8, gnd: 0x3b3834, hI: 0.98, dir: 0xffae78, dI: 1.12, sun: [1550, 260, 280], win: 0.35, lamp: 0.35 },
    day:   { top: 0x556f8f, hor: 0xa2b0bf, hemi: 0xd8e2ed, gnd: 0x524c42, hI: 1.18, dir: 0xffecd2, dI: 1.22, sun: [-520, 740, 600], win: 0.08, lamp: 0.0 },
    dusk:  { top: 0x1e2640, hor: 0x9c5a4e, hemi: 0xc4958c, gnd: 0x2c292b, hI: 0.86, dir: 0xff8252, dI: 0.96, sun: [-1650, 190, -280], win: 0.68, lamp: 0.62 },
    night: { top: 0x0b101c, hor: 0x182133, hemi: 0x7f9bc9, gnd: 0x252b38, hI: 0.98, dir: 0xc4d8ff, dI: 0.88, sun: null, win: 0.85, lamp: 0.82 },
  },
  winter: {
    dawn:  { top: 0x253252, hor: 0x8c7084, hemi: 0xb8b2d4, gnd: 0x3a424d, hI: 0.94, dir: 0xffb38e, dI: 1.05, sun: [1650, 180, 320], win: 0.45, lamp: 0.52 }, // sininen hetki
    day:   { top: 0x3b72b8, hor: 0xa6c8e8, hemi: 0xe6f0fc, gnd: 0x526152, hI: 1.28, dir: 0xfff3de, dI: 1.38, sun: [-560, 560, 740], win: 0.02, lamp: 0.0 }, // kirkas talvipäivä
    dusk:  { top: 0x162038, hor: 0x424a6e, hemi: 0x8498c9, gnd: 0x293245, hI: 0.88, dir: 0xd48e7e, dI: 0.85, sun: null, win: 0.78, lamp: 0.74 },
    night: { top: 0x0a0f1a, hor: 0x182236, hemi: 0x8ca8d4, gnd: 0x2a3345, hI: 1.05, dir: 0xd0e2ff, dI: 0.95, sun: null, win: 0.85, lamp: 0.84 },
  },
};

function lerpHex(a, b, f) {
  return new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, f))).getHex();
}

function updateCameraPointsForSlot() {
  const condCounts = {};
  app.camPoints = [];
  const center = app.tile?.center;
  if (!center) return;
  for (const c of app.cameras) {
    let cls = c.thin ? "ohut" : (c.cls || "none");
    if (app.slot < 24 && Array.isArray(c.h) && c.h[app.slot] !== undefined) {
      const idx = c.h[app.slot];
      cls = idx >= 0 && app.classes[idx] ? app.classes[idx] : "none";
    }
    const [x, z] = lonLatToLocal(c.lon, c.lat, center);
    if (cls !== "none") {
      condCounts[cls] = (condCounts[cls] || 0) + 1;
      app.camPoints.push({ x, z, cond: normCond(cls) });
    }
  }
  const dominant = Object.entries(condCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "kuiva";
  app.liveCondition = normCond(dominant);
}

function getForecastAt(ms) {
  if (!app.fmiForecast.length) return null;
  let best = app.fmiForecast[0], bestD = Infinity;
  for (const r of app.fmiForecast) {
    const d = Math.abs(r.ms - ms);
    if (d < bestD) { bestD = d; best = r; }
  }
  return best;
}

function applyAtmosphere() {
  updateCameraPointsForSlot();
  const activeDate = getActiveDate();
  const isForecast = app.slot > 24;
  const fmi = isForecast ? null : getActiveFmi();
  const fc = isForecast ? getForecastAt(activeDate.getTime()) : null;
  const solar = computeSolarPosition(activeDate);

  const mode = app.weatherMode;
  const s = getActiveSeason();
  const t = getEffectiveTimeBucket();

  // Automatic ground snow cover from FMI observations (or predicted condition in +1..+6 h forecast)
  const lastObs = app.fmiHistory.length ? app.fmiHistory[app.fmiHistory.length - 1] : null;
  const fmiSnowCm = (fmi?.snow_aws ?? lastObs?.snow_aws ?? 0);
  const fmiRainMm = isForecast ? (fc?.precip1h ?? 0) : (fmi?.ri_10min ?? 0);
  const fmiTemp = isForecast ? (fc?.t2m ?? lastObs?.t2m ?? null) : (fmi?.t2m ?? null);

  // Merge local road weather station visibility & crosswind gusts!
  let localMinVis = Infinity, localMaxGust = 0;
  for (const c of app.cameras || []) {
    if (c.vis != null && c.vis < localMinVis) localMinVis = c.vis;
    if (c.gust != null && c.gust > localMaxGust) localMaxGust = c.gust;
  }
  const fmiVis = Math.min(fmi?.vis ?? 50000, localMinVis);
  app.windGust = isForecast ? Math.max(fc?.gust ?? 0, localMaxGust) : localMaxGust;

  let effectiveLive = app.liveCondition;
  if (isForecast && fc) {
    if (fmiRainMm >= 0.2) effectiveLive = (fmiTemp !== null && fmiTemp <= 0.5) ? "luminen" : "märkä";
    else if (fmiTemp !== null && fmiTemp <= 0.5 && (app.liveCondition === "märkä" || app.liveCondition === "jää")) effectiveLive = "jää";
  }
  const w = mode === "live" ? effectiveLive : mode;

  let activePrecip = app.precipMode;
  if (activePrecip === "auto") {
    activePrecip = fmiRainMm >= 0.2 ? ((fmiTemp !== null && fmiTemp <= 0.5) ? "snow" : "rain") : "none";
  }

  const isGroundSnow = w === "luminen" || (mode === "live" && fmiSnowCm >= 2);
  const isWet = w === "märkä" || activePrecip === "rain";
  const isIce = w === "jää";

  // Build sky preset: continuous solar interpolation when timeMode === "auto", or manual preset
  const sp = SKY_PRESETS[s] || SKY_PRESETS.winter;
  let preset;
  if (app.timeMode !== "auto") {
    preset = sp[app.timeMode] || sp.night;
  } else {
    const alt = solar.altDeg;
    const isMorning = solar.azRad < Math.PI;
    const tw = isMorning ? sp.dawn : sp.dusk;
    // Realistic Nordic civil-twilight curve: sun above horizon (alt >= 0°) is clearly daylight!
    if (alt <= -9) {
      preset = { ...sp.night, sun: null };
    } else if (alt < -3.5) {
      const f = (alt + 9) / 5.5;
      preset = {
        top: lerpHex(sp.night.top, tw.top, f),
        hor: lerpHex(sp.night.hor, tw.hor, f),
        hemi: lerpHex(sp.night.hemi, tw.hemi, f),
        gnd: lerpHex(sp.night.gnd, tw.gnd, f),
        hI: sp.night.hI + (tw.hI - sp.night.hI) * f,
        dir: lerpHex(sp.night.dir, tw.dir, f),
        dI: sp.night.dI + (tw.dI - sp.night.dI) * f,
        win: sp.night.win + (tw.win - sp.night.win) * f,
        lamp: sp.night.lamp + (tw.lamp - sp.night.lamp) * f,
        sun: null,
      };
    } else if (alt < 2.5) {
      const f = (alt + 3.5) / 6.0;
      const rad = Math.max(0.015, alt * Math.PI / 180);
      preset = {
        top: lerpHex(tw.top, sp.day.top, f),
        hor: lerpHex(tw.hor, sp.day.hor, f),
        hemi: lerpHex(tw.hemi, sp.day.hemi, f),
        gnd: lerpHex(tw.gnd, sp.day.gnd, f),
        hI: tw.hI + (sp.day.hI - tw.hI) * f,
        dir: lerpHex(tw.dir, sp.day.dir, f),
        dI: tw.dI + (sp.day.dI - tw.dI) * f,
        win: tw.win * (1 - f),
        lamp: tw.lamp * (1 - f),
        sun: alt > -0.8 ? [Math.sin(solar.azRad) * Math.cos(rad) * 1600, Math.sin(rad) * 1600, -Math.cos(solar.azRad) * Math.cos(rad) * 1600] : null,
      };
    } else {
      const rad = alt * Math.PI / 180;
      preset = {
        ...sp.day,
        sun: [Math.sin(solar.azRad) * Math.cos(rad) * 1600, Math.sin(rad) * 1600, -Math.cos(solar.azRad) * Math.cos(rad) * 1600],
      };
    }
  }

  skyUniforms.topColor.value.setHex(preset.top);
  skyUniforms.horizonColor.value.setHex(preset.hor);
  const fcCloud = isForecast && fc && fc.cloud != null ? Math.max(0.18, Math.min(0.88, fc.cloud / 100)) : null;
  skyUniforms.cloudCover.value = fcCloud ?? (activePrecip !== "none" ? 0.78 : (s === "summer" ? 0.38 : 0.48));
  skyUniforms.cloudColor.value.setHex(
    t === "night" ? 0x26354f
    : (t === "dawn" || t === "dusk") ? 0xd9a896
    : activePrecip !== "none" ? 0x8f9dad : 0xedf4fc
  );
  scene.background.setHex(preset.hor);
  scene.fog.color.setHex(preset.hor);

  // Visibility-driven fog density from FMI vis sensor (crisp horizon in clear weather!)
  let fogDens = activePrecip !== "none" ? 0.00052 : 0.00022;
  if (fmiVis < 8000) {
    fogDens = Math.max(fogDens, Math.min(0.0028, 1.3 / Math.max(350, fmiVis)));
  }
  scene.fog.density = fogDens;

  if (preset.sun) {
    dirLight.position.set(preset.sun[0] * 0.75, Math.max(120, preset.sun[1] * 0.85), preset.sun[2] * 0.75);
    skyUniforms.sunDir.value.set(preset.sun[0], preset.sun[1], preset.sun[2]).normalize();
    skyUniforms.sunColor.value.setHex(preset.dir);
    skyUniforms.sunIntensity.value = activePrecip !== "none" ? 0.22 : 1.0;
  } else {
    dirLight.position.set(420, 640, -320);
    skyUniforms.sunIntensity.value = 0.0;
  }

  hemiLight.color.setHex(preset.hemi);
  hemiLight.groundColor.setHex(isGroundSnow ? 0x5c6e85 : preset.gnd);
  hemiLight.intensity = preset.hI + (isGroundSnow ? 0.08 : 0);
  dirLight.color.setHex(preset.dir);
  dirLight.intensity = preset.dI;
  mats.wall.emissiveIntensity = preset.win;
  mats.lampPool.opacity = preset.lamp;

  const isBright = t === "day" || (s === "summer" && (t === "dawn" || t === "dusk"));
  const nextWallMap = isBright ? dayWinTex : winTex;
  if (mats.wall.map !== nextWallMap) {
    mats.wall.map = nextWallMap;
    mats.wall.needsUpdate = true;
  }
  mats.wall.color.setHex(isBright ? 0xffffff : 0x727c8f);
  mats.wallPlain.color.setHex(isBright ? 0xffffff : 0x5c6678);
  mats.ground.color.setHex(
    isGroundSnow ? (isBright ? 0xd2dce8 : t === "night" ? 0x455670 : 0x5c6d85)
    : isIce ? (isBright ? 0x5e6e7d : 0x263447)
    : s === "summer" ? (isBright ? 0x456b46 : 0x24362a)
    : s === "spring" ? (isBright ? 0x4c6646 : 0x253028)
    : s === "autumn" ? (isBright ? 0x5c503c : 0x282520)
    : (isBright ? 0x465446 : 0x222a36)
  );
  mats.water.color.setHex(isGroundSnow || isIce ? (isBright ? 0x8ea4bd : 0x22364f) : (isBright ? 0x245d94 : 0x173454));
  mats.track.color.setHex(isGroundSnow ? (isBright ? 0xd2dce8 : 0x526278) : (isBright ? 0x99795a : 0x45382c));
  // Matte asphalt for dry/wet/snow (zero blinding sun-glare); subtle controlled sheen only for ice!
  mats.highway.roughness = isIce ? 0.34 : 0.94;
  mats.highway.metalness = isIce ? 0.16 : 0.0;

  const spruceHex = isGroundSnow ? (isBright ? 0xb4c6d8 : 0x6b8096) : isIce ? 0x7b92a6 : 0xffffff;
  const birchHex = isGroundSnow ? (isBright ? 0xc4d3e3 : 0x768ba0)
    : s === "autumn" ? 0xe8a856
    : s === "spring" ? 0xb8eb9e
    : s === "summer" ? 0x9ce08f
    : (isBright ? 0x6f675d : 0x43464f); // bare leafless winter birch twigs!
  mats.spruce.color.setHex(spruceHex);
  mats.birch.color.setHex(birchHex);

  recolorLocalizedMeshes();

  const lampsVis = app.lightsOn && preset.lamp > 0.04;
  if (app.lampPoleMesh) app.lampPoleMesh.visible = app.lightsOn;
  if (app.lampPoolMesh) app.lampPoolMesh.visible = lampsVis;
  if (app.lampBulbMesh) app.lampBulbMesh.visible = lampsVis;
  if (app.snowPoints) app.snowPoints.visible = activePrecip === "snow";
  if (app.rainLines) app.rainLines.visible = activePrecip === "rain";

  // Update Live HUD Strip & Manual override indicator
  const L = T();
  $("fmi-temp").textContent = fmiTemp !== null ? fmtFi(fmiTemp, 1, " °C") : "–";
  $("fmi-snow").textContent = (fmi || lastObs) ? `${Math.round(fmiSnowCm)} cm` : "–";
  $("live-cond").textContent = L.cls[w] || w;
  const visKm = fmiVis >= 1000 ? `${Math.round(fmiVis / 1000)} km` : `${Math.round(fmiVis)} m`;
  const sunStr = solar.altDeg > 0 ? `${L.sun} +${Math.round(solar.altDeg)}°` : `${L.sun} ${Math.round(solar.altDeg)}°`;
  const gustStr = app.windGust >= 10 ? ` · ${Math.round(app.windGust)} m/s` : "";
  app.metaTail = `${L.vis} ${visKm} · ${sunStr}${fmiRainMm >= 0.2 ? ` · ${L.rain} ${fmtFi(fmiRainMm, 1, " mm/h")}` : ""}${gustStr}`;
  updateLiveLocation(true);

  const isManual = app.weatherMode !== "live" || app.precipMode !== "auto" || app.seasonMode !== "auto" || app.timeMode !== "auto";
  $("sim-badge").hidden = !isManual;
  if (app.updateTrafficForHour) app.updateTrafficForHour();
}

const PLAY_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>`;
const PAUSE_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`;
const CLOSE_SVG = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`;
const ICONS = {
  clock: `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  tower: `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/></svg>`,
  pin: `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
  cam: `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>`,
  gauge: `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>`,
  therm: `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/></svg>`,
  air: `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/><path d="M17 6h2"/><path d="M17 10h2"/></svg>`,
  star: `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  link: `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
  eye: `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>`,
  drop: `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/></svg>`,
  snow: `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M8 15h.01"/><path d="M8 19h.01"/><path d="M12 17h.01"/><path d="M12 21h.01"/><path d="M16 15h.01"/><path d="M16 19h.01"/></svg>`,
  ice: `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><line x1="2" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="22"/><path d="m20 16-4-4 4-4"/><path d="m4 8 4 4-4 4"/><path d="m16 4-4 4-4-4"/><path d="m8 20 4-4 4 4"/></svg>`,
  car: `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>`,
  wind: `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.8 19.6A2 2 0 1 0 14 16H2"/><path d="M17.5 8a2.5 2.5 0 1 1 2 4H2"/><path d="M9.8 4.4A2 2 0 1 1 11 8H2"/></svg>`,
};

function fmtFi(v, dec = 1, unit = "") {
  if (v == null || Number.isNaN(Number(v))) return "–";
  const s = Number(v).toFixed(dec).replace(".", ",").replace("-", "−");
  return unit ? `${s}${unit}` : s;
}

function fmtClock(d) {
  return new Date(d).toLocaleTimeString("fi-FI", { hour: "2-digit", minute: "2-digit" });
}

function renderTimeline() {
  const out = $("tlabel"), s = $("slider"), barsEl = $("tbars"), ticksEl = $("tticks"), playBtn = $("play");
  const nowMs = Date.now();
  const totalSlots = 31; // 0..23 (-24h..-1h), 24 (Nyt), 25..30 (+1h..+6h FMI forecast)
  const slotDates = Array.from({ length: totalSlots }, (_, i) => new Date(nowMs + (i - 24) * 3600000));
  const pool = app.allCameras && app.allCameras.length ? app.allCameras : app.cameras;

  const sc = slotDates.map((dt, i) => {
    if (i > 24) {
      const fc = getForecastAt(dt.getTime());
      const precip = fc?.precip1h ?? 0;
      const t2m = fc?.t2m ?? null;
      return { ice: 0, snow: 0, any: 1, fc: true, precip, t2m };
    }
    let ice = 0, snow = 0, any = 0;
    for (const c of pool) {
      let cls = c.thin ? "ohut" : (c.cls || "none");
      if (i < 24 && Array.isArray(c.h) && c.h[i] !== undefined) {
        const idx = c.h[i];
        cls = idx >= 0 && app.classes[idx] ? app.classes[idx] : "none";
      }
      if (cls !== "none") any++;
      if (cls === "jää/kuura") ice++;
      else if (cls === "luminen") snow++;
    }
    return { ice, snow, any, fc: false };
  });
  if (sc.length > 1 && sc[0].any === 0 && sc[1].any > 0) sc[0] = { ...sc[1] };
  const max = Math.max(10, ...sc.filter((x) => !x.fc).map((x) => x.ice + x.snow));
  const L = T();
  barsEl.innerHTML = sc.map((x, i) => {
    if (x.fc) {
      const hPct = Math.min(100, x.precip > 0.1 ? Math.max(22, x.precip * 35) : (x.t2m != null && x.t2m <= 0.5 ? 16 : 0));
      const fcCol = x.precip >= 0.2 ? (x.t2m != null && x.t2m <= 0.5 ? CLS_COLOR.luminen : "#38bdf8") : "#60a5fa";
      return `<div class="col fc${i === app.slot ? " sel" : ""}" title="+${i - 24} h · ${L.forecast} ${x.t2m != null ? fmtFi(x.t2m, 1, " °C") : ""}">${
        hPct ? `<i style="height:${hPct.toFixed(1)}%;background:${fcCol}"></i>` : ""
      }</div>`;
    }
    const n = x.ice + x.snow;
    const hi = (x.ice / max) * 100;
    const hs = (x.snow / max) * 100;
    return `<div class="col${i === app.slot ? " sel" : ""}" title="${fmtClock(slotDates[i])} · ${n} liukasta">${
      n ? `<i style="height:${hi.toFixed(1)}%;background:${CLS_COLOR["jää/kuura"]}"></i><i style="height:${hs.toFixed(1)}%;background:${CLS_COLOR.luminen}"></i>` : ""
    }</div>`;
  }).join("");

  const tickIdxs = window.innerWidth < 400 ? [0, 24, 30] : [0, 8, 16, 24, 30];
  ticksEl.innerHTML = tickIdxs.map((i) => {
    const lbl = i === 24 ? L.now : i === 30 ? "+6 h" : fmtClock(slotDates[i]);
    return `<span style="left:${((i + 0.5) / totalSlots * 100).toFixed(2)}%">${lbl}</span>`;
  }).join("");

  const cur = sc[app.slot] || { ice: 0, snow: 0 };
  s.value = String(app.slot);
  if (app.slot > 24) {
    const fc = getForecastAt(slotDates[app.slot].getTime());
    const tStr = fc && fc.t2m != null ? fmtFi(fc.t2m, 1, " °C") : "";
    out.innerHTML = `+${app.slot - 24} h<small>${escHtml(L.forecast)}${tStr ? ` · ${tStr}` : ""}</small>`;
    out.classList.remove("past");
    out.classList.add("fc");
  } else {
    const slipN = cur.ice + cur.snow;
    const clockStr = app.slot === 24 ? L.now : slotDates[app.slot].toLocaleTimeString(L.locale, { weekday: "short", hour: "2-digit", minute: "2-digit" });
    out.innerHTML = `${clockStr}<small title="Liukkaat kamerat koko Suomessa">${L.slip(slipN)}</small>`;
    out.classList.toggle("past", app.slot < 24);
    out.classList.remove("fc");
  }
  playBtn.innerHTML = app.playing ? PAUSE_SVG : PLAY_SVG;
  playBtn.setAttribute("aria-label", app.playing ? "Tauko" : "Toista aikajana");
}

// ---- Raycast Picking & Hover Cursor + 3D Tooltip ----
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
const tipEl = $("d3-tip");

function hideHoverTip() {
  if (tipEl) tipEl.hidden = true;
}

function showHoverTip(clientX, clientY, dotColor, text) {
  if (!tipEl) return;
  tipEl.innerHTML = `<span class="sw" style="background:${dotColor}"></span><span>${escHtml(text)}</span>`;
  tipEl.hidden = false;
  const pad = 14;
  const w = tipEl.offsetWidth || 160;
  const h = tipEl.offsetHeight || 28;
  const x = Math.min(window.innerWidth - w - 10, Math.max(10, clientX + pad));
  const y = Math.max(10, clientY - h - 12);
  tipEl.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
}

function updateHoverCursor(clientX, clientY) {
  const clickables = [...app.beaconMeshes, ...(app.worksOn ? app.workMeshes : [])];
  const hoverables = [
    ...clickables,
    ...(app.signsOn ? app.signPickables : []),
    ...(app.maintOn ? app.maintPickables : []),
  ];
  if (!hoverables.length) {
    canvas.style.cursor = "";
    hideHoverTip();
    return;
  }
  pointerNDC.x = (clientX / window.innerWidth) * 2 - 1;
  pointerNDC.y = -(clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObjects(hoverables, false);
  if (!hits.length) {
    canvas.style.cursor = "";
    hideHoverTip();
    return;
  }
  const obj = hits[0].object;
  const L = T();
  if (app.beaconCamMap.has(obj)) {
    const cam = app.beaconCamMap.get(obj);
    let cls = cam.thin ? "ohut" : (cam.cls || "none");
    if (app.slot < 24 && Array.isArray(cam.h) && cam.h[app.slot] !== undefined) {
      const idx = cam.h[app.slot];
      cls = idx >= 0 && app.classes[idx] ? app.classes[idx] : "none";
    }
    const name = (cam.names && (cam.names[LANG] || cam.names.fi)) || cam.name || cam.id;
    canvas.style.cursor = "pointer";
    showHoverTip(clientX, clientY, CLS_COLOR[cls] || CLS_COLOR.none, `${name} · ${L.cls[cls] || cls}`);
  } else if (app.workMsgMap.has(obj)) {
    const m = app.workMsgMap.get(obj);
    const title = (m.t && (m.t[LANG] || m.t.fi)) || L.roadwork;
    canvas.style.cursor = "pointer";
    showHoverTip(clientX, clientY, "#f59e0b", title);
  } else if (app.signTipMap.has(obj)) {
    canvas.style.cursor = "";
    showHoverTip(clientX, clientY, "#ffc444", app.signTipMap.get(obj));
  } else if (app.maintKindMap.has(obj)) {
    const kind = app.maintKindMap.get(obj);
    const cfg = kind === "salt" ? ["#ec4899", L.tipSalt]
      : kind === "plow" ? ["#22d3ee", L.tipPlow]
      : ["#f59e0b", L.tipSand];
    canvas.style.cursor = "";
    showHoverTip(clientX, clientY, cfg[0], cfg[1]);
  } else {
    canvas.style.cursor = "";
    hideHoverTip();
  }
}

function handlePick(clientX, clientY) {
  const pickables = [...app.beaconMeshes, ...(app.worksOn ? app.workMeshes : [])];
  if (!pickables.length) return;
  pointerNDC.x = (clientX / window.innerWidth) * 2 - 1;
  pointerNDC.y = -(clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObjects(pickables, false);
  if (!hits.length) return;
  const obj = hits[0].object;
  if (app.beaconCamMap.has(obj)) openCameraCard(app.beaconCamMap.get(obj));
  else if (app.workMsgMap.has(obj)) openWorkCard(app.workMsgMap.get(obj));
}

const CAM_HIST_CACHE = new Map();
const CAM_PRESET_CACHE = new Map();
const CAM_PRESET_SEL = new Map();

async function fetchCameraPresets(cam) {
  if (CAM_PRESET_CACHE.has(cam.id)) return CAM_PRESET_CACHE.get(cam.id);
  const defId = cam.img.split("/").pop().replace(".jpg", "");
  const fallback = [{ id: defId, name: cam.view || "Tienpinta", url: cam.img }];
  try {
    const res = await fetch(`https://tie.digitraffic.fi/api/weathercam/v1/stations/${cam.id}`);
    if (!res.ok) return fallback;
    const d = await res.json();
    const raw = (d.properties?.presets || []).filter((p) => p.inCollection !== false && p.imageUrl && p.imageUrl.startsWith("https://weathercam.digitraffic.fi/"));
    if (!raw.length) return fallback;
    const list = raw.map((p) => ({ id: p.id, name: (p.presentationName || p.id).trim(), url: p.imageUrl }));
    const di = list.findIndex((p) => p.id === defId);
    if (di > 0) { const [def] = list.splice(di, 1); list.unshift(def); }
    CAM_PRESET_CACHE.set(cam.id, list);
    return list;
  } catch (_) {
    return fallback;
  }
}

function getSelectedPreset(cam) {
  const list = CAM_PRESET_CACHE.get(cam.id);
  const defId = cam.img.split("/").pop().replace(".jpg", "");
  if (!list) return { id: defId, name: cam.view || "Tienpinta", url: cam.img };
  const selId = CAM_PRESET_SEL.get(cam.id);
  return list.find((p) => p.id === selId) || list[0];
}

function renderPresetPills(cam) {
  const wrap = $("panel").querySelector("#d3-presets");
  if (!wrap) return;
  const list = CAM_PRESET_CACHE.get(cam.id) || [];
  if (list.length <= 1) { wrap.innerHTML = ""; return; }
  const curId = getSelectedPreset(cam).id;
  wrap.innerHTML = list.map((pr) =>
    `<button type="button" class="pill" data-pid="${pr.id}" aria-pressed="${pr.id === curId}">${pr.name}</button>`
  ).join("");
  wrap.onclick = (e) => {
    const b = e.target.closest("button[data-pid]");
    if (!b) return;
    CAM_PRESET_SEL.set(cam.id, b.dataset.pid);
    renderPresetPills(cam);
    syncCameraPhotoForSlot(cam);
  };
}

async function fetchCameraHistory(cam) {
  if (CAM_HIST_CACHE.has(cam.id)) return CAM_HIST_CACHE.get(cam.id);
  try {
    const res = await fetch(`https://tie.digitraffic.fi/api/weathercam/v1/stations/${cam.id}/history`);
    if (!res.ok) return null;
    const d = await res.json();
    const byPreset = {};
    for (const pr of d.presets || []) {
      byPreset[pr.id] = (pr.history || [])
        .map((x) => ({ t: Date.parse(x.lastModified), url: x.imageUrl }))
        .filter((x) => x.t && x.url && x.url.startsWith("https://weathercam.digitraffic.fi/"));
    }
    CAM_HIST_CACHE.set(cam.id, byPreset);
    return byPreset;
  } catch (_) {
    return null;
  }
}

async function syncCameraPhotoForSlot(cam) {
  const imgEl = $("panel").querySelector(".shot img");
  const capEl = $("panel").querySelector(".shot figcaption");
  if (!imgEl || !capEl) return;
  const preset = getSelectedPreset(cam);
  if (app.slot >= 24) {
    imgEl.src = `${preset.url}?t=${Math.floor(Date.now() / 60000)}`;
    const fcNote = app.slot > 24 ? ` (${T().forecast} +${app.slot - 24} h)` : ` · ${T().now.toLowerCase()}`;
    capEl.innerHTML = `${ICONS.cam}${T().camShot}${fcNote}`;
    return;
  }
  const targetMs = getActiveDate().getTime();
  capEl.innerHTML = `${ICONS.cam}Haetaan kuvaa hetkeltä ${fmtClock(targetMs)}…`;
  const byPreset = await fetchCameraHistory(cam);
  if (app.openCam !== cam) return;
  const list = (byPreset && (byPreset[preset.id] || Object.values(byPreset)[0])) || [];
  let best = null, bestDiff = Infinity;
  for (const item of list) {
    const diff = Math.abs(item.t - targetMs);
    if (diff < bestDiff) { bestDiff = diff; best = item; }
  }
  if (best) {
    imgEl.src = best.url;
    capEl.innerHTML = `${ICONS.cam}Kamerakuva · Fintraffic · otettu ${fmtClock(best.t)}`;
  } else {
    capEl.innerHTML = `${ICONS.cam}Kamerakuva · Fintraffic (historiakuvaa ei saatavilla)`;
  }
}

let FAV_CAMS = (() => {
  try {
    const a = JSON.parse(localStorage.getItem("favCams") || "[]");
    return Array.isArray(a) ? a.filter((x) => typeof x === "string") : [];
  } catch (_) { return []; }
})();
const isFavCam = (id) => FAV_CAMS.includes(id);
function toggleFavCam(id) {
  FAV_CAMS = isFavCam(id) ? FAV_CAMS.filter((x) => x !== id) : [id, ...FAV_CAMS];
  try { localStorage.setItem("favCams", JSON.stringify(FAV_CAMS)); } catch (_) {}
  renderFavCams();
}
function renderFavCams() {
  const el = $("d3-favcams");
  if (!el) return;
  const byId = new Map((app.allCameras || []).map((c) => [c.id, c]));
  const localIds = new Set((app.cameras || []).map((c) => c.id));
  const list = FAV_CAMS.map((id) => byId.get(id)).filter(Boolean);
  if (!list.length) { el.hidden = true; el.innerHTML = ""; return; }
  el.hidden = false;
  const L = T();
  el.innerHTML = `<div class="favhead">${ICONS.star}<span>${escHtml(L.favCamsLabel)}</span></div>
    <div class="favchips" role="list">${list.map((c) => {
      let cls = c.thin ? "ohut" : (c.cls || "none");
      if (app.slot < 24 && Array.isArray(c.h) && c.h[app.slot] !== undefined) {
        const idx = c.h[app.slot];
        cls = idx >= 0 && app.classes[idx] ? app.classes[idx] : "none";
      }
      const title = (c.names && (c.names[LANG] || c.names.fi)) || c.name || c.id;
      const t = c.roadT != null ? c.roadT : c.airT;
      const ext = !localIds.has(c.id);
      return `<button type="button" class="favchip" role="listitem" data-fav-id="${escHtml(c.id)}">
        <span class="sw" style="background:${CLS_COLOR[cls] || CLS_COLOR.none}"></span>
        <span class="fn">${escHtml(title)}</span>
        ${t != null ? `<span class="ft num">${fmtFi(t, 1, "\u00a0°C")}</span>` : ""}
        ${ext ? `<span class="ft">${escHtml(L.map2d)}</span>` : ""}
      </button>`;
    }).join("")}</div>`;
  el.querySelectorAll("button[data-fav-id]").forEach((b) => {
    b.onclick = () => {
      const id = b.dataset.favId;
      const localCam = (app.cameras || []).find((c) => c.id === id);
      if (localCam) {
        if (window.innerWidth <= 720) {
          const key = $("key");
          if (key && !key.classList.contains("collapsed")) {
            key.classList.add("collapsed");
            $("d3-fold")?.setAttribute("aria-expanded", "false");
          }
        }
        openCameraCard(localCam);
      } else {
        location.href = `../?view=2d&cam=${encodeURIComponent(id)}&lang=${encodeURIComponent(LANG)}`;
      }
    };
  });
}

function closeCameraPanel() {
  const p = $("panel");
  p.classList.remove("on");
  p.inert = true;
  app.openCam = null;
  syncUrl();
  renderCameraCards();
}

function renderCameraCards() {
  const sec = $("d3-cams-sec"), ul = $("d3-cams"), cnt = $("d3-cams-n");
  if (!sec || !ul || !cnt) return;
  const cams = app.cameras || [];
  if (!cams.length) { sec.hidden = true; return; }
  sec.hidden = false;
  cnt.textContent = String(cams.length);
  const L = T();
  const sorted = [...cams].sort((a, b) => {
    const na = (a.names && (a.names[LANG] || a.names.fi)) || a.name || a.id;
    const nb = (b.names && (b.names[LANG] || b.names.fi)) || b.name || b.id;
    return na.localeCompare(nb);
  });
  ul.innerHTML = sorted.map((c) => {
    let cls = c.thin ? "ohut" : (c.cls || "none");
    if (app.slot < 24 && Array.isArray(c.h) && c.h[app.slot] !== undefined) {
      const idx = c.h[app.slot];
      cls = idx >= 0 && app.classes[idx] ? app.classes[idx] : "none";
    }
    const col = CLS_COLOR[cls] || CLS_COLOR.none;
    const title = (c.names && (c.names[LANG] || c.names.fi)) || c.name || c.id;
    const roadLbl = c.road != null ? (LANG === "en" ? `Road ${c.road}` : `Tie ${c.road}`) : "";
    const sub = [L.cls[cls] || cls, roadLbl, c.mun || ""].filter(Boolean).join(" · ");
    const temp = c.roadT != null ? c.roadT : c.airT;
    const active = app.openCam && app.openCam.id === c.id;
    return `<li><button type="button" class="item" data-cam-id="${escHtml(c.id)}"${active ? ' aria-current="true"' : ""}>
      <span class="sw" style="background:${col}"></span>
      <div><b>${escHtml(title)}</b><small>${escHtml(sub)}</small></div>
      ${temp != null ? `<span class="km num">${fmtFi(temp, 1, "\u00a0°C")}</span>` : ""}
    </button></li>`;
  }).join("");
  ul.querySelectorAll("button[data-cam-id]").forEach((b) => {
    b.onclick = () => {
      const cam = cams.find((c) => c.id === b.dataset.camId);
      if (!cam) return;
      if (window.innerWidth <= 720) {
        const key = $("key");
        if (key && !key.classList.contains("collapsed")) {
          key.classList.add("collapsed");
          $("d3-fold")?.setAttribute("aria-expanded", "false");
        }
      }
      openCameraCard(cam);
    };
  });
}

function openCameraCard(cam, skipFly = false) {
  app.openCam = cam;
  let cls = cam.thin ? "ohut" : (cam.cls || "none");
  if (app.slot < 24 && Array.isArray(cam.h) && cam.h[app.slot] !== undefined) {
    const idx = cam.h[app.slot];
    cls = idx >= 0 && app.classes[idx] ? app.classes[idx] : "none";
  }
  const col = CLS_COLOR[cls] || CLS_COLOR.none;
  const [x, z] = lonLatToLocal(cam.lon, cam.lat, app.tile.center);
  const lam = (cam.tms && app.lamById.get(cam.tms)) || findNearestLamLocal(x, z);
  const title = cam.names?.fi || cam.name || cam.id;
  const sub = [cam.road != null ? `Tie ${cam.road}` : "", cam.mun || "", cam.view || ""].filter(Boolean).join(" · ");

  const L = T();
  const frictionHtml = cam.friction != null
    ? `<div class="kv joined"><dt>${ICONS.gauge}${L.friction}</dt><dd>${fmtFi(cam.friction, 2)}</dd></div>
       <div class="scale" aria-hidden="true"><div class="bar"><i class="mark" style="left:${Math.max(0, Math.min(cam.friction, 0.82)) / 0.82 * 100}%"></i></div><div class="ends"><span>${L.slippery}</span><span>${L.grippy}</span></div></div>`
    : "";

  const trendHtml = cam.roadTr != null && Math.abs(cam.roadTr) >= 0.2
    ? `<span class="trend${cam.roadTr <= -0.5 && cam.roadT != null && cam.roadT <= 2 ? " cool" : ""}">${cam.roadTr > 0 ? "+" : ""}${fmtFi(cam.roadTr, 1, " °C/h")}</span>`
    : "";

  let tmsHtml = "";
  if (lam) {
    const avgSpd = (lam.speed1 + lam.speed2) * 0.5;
    const totalVol = Math.round((lam.flow1 + lam.flow2) * app.trafficRatio);
    const [trCls, trLbl] = avgSpd < 45 ? ["jam", L.trJam] : avgSpd < 65 ? ["slow", L.trSlow] : ["ok", L.trOk];
    tmsHtml = `<div class="kv"><dt>${ICONS.car}${L.traffic}</dt><dd class="num"><span class="tr-st ${trCls}">${trLbl}</span>${Math.round(avgSpd)} km/h<span class="trend">${L.vehH(totalVol.toLocaleString(L.locale))}</span></dd></div>`;
  }

  const stripHtml = Array.isArray(cam.h) && cam.h.length
    ? `<div class="hist"><h3>${L.last24h}</h3><div class="strip">${
        cam.h.map((idx, i) => {
          const k = idx >= 0 && app.classes[idx] ? app.classes[idx] : "none";
          return `<i style="background:${CLS_COLOR[k] || CLS_COLOR.none}" class="${i === app.slot ? "sel" : ""}"></i>`;
        }).join("")
      }</div><div class="strip-t"><span>${fmtClock(new Date(Date.now() - 24 * 3600000))}</span><span>${L.now}</span></div></div>`
    : "";

  const measTime = app.slot < 24 ? getActiveDate() : (cam.mt || cam.t || Date.now());
  const p = $("panel");
  p.innerHTML = `
    <div class="status" style="--c:${col}">
      <div>
        <b>${L.cls[cls] || cls}</b>
        <small>
          <span>${ICONS.clock}${L.measured} <span class="num">${fmtClock(measTime)}</span></span>
          ${cam.st != null ? `<span>${ICONS.tower}${L.station} ${cam.st}</span>` : ""}
          ${cam.km != null ? `<span>${ICONS.pin}<span class="num">${fmtFi(cam.km, 1, " km")}</span></span>` : ""}
        </small>
      </div>
      <div class="status-acts">
        <button type="button" class="sharebtn" id="panel-eye" aria-label="${escHtml(L.camEye)}" title="${escHtml(L.camEye)}">${ICONS.eye}</button>
        <button type="button" class="sharebtn" id="panel-share" aria-label="${escHtml(L.shareCam)}" title="${escHtml(L.shareCam)}">${ICONS.link}</button>
        <button type="button" class="favbtn" id="panel-fav" aria-pressed="${isFavCam(cam.id)}" aria-label="${escHtml(isFavCam(cam.id) ? L.favRem : L.favAdd)}" title="${escHtml(isFavCam(cam.id) ? L.favRem : L.favAdd)}">${ICONS.star}</button>
        <button type="button" class="x" id="panel-close" aria-label="Sulje">${CLOSE_SVG}</button>
      </div>
    </div>
    <div class="scroll">
      <div class="place"><h2>${title}</h2><p>${sub}</p></div>
      <figure class="shot">
        <img src="${cam.img}?t=${Math.floor(Date.now() / 60000)}" alt="${title}">
        <div class="presets" id="d3-presets" role="group" aria-label="Kamerasuunnat"></div>
        <figcaption>${ICONS.cam}${L.camShot}</figcaption>
      </figure>
      <dl class="read">
        ${frictionHtml}
        <div class="kv"><dt>${ICONS.therm}${L.roadT}</dt><dd>${fmtFi(cam.roadT, 1, " °C")}${trendHtml}</dd></div>
        <div class="kv"><dt>${ICONS.air}${L.airT}</dt><dd>${fmtFi(cam.airT, 1, " °C")}</dd></div>
        ${cam.water != null ? `<div class="kv"><dt>${ICONS.drop}${L.water}</dt><dd>${fmtFi(cam.water, 2, " mm")}</dd></div>` : ""}
        ${cam.snow != null ? `<div class="kv"><dt>${ICONS.snow}${L.snow}</dt><dd>${fmtFi(cam.snow, 2, " mm")}</dd></div>` : ""}
        ${cam.ice != null ? `<div class="kv"><dt>${ICONS.ice}${L.ice}</dt><dd>${fmtFi(cam.ice, 2, " mm")}</dd></div>` : ""}
        ${cam.vis != null ? `<div class="kv"><dt>${ICONS.eye}${L.fogLbl}</dt><dd class="hz-warn num">${cam.vis} m</dd></div>` : ""}
        ${cam.gust != null ? `<div class="kv"><dt>${ICONS.wind}${L.windLbl}</dt><dd class="hz-warn num">${fmtFi(cam.gust, 1, " m/s")}</dd></div>` : ""}
        ${tmsHtml}
      </dl>
      ${stripHtml}
    </div>
  `;
  $("panel-close").addEventListener("click", closeCameraPanel);
  $("panel-eye")?.addEventListener("click", () => {
    const yaw = findNearestHighwayYaw(x, z);
    camState.targetTx = x + Math.sin(yaw) * 40;
    camState.targetTz = z + Math.cos(yaw) * 40;
    camState.targetTheta = yaw + Math.PI;
    camState.targetDist = 36;
    camState.targetPhi = 1.38;
  });
  $("panel-share")?.addEventListener("click", (e) => {
    const b = e.currentTarget;
    navigator.clipboard?.writeText(location.href).catch(() => {});
    b.dataset.copied = "true";
    setTimeout(() => { delete b.dataset.copied; }, 1400);
  });
  $("panel-fav")?.addEventListener("click", (e) => {
    const b = e.currentTarget;
    toggleFavCam(cam.id);
    const on = isFavCam(cam.id);
    b.setAttribute("aria-pressed", String(on));
    const lbl = on ? T().favRem : T().favAdd;
    b.setAttribute("aria-label", lbl);
    b.title = lbl;
  });
  // Momentum-based swipe-down dismiss on mobile sheet header (.panel .status)
  const statusEl = p.querySelector(".status");
  if (statusEl) {
    let sy = 0, st = 0, dy = 0, dragging = false;
    statusEl.addEventListener("pointerdown", (e) => {
      if (window.innerWidth > 720 || e.target.closest("button")) return;
      dragging = true; sy = e.clientY; st = performance.now(); dy = 0;
      p.style.transition = "none";
      statusEl.setPointerCapture(e.pointerId);
    });
    statusEl.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      dy = Math.max(0, e.clientY - sy);
      p.style.transform = `translateY(${dy}px)`;
    });
    const endSwipe = () => {
      if (!dragging) return;
      dragging = false;
      p.style.transition = "";
      p.style.transform = "";
      const vel = dy / Math.max(1, performance.now() - st);
      if (dy > 90 || vel > 0.11) closeCameraPanel();
    };
    statusEl.addEventListener("pointerup", endSwipe);
    statusEl.addEventListener("pointercancel", endSwipe);
  }

  p.inert = false;
  p.classList.add("on");
  syncUrl();
  renderCameraCards();
  renderPresetPills(cam);
  fetchCameraPresets(cam).then(() => { if (app.openCam === cam) renderPresetPills(cam); });
  syncCameraPhotoForSlot(cam);

  if (!skipFly) {
    camState.targetTx = x;
    camState.targetTz = z;
    camState.targetDist = Math.min(camState.targetDist, 360);
  }
}

// Mobile fold button on .key
$("d3-fold")?.addEventListener("click", () => {
  const key = $("key");
  const collapsed = key.classList.toggle("collapsed");
  $("d3-fold").setAttribute("aria-expanded", String(!collapsed));
});

// ---- HUD Wiring ----
$("weather-seg").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-weather]");
  if (!btn) return;
  app.weatherMode = btn.dataset.weather;
  for (const b of $("weather-seg").querySelectorAll("button")) b.setAttribute("aria-pressed", String(b === btn));
  applyAtmosphere();
});

$("precip-seg").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-precip]");
  if (!btn) return;
  app.precipMode = btn.dataset.precip;
  for (const b of $("precip-seg").querySelectorAll("button")) b.setAttribute("aria-pressed", String(b === btn));
  applyAtmosphere();
});

$("season-seg").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-season]");
  if (!btn) return;
  app.seasonMode = btn.dataset.season;
  for (const b of $("season-seg").querySelectorAll("button")) b.setAttribute("aria-pressed", String(b === btn));
  applyAtmosphere();
});

$("time-seg").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-time]");
  if (!btn) return;
  app.timeMode = btn.dataset.time;
  for (const b of $("time-seg").querySelectorAll("button")) b.setAttribute("aria-pressed", String(b === btn));
  applyAtmosphere();
});

$("speed-seg").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-speed]");
  if (!btn) return;
  app.speedMult = Number(btn.dataset.speed) || 1;
  for (const b of $("speed-seg").querySelectorAll("button")) b.setAttribute("aria-pressed", String(b === btn));
});

$("t-flow").addEventListener("click", (e) => {
  app.flowOn = !app.flowOn;
  e.currentTarget.setAttribute("aria-pressed", String(app.flowOn));
  for (const m of app.carBodyMeshes) m.visible = app.flowOn;
  if (app.headlightMesh) app.headlightMesh.visible = app.flowOn;
  if (app.taillightMesh) app.taillightMesh.visible = app.flowOn;
});

$("t-lights").addEventListener("click", (e) => {
  app.lightsOn = !app.lightsOn;
  e.currentTarget.setAttribute("aria-pressed", String(app.lightsOn));
  applyAtmosphere();
});

$("t-signs")?.addEventListener("click", (e) => {
  app.signsOn = !app.signsOn;
  e.currentTarget.setAttribute("aria-pressed", String(app.signsOn));
  if (app.gantryGroup) app.gantryGroup.visible = app.signsOn;
});

$("t-maint")?.addEventListener("click", (e) => {
  app.maintOn = !app.maintOn;
  e.currentTarget.setAttribute("aria-pressed", String(app.maintOn));
  if (app.maintGroup) app.maintGroup.visible = app.maintOn;
  if ($("maint-key")) $("maint-key").hidden = !app.maintOn || !app.maintGroup;
});

$("t-works")?.addEventListener("click", (e) => {
  app.worksOn = !app.worksOn;
  e.currentTarget.setAttribute("aria-pressed", String(app.worksOn));
  if (app.worksGroup) app.worksGroup.visible = app.worksOn;
});

$("t-radar")?.addEventListener("click", (e) => {
  app.radarOn = !app.radarOn;
  e.currentTarget.setAttribute("aria-pressed", String(app.radarOn));
  if (app.radarOn && !app.radarMesh && app.tile) {
    const [south, west, north, east] = app.tile.bounds;
    const w = (east - west) * 111320 * Math.cos(app.tile.center[1] * Math.PI / 180);
    const h = (north - south) * 110540;
    const url = `https://openwms.fmi.fi/geoserver/wms?service=WMS&version=1.3.0&request=GetMap&layers=Radar:suomi_dbz_eureffin&styles=&format=image/png&transparent=true&crs=EPSG:4326&width=512&height=512&bbox=${south},${west},${north},${east}`;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    const tex = loader.load(url);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(0, 145, 0);
    mesh.renderOrder = 4;
    scene.add(mesh);
    app.radarMesh = mesh;
  }
  if (app.radarMesh) app.radarMesh.visible = app.radarOn;
});

// 24 h timeline controls (same #slider & #play as 2D Kelikamera)
$("slider").addEventListener("input", (e) => {
  app.slot = Number(e.target.value);
  renderTimeline();
  renderCameraCards();
  applyAtmosphere();
  if (app.openCam) openCameraCard(app.openCam, true);
});

$("play").addEventListener("click", () => {
  app.playing = !app.playing;
  clearInterval(app.playTimer);
  if (app.playing) {
    if (app.slot >= 30) app.slot = 0;
    app.playTimer = setInterval(() => {
      app.slot = (app.slot + 1) % 31;
      renderTimeline();
      renderCameraCards();
      applyAtmosphere();
      if (app.openCam) openCameraCard(app.openCam, true);
    }, 850);
  }
  renderTimeline();
});

// ---- Main Animation Loop ----
const dummy = new THREE.Object3D();
let lastTs = performance.now();
let fpsFrames = 0, fpsLast = performance.now();

function stepLaneCars(cars, len, dir, moveScale, dt) {
  if (cars.length < 2) {
    for (const v of cars) {
      v.dist += dir * v.baseSpeed * moveScale * dt;
      if (v.dist > len) v.dist -= len;
      else if (v.dist < 0) v.dist += len;
    }
    return;
  }
  // Simple car-following: keep >= 12 m gap behind vehicle ahead
  cars.sort((a, b) => (dir === 1 ? a.dist - b.dist : b.dist - a.dist));
  for (let i = 0; i < cars.length; i++) {
    const v = cars[i];
    const ahead = cars[(i + 1) % cars.length];
    let gap = dir === 1 ? ahead.dist - v.dist : v.dist - ahead.dist;
    if (gap <= 0) gap += len;
    const minGap = (v.halfLen || 2.25) + (ahead.halfLen || 2.25) + 7.5;
    const isClose = gap < minGap;
    const targetSpd = isClose ? Math.min(v.baseSpeed, ahead.speed * 0.85) : v.baseSpeed;
    v.speed += (targetSpd - v.speed) * Math.min(1, 5 * dt);
    v.braking = isClose || v.slow || v.speed < v.baseSpeed * 0.65;
    v.dist += dir * v.speed * moveScale * dt;
    if (v.dist > len) v.dist -= len;
    else if (v.dist < 0) v.dist += len;
  }
}

function animate(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;

  updateCameraTransform(dt);
  updateLiveLocation(false);
  if (!app.reducedMotion) skyUniforms.uTime.value = ts * 0.00018;

  // Gently scale camera badges with zoom distance so they stay crisp from street level (22 m) to overview!
  if (app.beaconMeshes.length) {
    const s = Math.max(5.5, Math.min(44, camState.dist * 0.036));
    for (let i = 0; i < app.beaconMeshes.length; i++) {
      app.beaconMeshes[i].scale.set(s, s, 1);
    }
  }

  if (app.flowOn && app.vehicles.length && app.carBodyMeshes.length) {
    const moveScale = app.reducedMotion ? 0 : app.speedMult * app.trafficSpeedMul;
    if (moveScale > 0) {
      for (const rt of app.routes) {
        if (rt.cars1.length) stepLaneCars(rt.cars1, rt.len, 1, moveScale, dt);
        if (rt.cars2.length) stepLaneCars(rt.cars2, rt.len, -1, moveScale, dt);
      }
    }
    const ratio = app.trafficRatio;
    for (let i = 0; i < app.vehicles.length; i++) {
      const v = app.vehicles[i];
      if (v.activityRank > ratio) {
        dummy.position.set(0, -500, 0);
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        v.bodyMesh.setMatrixAt(v.bucketIdx, dummy.matrix);
        app.headlightMesh.setMatrixAt(i, dummy.matrix);
        app.taillightMesh.setMatrixAt(i, dummy.matrix);
        continue;
      }
      const s = sampleRoad(v.rt, v.dist);
      const dx = s.tx * v.dir;
      const dz = s.tz * v.dir;
      const rx = -dz * v.rt.laneOffset;
      const rz = dx * v.rt.laneOffset;
      const cx = s.x + rx;
      const cy = 0.25 + (s.y || 0);
      const cz = s.z + rz;
      const targetYaw = Math.atan2(dx, dz);
      const targetPitch = Math.max(-0.28, Math.min(0.28, -Math.atan2((s.ty || 0) * v.dir, 1)));
      if (v.yaw == null) {
        v.yaw = targetYaw;
        v.pitch = targetPitch;
      } else {
        const angK = app.reducedMotion ? 1 : (1 - Math.exp(-12 * dt));
        let dYaw = targetYaw - v.yaw;
        if (dYaw > Math.PI) dYaw -= Math.PI * 2;
        if (dYaw < -Math.PI) dYaw += Math.PI * 2;
        v.yaw += dYaw * angK;
        v.pitch += (targetPitch - v.pitch) * angK;
      }

      dummy.position.set(cx, cy, cz);
      dummy.rotation.order = "YXZ";
      dummy.rotation.set(v.pitch, v.yaw, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      v.bodyMesh.setMatrixAt(v.bucketIdx, dummy.matrix);

      // Position headlights & taillights at each vehicle type's actual front/rear bumper
      const hl = v.halfLen || 2.25;
      const fdx = Math.sin(v.yaw), fdz = Math.cos(v.yaw);
      dummy.position.set(cx + fdx * hl, cy + 0.72, cz + fdz * hl);
      dummy.updateMatrix();
      app.headlightMesh.setMatrixAt(i, dummy.matrix);

      dummy.position.set(cx - fdx * hl, cy + 0.78, cz - fdz * hl);
      if (v.braking) dummy.scale.set(1.45, 1.35, 1.2);
      dummy.updateMatrix();
      app.taillightMesh.setMatrixAt(i, dummy.matrix);
    }
    for (const m of app.carBodyMeshes) m.instanceMatrix.needsUpdate = true;
    app.headlightMesh.instanceMatrix.needsUpdate = true;
    app.taillightMesh.instanceMatrix.needsUpdate = true;
  }

  // Snowfall (slanted by live/forecast crosswind gusts!)
  if (app.snowPoints && app.snowPoints.visible && !app.reducedMotion) {
    const pos = app.snowPoints.geometry.attributes.position.array;
    app.snowPoints.position.set(camState.tx, 0, camState.tz);
    const windDrift = app.windGust >= 6 ? app.windGust * 2.2 : 0;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += (Math.sin(ts * 0.001 + i) * 3.5 + windDrift) * dt;
      if (pos[i] > 500) pos[i] -= 1000;
      pos[i + 1] -= 22 * dt;
      if (pos[i + 1] < 0) pos[i + 1] = 260;
    }
    app.snowPoints.geometry.attributes.position.needsUpdate = true;
  }

  // Rain streaks (slanted when crosswind gusts are strong!)
  if (app.rainLines && app.rainLines.visible && !app.reducedMotion) {
    const pos = app.rainLines.geometry.attributes.position.array;
    app.rainLines.position.set(camState.tx, 0, camState.tz);
    const dy = 115 * dt;
    const dxWind = app.windGust >= 8 ? app.windGust * 3.0 * dt : 0;
    for (let i = 0; i < pos.length; i += 6) {
      pos[i] += dxWind;
      pos[i + 3] += dxWind;
      if (pos[i] > 500) { pos[i] -= 1000; pos[i + 3] -= 1000; }
      pos[i + 1] -= dy;
      pos[i + 4] -= dy;
      if (pos[i + 1] < 0) {
        pos[i + 1] = 280;
        pos[i + 4] = 266;
      }
    }
    app.rainLines.geometry.attributes.position.needsUpdate = true;
  }

  renderer.render(scene, camera);

  fpsFrames++;
  if (ts - fpsLast >= 500) {
    $("st-fps").textContent = String(Math.round((fpsFrames * 1000) / (ts - fpsLast)));
    $("st-calls").textContent = String(renderer.info.render.calls);
    fpsFrames = 0;
    fpsLast = ts;
  }

  requestAnimationFrame(animate);
}

$("lang-seg")?.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-lang]");
  if (!b || b.dataset.lang === LANG) return;
  LANG = b.dataset.lang;
  try { localStorage.setItem("lang", LANG); } catch (_) {}
  applyLangUI();
});

// ---- 3D Search (local 3D cameras + 3D area landmarks + 2D fallback for cameras outside tile) ----
const DEMO_PLACES = [
  { name: "Leppävaara / Sello", sub: "Espoo · Kehä I", lat: 60.2191, lon: 24.8130, dist: 420 },
  { name: "Turunväylän risteys", sub: "Vt 1 · Kehä I · Espoo", lat: 60.2123, lon: 24.8195, dist: 480 },
  { name: "Perkkaa", sub: "Espoo · Kehä I", lat: 60.2145, lon: 24.8255, dist: 400 },
  { name: "Mäkkylä", sub: "Espoo · Turuntie", lat: 60.2220, lon: 24.8355, dist: 420 },
  { name: "Vermo", sub: "Espoo", lat: 60.2160, lon: 24.8415, dist: 460 },
  { name: "Laajalahti", sub: "Espoo · Kehä I", lat: 60.2030, lon: 24.8050, dist: 440 },
  { name: "Vallikallio", sub: "Espoo", lat: 60.2248, lon: 24.8100, dist: 420 },
  { name: "Kilo", sub: "Espoo · Turunväylä", lat: 60.2175, lon: 24.7830, dist: 440 },
  { name: "Pitäjänmäki", sub: "Helsinki · Vihdintie", lat: 60.2245, lon: 24.8505, dist: 460 },
  { name: "Konala", sub: "Helsinki · Kehä I", lat: 60.2295, lon: 24.8430, dist: 460 },
  { name: "Ruukinranta / Tapiola", sub: "Espoo · Kehä I", lat: 60.1995, lon: 24.8180, dist: 460 },
];

let lastLocX = Infinity, lastLocZ = Infinity, lastLocName = "";
function updateLiveLocation(force) {
  if (!app.tile) return;
  if (!force && Math.hypot(camState.tx - lastLocX, camState.tz - lastLocZ) < 35) return;
  lastLocX = camState.tx;
  lastLocZ = camState.tz;
  let best = DEMO_PLACES[0], bestD = Infinity;
  for (const pl of DEMO_PLACES) {
    if (pl._x == null) {
      const [px, pz] = lonLatToLocal(pl.lon, pl.lat, app.tile.center);
      pl._x = px; pl._z = pz;
    }
    const d = Math.hypot(pl._x - camState.tx, pl._z - camState.tz);
    if (d < bestD) { bestD = d; best = pl; }
  }
  const city = best.sub.includes("Helsinki") ? "Helsinki" : "Espoo";
  const label = `${best.name} (${city})`;
  if (!force && label === lastLocName) return;
  lastLocName = label;
  const meta = $("live-meta");
  if (meta) {
    meta.innerHTML = `<strong style="color:var(--text);font-weight:500">${escHtml(label)}</strong>${app.metaTail ? ` · ${escHtml(app.metaTail)}` : ""}`;
  }
}

const normText = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const escHtml = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function setupSearch() {
  const inp = $("camq"), ul = $("camres"), clr = $("camclr");
  if (!inp || !ul || !clr) return;
  let items = [], sel = -1;

  const syncClr = () => { clr.hidden = !inp.value; };
  const close = () => {
    ul.hidden = true;
    inp.setAttribute("aria-expanded", "false");
    inp.removeAttribute("aria-activedescendant");
    sel = -1;
  };
  const camTitle = (c) => (c.names && (c.names[LANG] || c.names.fi)) || c.name || c.id;
  const camClsAt = (c) => {
    if (app.slot < 24 && Array.isArray(c.h) && c.h[app.slot] !== undefined) {
      const idx = c.h[app.slot];
      return idx >= 0 && app.classes[idx] ? app.classes[idx] : "none";
    }
    return c.thin ? "ohut" : (c.cls || "none");
  };

  const runQuery = (raw) => {
    const q = normText(raw.trim());
    if (!q) return [];
    const words = q.split(/\s+/);
    const localIds = new Set((app.cameras || []).map((c) => c.id));
    const out = [];

    // 1. Local 3D cameras
    for (const c of app.cameras || []) {
      const title = camTitle(c);
      const hay = normText(`${title} ${c.name || ""} ${c.mun || ""} ${c.view || ""} ${c.road != null ? "tie road vt kt keha " + c.road : ""}`);
      if (!words.every((w) => hay.includes(w))) continue;
      out.push({ kind: "cam3d", cam: c, title, score: normText(title).startsWith(q) ? 0 : 1 });
    }
    // 2. Named 3D landmarks / districts
    for (const pl of DEMO_PLACES) {
      const hay = normText(`${pl.name} ${pl.sub}`);
      if (!words.every((w) => hay.includes(w))) continue;
      out.push({ kind: "place3d", place: pl, title: pl.name, score: normText(pl.name).startsWith(q) ? 2 : 3 });
    }
    out.sort((a, b) => a.score - b.score || a.title.localeCompare(b.title));

    // 3. Nationwide 2D camera fallback (for queries >= 2 chars when < 8 local hits)
    if (q.length >= 2 && out.length < 8 && app.allCameras) {
      const ext = [];
      for (const c of app.allCameras) {
        if (localIds.has(c.id)) continue;
        const title = camTitle(c);
        const hay = normText(`${title} ${c.name || ""} ${c.mun || ""} ${c.road != null ? "tie road vt kt " + c.road : ""}`);
        if (!words.every((w) => hay.includes(w))) continue;
        ext.push({ kind: "cam2d", cam: c, title, score: (normText(title).startsWith(q) ? 4 : 5) + (c.cls ? 0 : 0.5) });
      }
      ext.sort((a, b) => a.score - b.score || a.title.localeCompare(b.title));
      out.push(...ext.slice(0, Math.max(0, 8 - out.length)));
    }
    return out.slice(0, 8);
  };

  const pick = (i) => {
    const it = items[i];
    if (!it) return;
    close();
    inp.value = "";
    syncClr();
    if (window.innerWidth <= 720) {
      const key = $("key");
      if (key && !key.classList.contains("collapsed")) {
        key.classList.add("collapsed");
        $("d3-fold")?.setAttribute("aria-expanded", "false");
      }
    }
    if (it.kind === "cam3d") {
      openCameraCard(it.cam);
    } else if (it.kind === "place3d" && app.tile) {
      const [x, z] = lonLatToLocal(it.place.lon, it.place.lat, app.tile.center);
      camState.targetTx = x;
      camState.targetTz = z;
      camState.targetDist = it.place.dist || 420;
      for (const b of $("views")?.querySelectorAll("button") || []) b.setAttribute("aria-pressed", "false");
    } else if (it.kind === "cam2d") {
      location.href = `../?view=2d&cam=${encodeURIComponent(it.cam.id)}&lang=${encodeURIComponent(LANG)}`;
    }
  };

  const draw = () => {
    const L = T();
    if (!items.length) {
      ul.innerHTML = `<li><span class="blank" style="display:block;padding:8px 10px">${escHtml(L.camNone)}</span></li>`;
      ul.hidden = false;
      inp.setAttribute("aria-expanded", "true");
      inp.removeAttribute("aria-activedescendant");
      return;
    }
    ul.innerHTML = items.map((it, i) => {
      const active = i === sel;
      if (it.kind === "place3d") {
        return `<li><button type="button" class="cam" role="option" id="camopt-${i}" aria-selected="${active}" data-i="${i}">
          <span class="d3-pin" aria-hidden="true"></span><span>${escHtml(it.title)}</span><span class="k">${escHtml(L.place3d)}</span><small>${escHtml(it.place.sub)}</small></button></li>`;
      }
      const k = camClsAt(it.cam);
      const col = CLS_COLOR[k] || CLS_COLOR.none;
      const rightLbl = it.kind === "cam2d" ? L.map2d : (L.cls[k] || k);
      const sub = [it.cam.road != null ? (LANG === "en" ? `Road ${it.cam.road}` : `Tie ${it.cam.road}`) : "", it.cam.mun || ""].filter(Boolean).join(" · ");
      return `<li><button type="button" class="cam" role="option" id="camopt-${i}" aria-selected="${active}" data-i="${i}">
        <span class="sw" style="background:${col}"></span><span>${escHtml(it.title)}</span><span class="k">${escHtml(rightLbl)}</span>${sub ? `<small>${escHtml(sub)}</small>` : ""}</button></li>`;
    }).join("");
    ul.hidden = false;
    inp.setAttribute("aria-expanded", "true");
    if (sel >= 0) inp.setAttribute("aria-activedescendant", `camopt-${sel}`);
    else inp.removeAttribute("aria-activedescendant");
    ul.querySelectorAll("button[data-i]").forEach((b) => {
      b.onmousedown = (e) => { e.preventDefault(); pick(Number(b.dataset.i)); };
    });
  };

  inp.addEventListener("input", () => {
    syncClr();
    const q = inp.value.trim();
    if (!q) { items = []; close(); return; }
    items = runQuery(q);
    sel = -1;
    draw();
  });
  inp.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" && items.length) { sel = (sel + 1) % items.length; draw(); e.preventDefault(); }
    else if (e.key === "ArrowUp" && items.length) { sel = (sel - 1 + items.length) % items.length; draw(); e.preventDefault(); }
    else if (e.key === "Enter" && items.length) { pick(sel < 0 ? 0 : sel); e.preventDefault(); }
    else if (e.key === "Escape") { close(); }
  });
  inp.addEventListener("blur", () => setTimeout(close, 150));
  clr.addEventListener("click", () => { inp.value = ""; syncClr(); items = []; close(); inp.focus(); });
}

setupSearch();
applyLangUI();
initAll().catch((err) => console.error("Kelikamera 3D init failed:", err));
requestAnimationFrame(animate);
