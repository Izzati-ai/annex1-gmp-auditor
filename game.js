import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

// --- 0. PROCEDURAL WEB AUDIO ENGINE ---
class CleanroomAudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.hvacGain = null;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();
    this.startHVACAmbience();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.hvacGain && this.ctx) {
      this.hvacGain.gain.setTargetAtTime(this.muted ? 0 : 0.045, this.ctx.currentTime, 0.1);
    }
    return !this.muted;
  }

  startHVACAmbience() {
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 180;

    this.hvacGain = this.ctx.createGain();
    this.hvacGain.gain.value = this.muted ? 0 : 0.045;

    noise.connect(filter);
    filter.connect(this.hvacGain);
    this.hvacGain.connect(this.ctx.destination);
    noise.start();
  }

  playDoorSound(opening) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(opening ? 140 : 210, now);
    osc.frequency.exponentialRampToValueAtTime(opening ? 240 : 110, now + 0.35);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  playSmokeToggle(active) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(active ? 520 : 340, now);
    osc.frequency.exponentialRampToValueAtTime(active ? 880 : 180, now + 0.16);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  playTabletOpen() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.setValueAtTime(880, now + 0.07);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  playResult(isCorrect) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    if (isCorrect) {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.1);
      osc.frequency.setValueAtTime(783.99, now + 0.2);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.38);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.linearRampToValueAtTime(120, now + 0.3);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.32);
    }
  }

  playFootstep() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.08);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  playAlarmPulse() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(980, now);
    gain.gain.setValueAtTime(0.025, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }
}

const sfx = new CleanroomAudioEngine();

// --- 1. PIC/S ANNEX 1 (2022) DEFICIENCY DATABASE ---
const FINDINGS = [
  {
    id: 'CCS_01',
    room: 'Zone 1: QA War Room',
    section: 'Sections 2–3: CCS & PQS',
    title: 'Superficial CCS (Document Index Only)',
    clue: 'The site Contamination Control Strategy (CCS) binder is merely a list of SOP titles with no risk-based links across the 16 elements, no QRM residual risk justification, and no periodic review.',
    severity: 'Critical',
    priority: true,
    fda: '21 CFR 211.100 / ICH Q10',
    pos: [-8.5, 1.3, 15.5],
    color: 0x2563eb,
    label: 'Site CCS Master Binder'
  },
  {
    id: 'CCS_02',
    room: 'Zone 1: QA War Room',
    section: 'Sections 2–3: CCS & PQS',
    title: 'Deviations Closed as "Human Error"',
    clue: 'CAPA board shows 14 consecutive aseptic excursions closed as "Operator Retrained" with no systemic root cause or senior management escalation.',
    severity: 'Major',
    priority: false,
    fda: '21 CFR 211.192',
    pos: [8.5, 1.8, 17.5],
    color: 0xf8fafc,
    label: 'CAPA & Deviation Board'
  },
  {
    id: 'DI_01',
    room: 'Zone 1: QA War Room',
    section: 'Cross-Cutting: Data Integrity',
    title: 'Shared Logins & Uncontrolled EM Spreadsheets',
    clue: 'QA/SCADA terminal uses an unlocked spreadsheet for EM & media fill trending with audit trail disabled and a shared "Admin" password taped to the screen.',
    severity: 'Critical',
    priority: true,
    fda: '21 CFR Part 11 / ALCOA+',
    pos: [6.0, 1.2, 13.0],
    color: 0xeab308,
    label: 'QA & SCADA Data Terminal'
  },
  {
    id: 'PREM_01',
    room: 'Zone 2: Gowning Airlock',
    section: 'Section 4: Premises',
    title: 'Insufficient Pressure Differential (6 Pa < 10–15 Pa)',
    clue: 'Magnehelic differential pressure gauge between Grade B and Grade C reads 6 Pa (below the 10–15 Pa Annex 1 threshold) with no alarm or investigation.',
    severity: 'Major',
    priority: false,
    fda: '2004 Aseptic Guidance Sec. IV.A',
    pos: [-3.2, 1.9, 9.6],
    color: 0xef4444,
    label: 'Magnehelic Gauge #1 (6 Pa)',
    isGauge: true,
    gaugeText: '6 Pa [LOW!]'
  },
  {
    id: 'PREM_02',
    room: 'Zone 2: Gowning Airlock',
    section: 'Section 4: Premises',
    title: 'Airlock Interlock Bypassed & Missing Step-Over Bench',
    clue: 'Airlock interlock override key is engaged allowing both Grade D and Grade B doors to open simultaneously; changing room lacks a physical step-over bench.',
    severity: 'Critical',
    priority: false,
    fda: '21 CFR 211.42',
    pos: [5.5, 1.1, 6.0],
    color: 0xf97316,
    label: 'Gowning Bench & Interlock Box'
  },
  {
    id: 'PREM_03',
    room: 'Zone 3: Grade B Corridor',
    section: 'Section 4: Premises',
    title: 'Floor Drain Located Inside Grade B Area',
    clue: 'An open stainless-steel floor drain is present inside the Grade B aseptic corridor adjacent to the filling room entrance.',
    severity: 'Critical',
    priority: false,
    fda: '21 CFR 211.46',
    pos: [-8.0, 0.12, -1.5],
    color: 0x64748b,
    label: 'Grade B Floor Drain'
  },
  {
    id: 'UTIL_01',
    room: 'Zone 3: Grade B Corridor',
    section: 'Section 6: Utilities',
    title: 'WFI Loop & Nitrogen Filtration Deficiencies',
    clue: 'WFI loop HMI shows no continuous temperature recording and ignores elevated TOC trends; product-contact nitrogen lacks a sterilising-grade filter.',
    severity: 'Critical',
    priority: false,
    fda: '21 CFR 211.63 / 211.94',
    pos: [8.5, 1.5, -2.0],
    color: 0x0ea5e9,
    label: 'WFI & Nitrogen Utility Skid'
  },
  {
    id: 'PROD_STER',
    room: 'Zone 3: Grade B Corridor',
    section: 'Section 8: Terminal Sterilisation',
    title: 'Unvalidated Autoclave Load & Missing Leak Test',
    clue: 'Moist-heat steriliser lacks heat penetration studies, biological indicator (BI) load maps, and routine chamber air-leak rate tests.',
    severity: 'Major',
    priority: false,
    fda: '21 CFR 211.113',
    pos: [-9.2, 1.5, -4.2],
    color: 0x6366f1,
    label: 'Autoclave Steriliser Unit'
  },
  {
    id: 'PREM_04',
    room: 'Zone 4: Grade A/B Filling Suite',
    section: 'Section 4: Premises (Airflow)',
    title: 'Disrupted Grade A Unidirectional Airflow',
    clue: 'Smoke Wand reveals turbulent airflow eddies over open filling needles caused by equipment obstruction; no smoke study video exists in operation.',
    severity: 'Critical',
    priority: true,
    fda: '2004 Aseptic Guidance Sec. IV.A.1',
    pos: [3.2, 1.9, -6.4],
    color: 0x22c55e,
    label: 'Grade A Magnehelic & Smoke Hood',
    isGauge: true,
    gaugeText: '14 Pa [TURB]'
  },
  {
    id: 'PERS_01',
    room: 'Zone 4: Grade A/B Filling Suite',
    section: 'Section 7: Personnel',
    title: 'First-Air Violation & Expired Gowning Qualification',
    clue: 'Operator reaches directly over open sterile vials with rapid arm movements; badge scan confirms gowning qualification expired 3 months ago.',
    severity: 'Critical',
    priority: true,
    fda: '21 CFR 211.28 / 2004 Guidance Sec. V',
    pos: [0, 1.1, -10.5],
    color: 0x38bdf8,
    label: 'Aseptic Line Operator',
    isOperator: true
  },
  {
    id: 'PROD_01',
    room: 'Zone 4: Grade A/B Filling Suite',
    section: 'Section 8: Production (APS)',
    title: 'Inadequate Media Fill (APS) Worst-Case Design',
    clue: 'Media fill protocol omits corrective interventions, line-speed extremes, and semi-annual revalidation; growth-positive units lack species ID.',
    severity: 'Critical',
    priority: true,
    fda: '2004 Aseptic Guidance Sec. IX.A',
    pos: [-4.5, 1.1, -11.5],
    color: 0xf59e0b,
    label: 'APS Media Fill Station'
  },
  {
    id: 'PROD_02',
    room: 'Zone 4: Grade A/B Filling Suite',
    section: 'Section 8: Production (Filtration)',
    title: 'Missing PUPSIT on Sterilising Filter',
    clue: '0.22 µm sterilising filter assembly lacks Pre-Use Post-Sterilisation Integrity Testing (PUPSIT) and has no documented risk assessment.',
    severity: 'Critical',
    priority: true,
    fda: 'PIC/S Annex 1 Sec. 8.87',
    pos: [4.5, 1.3, -11.5],
    color: 0xa855f7,
    label: 'Sterilising Filter Skid'
  },
  {
    id: 'PROD_03',
    room: 'Zone 4: Grade A/B Filling Suite',
    section: 'Section 8: Production (Capping)',
    title: 'Vial Capping Outside Grade A Supply',
    clue: 'Partially stoppered vials exit the lyophiliser into Grade C air before crimping, with no Container Closure Integrity Testing (CCIT) in stability.',
    severity: 'Major',
    priority: false,
    fda: '2004 Aseptic Guidance Sec. VI.B',
    pos: [7.8, 1.2, -13.5],
    color: 0xec4899,
    label: 'Lyophiliser & Capping Line'
  },
  {
    id: 'EQUIP_01',
    room: 'Zone 5: QC & Sterility Isolator Lab',
    section: 'Section 5: Equipment',
    title: 'Isolator Glove Integrity & VHP Cycle Gap',
    clue: 'Sterility testing isolator Port #3 sleeve has a micro-tear; leak testing is overdue by 45 days and VHP decontamination lacks BI challenge data.',
    severity: 'Critical',
    priority: true,
    fda: '2004 Aseptic Guidance Sec. IV.E',
    pos: [-5.5, 1.3, -21.5],
    color: 0x10b981,
    label: 'Sterility Testing Isolator'
  },
  {
    id: 'EM_01',
    room: 'Zone 5: QC & Sterility Isolator Lab',
    section: 'Sections 9 & 10: EM & QC Sterility',
    title: 'Non-Representative Particle Tubing & Sterility Sampling',
    clue: 'Grade A particle counter uses 2.5m tubing with 90° bends; no sporicidal rotation is validated and sterility test samples exclude end-of-run vials.',
    severity: 'Major',
    priority: true,
    fda: '2004 Aseptic Guidance Sec. X / 21 CFR 211.167',
    pos: [5.5, 1.3, -21.5],
    color: 0x14b8a6,
    label: 'EM Particle & Sterility Bench'
  }
];

// --- 2. THREE.JS SCENE SETUP ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xcbd5e1);
scene.fog = new THREE.Fog(0xcbd5e1, 16, 48);

const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 1.7, 17.5);
camera.rotation.order = 'YXZ'; // Important for smooth mobile yaw + pitch rotation

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

const hemiLight = new THREE.HemisphereLight(0xffffff, 0x94a3b8, 1.15);
scene.add(hemiLight);
const dirLight = new THREE.DirectionalLight(0xffffff, 0.75);
dirLight.position.set(10, 20, 12);
dirLight.castShadow = true;
scene.add(dirLight);

// --- 3. CLEANROOM ARCHITECTURE & DOORS ---
const floor = new THREE.Mesh(
  new THREE.BoxGeometry(24, 0.2, 46),
  new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3 })
);
floor.position.set(0, 0, -3);
floor.receiveShadow = true;
scene.add(floor);

const grid = new THREE.GridHelper(46, 46, 0x94a3b8, 0xcbd5e1);
grid.position.set(0, 0.11, -3);
scene.add(grid);

const wallMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc });
const glassWallMat = new THREE.MeshPhysicalMaterial({
  color: 0x7dd3fc, transparent: true, opacity: 0.35, roughness: 0.1
});

const wallColliders = [];
function addWall(w, h, d, x, y, z, mat = wallMat, solid = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  scene.add(mesh);
  if (solid) {
    wallColliders.push({
      minX: x - w / 2 - 0.35,
      maxX: x + w / 2 + 0.35,
      minZ: z - d / 2 - 0.35,
      maxZ: z + d / 2 + 0.35
    });
  }
  return mesh;
}

addWall(24, 4.4, 0.4, 0, 2.2, 20);
addWall(24, 4.4, 0.4, 0, 2.2, -26);
addWall(0.4, 4.4, 46, -12, 2.2, -3);
addWall(0.4, 4.4, 46, 12, 2.2, -3);

function addPartitionWithDoor(zPos, mat = wallMat) {
  addWall(10.4, 4.4, 0.35, -6.8, 2.2, zPos, mat, true);
  addWall(10.4, 4.4, 0.35, 6.8, 2.2, zPos, mat, true);
  addWall(3.2, 1.4, 0.35, 0, 3.7, zPos, mat, false);
}

addPartitionWithDoor(10);
addPartitionWithDoor(2);
addPartitionWithDoor(-6, glassWallMat);
addPartitionWithDoor(-16);

const doors = [];
function createSlidingDoor(zPos, name) {
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.25 });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(3.1, 2.95, 0.18), doorMat);
  mesh.position.set(0, 1.5, zPos);
  scene.add(mesh);
  const doorObj = { name, mesh, closedX: 0, openX: -2.9, isOpen: false, z: zPos };
  doors.push(doorObj);
  return doorObj;
}

createSlidingDoor(10, 'Airlock Entry Door');
createSlidingDoor(2, 'Airlock Exit Door');
createSlidingDoor(-6, 'Filling Suite Door');
createSlidingDoor(-16, 'QC Isolator Door');

const rabsHood = new THREE.Mesh(new THREE.BoxGeometry(11, 2.6, 4.5), glassWallMat);
rabsHood.position.set(0, 1.8, -11);
scene.add(rabsHood);

// --- 4. MAGNEHELIC GAUGES & PROPS ---
function createGaugeTexture(title, reading, isAlert) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = isAlert ? '#ef4444' : '#38bdf8';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 240, 240);

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MAGNEHELIC ΔP', 128, 48);

  ctx.beginPath();
  ctx.arc(128, 130, 56, 0, Math.PI * 2);
  ctx.strokeStyle = isAlert ? '#ef4444' : '#22c55e';
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.fillStyle = isAlert ? '#fca5a5' : '#86efac';
  ctx.font = 'bold 24px monospace';
  ctx.fillText(reading, 128, 138);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(title, 128, 222);
  return new THREE.CanvasTexture(canvas);
}

const inspectableMeshes = [];
const citedState = new Map();
let operatorArm = null;

FINDINGS.forEach((item) => {
  if (item.isOperator) {
    const group = new THREE.Group();
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.9, 0.4), new THREE.MeshStandardMaterial({ color: 0xffffff }));
    torso.position.y = 1.15;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), new THREE.MeshStandardMaterial({ color: 0xbae6fd }));
    head.position.y = 1.85;
    operatorArm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.75, 0.22), new THREE.MeshStandardMaterial({ color: 0x38bdf8 }));
    operatorArm.position.set(0.48, 1.35, -0.2);
    group.add(torso, head, operatorArm);
    group.position.set(item.pos[0], 0, item.pos[2]);
    scene.add(group);
    torso.userData.finding = item;
    head.userData.finding = item;
    inspectableMeshes.push(torso, head);
  } else if (item.isGauge) {
    const tex = createGaugeTexture(item.label, item.gaugeText, true);
    const gaugeMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 0.85, 0.16),
      new THREE.MeshStandardMaterial({ map: tex })
    );
    gaugeMesh.position.set(...item.pos);
    gaugeMesh.userData.finding = item;
    scene.add(gaugeMesh);
    inspectableMeshes.push(gaugeMesh);
  } else {
    const geo = item.id === 'PREM_03'
      ? new THREE.CylinderGeometry(0.45, 0.45, 0.08, 20)
      : new THREE.BoxGeometry(1.15, 1.15, 1.15);
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: item.color, roughness: 0.35 }));
    mesh.position.set(...item.pos);
    mesh.castShadow = true;
    mesh.userData.finding = item;
    scene.add(mesh);
    inspectableMeshes.push(mesh);
  }
});

// --- 5. SMOKE STUDY PARTICLE SYSTEM ---
let smokeEnabled = false;
const smokeCount = 280;
const smokeGeo = new THREE.BufferGeometry();
const smokePositions = new Float32Array(smokeCount * 3);
for (let i = 0; i < smokeCount; i++) {
  smokePositions[i * 3] = (Math.random() - 0.5) * 9;
  smokePositions[i * 3 + 1] = 0.8 + Math.random() * 2.2;
  smokePositions[i * 3 + 2] = -11 + (Math.random() - 0.5) * 3.8;
}
smokeGeo.setAttribute('position', new THREE.BufferAttribute(smokePositions, 3));
const smokeParticles = new THREE.Points(
  smokeGeo,
  new THREE.PointsMaterial({ color: 0xffffff, size: 0.14, transparent: true, opacity: 0.78 })
);
smokeParticles.visible = false;
scene.add(smokeParticles);

// --- 6. HYBRID DESKTOP + MOBILE TOUCH CONTROLS ---
const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
if (isTouchDevice) {
  document.body.classList.add('touch-mode');
}

const controls = new PointerLockControls(camera, document.body);
const blocker = document.getElementById('blocker');
const tabletModal = document.getElementById('tabletModal');
const summaryModal = document.getElementById('summaryModal');
const hoverPrompt = document.getElementById('hoverPrompt');

let gameActive = false;

function enterGame() {
  sfx.init();
  blocker.style.display = 'none';
  gameActive = true;
  if (!isTouchDevice) {
    controls.lock();
  }
}

document.getElementById('startBtn').addEventListener('click', enterGame);
controls.addEventListener('lock', () => { blocker.style.display = 'none'; gameActive = true; });
controls.addEventListener('unlock', () => {
  if (!isTouchDevice && tabletModal.classList.contains('hidden') && summaryModal.classList.contains('hidden')) {
    blocker.style.display = 'flex';
    gameActive = false;
  }
});

// Virtual Joystick & Touch Look State
let joyVec = { x: 0, y: 0 };
let joyTouchId = null;
const joystickZone = document.getElementById('joystickZone');
const joystickStick = document.getElementById('joystickStick');

joystickZone.addEventListener('touchstart', (e) => {
  e.preventDefault();
  const t = e.changedTouches[0];
  joyTouchId = t.identifier;
  updateJoystick(t);
}, { passive: false });

joystickZone.addEventListener('touchmove', (e) => {
  e.preventDefault();
  for (const t of e.changedTouches) {
    if (t.identifier === joyTouchId) updateJoystick(t);
  }
}, { passive: false });

function resetJoystick() {
  joyTouchId = null;
  joyVec = { x: 0, y: 0 };
  joystickStick.style.transform = 'translate(0px, 0px)';
}
joystickZone.addEventListener('touchend', resetJoystick);
joystickZone.addEventListener('touchcancel', resetJoystick);

function updateJoystick(touch) {
  const rect = joystickZone.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const maxR = 40;
  let dx = touch.clientX - cx;
  let dy = touch.clientY - cy;
  const dist = Math.hypot(dx, dy);
  if (dist > maxR) {
    dx = (dx / dist) * maxR;
    dy = (dy / dist) * maxR;
  }
  joystickStick.style.transform = `translate(${dx}px, ${dy}px)`;
  joyVec.x = dx / maxR;
  joyVec.y = dy / maxR;
}

// Right-Side Touch Drag for Camera Look
let lookTouchId = null;
let lastLookX = 0;
let lastLookY = 0;
let yaw = 0;
let pitch = 0;
const lookZone = document.getElementById('lookZone');

lookZone.addEventListener('touchstart', (e) => {
  if (lookTouchId !== null) return;
  const t = e.changedTouches[0];
  lookTouchId = t.identifier;
  lastLookX = t.clientX;
  lastLookY = t.clientY;
}, { passive: true });

lookZone.addEventListener('touchmove', (e) => {
  for (const t of e.changedTouches) {
    if (t.identifier === lookTouchId) {
      const dx = t.clientX - lastLookX;
      const dy = t.clientY - lastLookY;
      lastLookX = t.clientX;
      lastLookY = t.clientY;
      yaw -= dx * 0.0055;
      pitch = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, pitch - dy * 0.0055));
      camera.rotation.y = yaw;
      camera.rotation.x = pitch;
    }
  }
}, { passive: true });

lookZone.addEventListener('touchend', (e) => {
  for (const t of e.changedTouches) {
    if (t.identifier === lookTouchId) lookTouchId = null;
  }
});

// Shared Action Triggers (Keyboard + Mobile Buttons)
function toggleSmoke() {
  smokeEnabled = !smokeEnabled;
  smokeParticles.visible = smokeEnabled;
  sfx.playSmokeToggle(smokeEnabled);
  document.getElementById('smokeStatus').textContent = smokeEnabled ? 'ACTIVE' : 'OFF';
  document.getElementById('btnSmoke').classList.toggle('active', smokeEnabled);
}

function toggleAudio() {
  const isOn = sfx.toggleMute();
  document.getElementById('audioStatus').textContent = isOn ? 'ON' : 'MUTED';
  document.getElementById('btnMute').textContent = isOn ? 'AUDIO' : 'MUTED';
}

function toggleNearestDoor() {
  for (const d of doors) {
    if (camera.position.distanceTo(new THREE.Vector3(0, 1.7, d.z)) < 4.5) {
      d.isOpen = !d.isOpen;
      sfx.playDoorSound(d.isOpen);
    }
  }
}

document.getElementById('btnSmoke').addEventListener('click', toggleSmoke);
document.getElementById('btnMute').addEventListener('click', toggleAudio);
document.getElementById('btnDoor').addEventListener('click', toggleNearestDoor);
document.getElementById('btnReport').addEventListener('click', openSummary);
document.getElementById('btnInspect').addEventListener('click', () => {
  if (hoveredFinding) {
    activeFinding = hoveredFinding;
    sfx.playTabletOpen();
    openTablet(activeFinding);
  }
});

const keys = {};
document.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.code === 'KeyF') toggleSmoke();
  if (e.code === 'KeyM') toggleAudio();
  if (e.code === 'KeyE') toggleNearestDoor();
  if (e.code === 'Tab') { e.preventDefault(); openSummary(); }
});
document.addEventListener('keyup', (e) => { keys[e.code] = false; });

const raycaster = new THREE.Raycaster();
let hoveredFinding = null;
let activeFinding = null;

document.addEventListener('mousedown', () => {
  if (isTouchDevice || !controls.isLocked || !hoveredFinding) return;
  activeFinding = hoveredFinding;
  sfx.playTabletOpen();
  controls.unlock();
  openTablet(activeFinding);
});

function openTablet(item) {
  gameActive = false;
  document.getElementById('findingSection').textContent = `${item.room} | ${item.section}`;
  document.getElementById('fdaTag').textContent = `FDA: ${item.fda}`;
  document.getElementById('findingTitle').textContent = `${item.label} — ${item.title}`;
  document.getElementById('findingClue').textContent = item.clue;
  document.getElementById('feedbackBox').classList.add('hidden');
  tabletModal.classList.remove('hidden');
}

document.querySelectorAll('.sev-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (!activeFinding) return;
    const chosen = btn.dataset.sev;
    const isCorrect = chosen === activeFinding.severity;
    citedState.set(activeFinding.id, { chosen, isCorrect });
    sfx.playResult(isCorrect);

    const fb = document.getElementById('feedbackBox');
    fb.className = `feedback ${isCorrect ? 'correct' : 'wrong'}`;
    fb.innerHTML = isCorrect
      ? `<b>Accurate Classification (${activeFinding.severity})!</b> Logged to Annex 1 Inspection Report.`
      : `<b>Classification Mismatch:</b> You selected <b>${chosen}</b>, but PIC/S Annex 1 guidance classifies this as <b>${activeFinding.severity}</b>.`;
    fb.classList.remove('hidden');

    document.getElementById('scoreCount').textContent = `${citedState.size} / ${FINDINGS.length}`;
    if (citedState.size === FINDINGS.length) {
      setTimeout(openSummary, 1100);
    }
  });
});

document.getElementById('closeTabletBtn').addEventListener('click', () => {
  tabletModal.classList.add('hidden');
  gameActive = true;
  if (!isTouchDevice) controls.lock();
});

document.getElementById('resumeFromSummaryBtn').addEventListener('click', () => {
  summaryModal.classList.add('hidden');
  gameActive = true;
  if (!isTouchDevice) controls.lock();
});

function openSummary() {
  gameActive = false;
  if (!isTouchDevice) controls.unlock();
  tabletModal.classList.add('hidden');
  let exact = 0;
  const missed = [];
  FINDINGS.forEach((f) => {
    const rec = citedState.get(f.id);
    if (rec && rec.isCorrect) exact++;
    if (!rec && f.priority) missed.push(`${f.room} — ${f.title}`);
  });
  document.getElementById('summaryStats').innerHTML = `
    <p style="margin:8px 0;"><b>Deficiencies Cited:</b> ${citedState.size} / ${FINDINGS.length}</p>
    <p style="margin-bottom:8px;"><b>Exact Severity Classifications:</b> ${exact} / ${FINDINGS.length}</p>
  `;
  const list = document.getElementById('missedList');
  list.innerHTML = missed.length
    ? missed.map((m) => `<li>${m}</li>`).join('')
    : '<li style="color:#4ade80;">All 7 Inspector Priority Findings identified!</li>';
  summaryModal.classList.remove('hidden');
}

// --- 7. DOWNLOADABLE OFFICIAL AUDIT REPORT ---
document.getElementById('downloadReportBtn').addEventListener('click', () => {
  const dateStr = new Date().toISOString().split('T')[0];
  let rowsHtml = '';
  FINDINGS.forEach((f, idx) => {
    const rec = citedState.get(f.id);
    const status = rec ? `Cited as ${rec.chosen} (${rec.isCorrect ? 'Exact Match' : 'Actual: ' + f.severity})` : 'NOT IDENTIFIED';
    rowsHtml += `<tr>
      <td>${idx + 1}</td>
      <td>${f.room}<br><small>${f.section}</small></td>
      <td><b>${f.title}</b><br>${f.clue}</td>
      <td>${f.severity}${f.priority ? ' ★' : ''}</td>
      <td>${f.fda}</td>
      <td>${status}</td>
    </tr>`;
  });

  const reportHtml = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>PIC/S Annex 1 GMP Inspection Report - ${dateStr}</title>
<style>
  body { font-family: Arial, sans-serif; margin: 28px; color: #1e293b; }
  h1 { color: #0f172a; border-bottom: 3px solid #0284c7; padding-bottom: 8px; }
  .meta { background: #f1f5f9; padding: 14px; border-radius: 6px; margin: 16px 0; }
  table { width: 100%; border-collapse: collapse; margin-top: 18px; font-size: 13px; }
  th, td { border: 1px solid #cbd5e1; padding: 10px; text-align: left; vertical-align: top; }
  th { background: #0f172a; color: #fff; }
  tr:nth-child(even) { background: #f8fafc; }
</style></head><body>
  <h1>GMP Sterile Manufacturing Inspection Report (PIC/S Annex 1: 2022)</h1>
  <div class="meta">
    <b>Inspection Date:</b> ${dateStr} &nbsp;|&nbsp;
    <b>Deficiencies Cited:</b> ${citedState.size} / ${FINDINGS.length} &nbsp;|&nbsp;
    <b>Reference Standard:</b> PIC/S PE 009-16 (Annex 1) &amp; US FDA 21 CFR 211
  </div>
  <table>
    <thead><tr><th>#</th><th>Zone &amp; Section</th><th>Observation &amp; Objective Evidence</th><th>Annex 1 Rating</th><th>FDA Overlap</th><th>Auditor Result</th></tr></thead>
    <tbody>${rowsHtml}</tbody>
  </table>
</body></html>`;

  const blob = new Blob([reportHtml], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `PICS-Annex1-Inspection-Report-${dateStr}.html`;
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById('downloadJsonBtn').addEventListener('click', () => {
  const payload = {
    timestamp: new Date().toISOString(),
    citedCount: citedState.size,
    totalFindings: FINDINGS.length,
    findings: FINDINGS.map((f) => ({ ...f, auditorEntry: citedState.get(f.id) || null }))
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'annex1-audit-log.json';
  a.click();
  URL.revokeObjectURL(url);
});

// --- 8. COLLISION & ROOM DETECTION ---
function checkCollision(nextX, nextZ) {
  for (const w of wallColliders) {
    if (nextX > w.minX && nextX < w.maxX && nextZ > w.minZ && nextZ < w.maxZ) return true;
  }
  for (const d of doors) {
    if (!d.isOpen && Math.abs(nextX) < 1.65 && Math.abs(nextZ - d.z) < 0.45) return true;
  }
  return false;
}

function updateZoneHud(z) {
  const label = document.getElementById('zoneLabel');
  if (z > 10) label.textContent = 'Zone 1: QA War Room';
  else if (z > 2) label.textContent = 'Zone 2: Gowning Airlock';
  else if (z > -6) label.textContent = 'Zone 3: Grade B Corridor';
  else if (z > -16) label.textContent = 'Zone 4: Grade A/B Filling';
  else label.textContent = 'Zone 5: QC Isolator Lab';
}

// --- 9. MAIN GAME LOOP ---
const clock = new THREE.Clock();
let stepAccumulator = 0;
let alarmAccumulator = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = clock.getDelta();
  const elapsed = clock.getElapsedTime();

  doors.forEach((d) => {
    const targetX = d.isOpen ? d.openX : d.closedX;
    d.mesh.position.x = THREE.MathUtils.lerp(d.mesh.position.x, targetX, dt * 6);
  });

  if (gameActive) {
    const prevX = camera.position.x;
    const prevZ = camera.position.z;
    const speed = 6.2 * dt;
    let moving = false;

    // Desktop keyboard movement
    if (keys['KeyW']) { controls.moveForward(speed); moving = true; }
    if (keys['KeyS']) { controls.moveForward(-speed); moving = true; }
    if (keys['KeyA']) { controls.moveRight(-speed); moving = true; }
    if (keys['KeyD']) { controls.moveRight(speed); moving = true; }

    // Mobile virtual joystick movement
    if (Math.abs(joyVec.x) > 0.08 || Math.abs(joyVec.y) > 0.08) {
      const forward = new THREE.Vector3();
      camera.getWorldDirection(forward);
      forward.y = 0;
      forward.normalize();
      const right = new THREE.Vector3().crossVectors(forward, camera.up).normalize();

      camera.position.addScaledVector(forward, -joyVec.y * speed);
      camera.position.addScaledVector(right, joyVec.x * speed);
      moving = true;
    }

    if (checkCollision(camera.position.x, prevZ)) camera.position.x = prevX;
    if (checkCollision(camera.position.x, camera.position.z)) camera.position.z = prevZ;

    if (moving) {
      stepAccumulator += dt;
      if (stepAccumulator > 0.42) {
        sfx.playFootstep();
        stepAccumulator = 0;
      }
    }

    if (camera.position.distanceTo(new THREE.Vector3(-3.2, 1.7, 9.6)) < 4.5) {
      alarmAccumulator += dt;
      if (alarmAccumulator > 1.4) {
        sfx.playAlarmPulse();
        alarmAccumulator = 0;
      }
    }

    updateZoneHud(camera.position.z);
  }

  if (operatorArm) {
    operatorArm.rotation.x = Math.sin(elapsed * 3.5) * 0.65 - 0.5;
  }

  if (smokeEnabled) {
    const pos = smokeGeo.attributes.position.array;
    for (let i = 0; i < smokeCount; i++) {
      pos[i * 3] += Math.sin(elapsed * 4 + i) * 0.015;
      pos[i * 3 + 1] -= 0.018;
      if (pos[i * 3 + 1] < 0.7) pos[i * 3 + 1] = 2.9;
    }
    smokeGeo.attributes.position.needsUpdate = true;
  }

  raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
  const hits = raycaster.intersectObjects(inspectableMeshes);
  let nearDoor = null;
  for (const d of doors) {
    if (camera.position.distanceTo(new THREE.Vector3(0, 1.7, d.z)) < 4.0) {
      nearDoor = d;
      break;
    }
  }

  const btnInspect = document.getElementById('btnInspect');
  const btnDoor = document.getElementById('btnDoor');

  if (hits.length > 0 && hits[0].distance < 7.0) {
    hoveredFinding = hits[0].object.userData.finding;
    hoverPrompt.textContent = `${hoveredFinding.label}`;
    hoverPrompt.classList.remove('hidden');
    btnInspect.classList.remove('hidden');
    btnDoor.classList.add('hidden');
  } else if (nearDoor) {
    hoveredFinding = null;
    hoverPrompt.textContent = `${nearDoor.name} (${nearDoor.isOpen ? 'Open' : 'Closed'})`;
    hoverPrompt.classList.remove('hidden');
    btnInspect.classList.add('hidden');
    btnDoor.classList.remove('hidden');
  } else {
    hoveredFinding = null;
    hoverPrompt.classList.add('hidden');
    btnInspect.classList.add('hidden');
    btnDoor.classList.add('hidden');
  }

  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
