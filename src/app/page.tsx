"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  RotateCcw,
  Eye,
  EyeOff,
  Share2,
  Sparkles,
  Maximize2,
  Play,
  Pause,
  Zap,
  Globe,
  Volume2,
  VolumeX,
  Video,
} from "lucide-react";

type PresetId = "custom" | "sgrA" | "gargantua" | "m87";

interface BlackHolePreset {
  id: PresetId;
  label: string;
  massSolar: number;
  visualMass: number;
  spinSpeed: number;
  lensing: number;
  jetsDefault: boolean;
  subtitle: string;
}

const PRESETS: BlackHolePreset[] = [
  {
    id: "custom",
    label: "Stellar",
    massSolar: 15,
    visualMass: 15,
    spinSpeed: 1.2,
    lensing: 1.0,
    jetsDefault: false,
    subtitle: "Interactive Raymarched Sandbox",
  },
  {
    id: "sgrA",
    label: "Sgr A*",
    massSolar: 4_300_000,
    visualMass: 32,
    spinSpeed: 2.6,
    lensing: 1.15,
    jetsDefault: false,
    subtitle: "Milky Way Center · Spin 0.90",
  },
  {
    id: "gargantua",
    label: "Gargantua",
    massSolar: 100_000_000,
    visualMass: 62,
    spinSpeed: 3.4,
    lensing: 1.45,
    jetsDefault: false,
    subtitle: "Interstellar · Spin 0.998 (lore)",
  },
  {
    id: "m87",
    label: "M87*",
    massSolar: 6_500_000_000,
    visualMass: 96,
    spinSpeed: 1.8,
    lensing: 1.3,
    jetsDefault: true,
    subtitle: "Messier 87 · 6.5B M☉ + Polar Jets",
  },
];

const HUD_LINKS = [
  { href: "/black-holes", label: "Learn" },
  { href: "/types", label: "Types" },
  { href: "/guide", label: "Guide" },
  { href: "/about", label: "About" },
  { href: "/references", label: "Sources" },
];

function formatDistance(km: number): string {
  if (km >= 1_000_000_000) return `${(km / 1_000_000_000).toFixed(1)}B km`;
  if (km >= 1_000_000) return `${(km / 1_000_000).toFixed(1)}M km`;
  if (km >= 10_000) return `${(km / 1_000).toFixed(1)}k km`;
  return `${km.toFixed(1)} km`;
}

function formatMass(m: number): string {
  if (m >= 1_000_000_000) return `${(m / 1_000_000_000).toFixed(1)}B M☉`;
  if (m >= 1_000_000) return `${(m / 1_000_000).toFixed(1)}M M☉`;
  return `${m} M☉`;
}

// High-contrast procedural Earth texture
function createEarthTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "#0f172a");
  grad.addColorStop(0.5, "#0369a1");
  grad.addColorStop(1, "#0f172a");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  ctx.fillStyle = "#15803d";
  const continents = [
    [90, 75, 48, 35],
    [120, 145, 28, 42],
    [250, 70, 52, 28],
    [255, 130, 38, 48],
    [345, 78, 72, 42],
    [410, 165, 32, 22],
  ];
  for (const [x, y, rx, ry] of continents) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "rgba(180, 130, 70, 0.45)";
  ctx.beginPath();
  ctx.ellipse(260, 118, 26, 12, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(355, 92, 34, 14, -0.05, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#f1f5f9";
  ctx.fillRect(0, 0, 512, 16);
  ctx.fillRect(0, 240, 512, 16);

  ctx.fillStyle = "rgba(255, 255, 255, 0.42)";
  for (let i = 0; i < 65; i++) {
    const cx = Math.random() * 512;
    const cy = 20 + Math.random() * 216;
    const cr = 8 + Math.random() * 28;
    ctx.beginPath();
    ctx.ellipse(cx, cy, cr * 2.1, cr * 0.38, Math.random() * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Cinematic IMAX-grade Raymarched Black Hole Shader
const FRAGMENT_SHADER = `
  precision highp float;

  uniform vec2 uResolution;
  uniform float uTime;
  uniform vec3 uCamPos;
  uniform vec3 uCamRight;
  uniform vec3 uCamUp;
  uniform vec3 uCamForward;
  uniform float uMass;
  uniform float uSpin;
  uniform float uLensing;

  varying vec2 vUv;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = p * 2.07 + vec3(13.1, 7.7, 5.3);
      a *= 0.5;
    }
    return v;
  }

  vec3 starfield(vec3 dir) {
    vec3 p = normalize(dir);
    float band = exp(-abs(p.y * 2.5 + p.x * 0.45)) * 0.3;
    float neb = fbm(p * 4.5) * band;
    vec3 col = vec3(0.01, 0.015, 0.03) + vec3(0.2, 0.14, 0.32) * neb;

    vec3 cell = floor(p * 300.0);
    float h = hash(cell);
    if (h > 0.99) {
      float b = smoothstep(0.99, 1.0, h) * 1.8;
      vec3 tint = mix(vec3(0.7, 0.85, 1.0), vec3(1.0, 0.85, 0.65), hash(cell + 7.1));
      col += tint * b;
    }
    return col;
  }

  vec3 diskColor(float temp, float doppler) {
    vec3 cWhite = vec3(1.0, 0.98, 0.94);
    vec3 cGold = vec3(1.0, 0.68, 0.24);
    vec3 cOrange = vec3(0.95, 0.32, 0.06);
    vec3 cDark = vec3(0.28, 0.05, 0.01);

    vec3 base = temp > 0.72
      ? mix(cGold, cWhite, (temp - 0.72) / 0.28)
      : temp > 0.35
      ? mix(cOrange, cGold, (temp - 0.35) / 0.37)
      : mix(cDark, cOrange, temp / 0.35);

    vec3 blueShift = vec3(0.78, 0.92, 1.0);
    vec3 redShift = vec3(1.0, 0.36, 0.14);
    vec3 shift = doppler > 0.0
      ? mix(vec3(1.0), blueShift, clamp(doppler * 0.6, 0.0, 0.7))
      : mix(vec3(1.0), redShift, clamp(-doppler * 0.7, 0.0, 0.8));

    float beaming = pow(max(0.24, 1.0 + doppler * 0.65), 1.75);
    return base * shift * beaming;
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution.xy) / uResolution.y;
    float fov = 1.05;
    vec3 rd = normalize(uCamForward * fov + uCamRight * uv.x + uCamUp * uv.y);
    vec3 ro = uCamPos;

    float rs = 0.72 + (uMass / 100.0) * 1.15;
    float innerR = rs * 1.55;
    float outerR = rs * 5.6;

    vec3 p = ro;
    vec3 v = rd;
    vec3 accColor = vec3(0.0);
    float alpha = 0.0;
    bool hitHorizon = false;
    float minDist = 999.0;

    float stepBase = 0.085 + rs * 0.018;

    for (int i = 0; i < 96; i++) {
      float r = length(p);
      minDist = min(minDist, r);

      if (r < rs * 1.01) {
        hitHorizon = true;
        break;
      }

      if (r > 36.0 && i > 14) break;

      float force = (1.65 * rs * uLensing) / max(r * r * r, 0.01);
      float stepSize = clamp(r * 0.078, stepBase * 0.42, 0.82);
      v = normalize(v - p * force * stepSize);

      vec3 nextP = p + v * stepSize;

      float diskThickness = rs * 0.24 * (1.0 + 0.16 * (r / outerR));
      if (abs(p.y) < diskThickness && r > innerR && r < outerR) {
        float radialNorm = 1.0 - (r - innerR) / (outerR - innerR);
        float angle = atan(p.z, p.x);

        float swirl = angle + uTime * uSpin * 1.45 / pow(max(r, 0.5), 0.78);
        vec3 nPos = vec3(cos(swirl) * r * 1.35, p.y * 5.2, sin(swirl) * r * 1.35);
        float gas = fbm(nPos + vec3(0.0, uTime * 0.22, 0.0));
        float streaks = 0.55 + 0.45 * sin(r * 13.5 - uTime * uSpin * 1.4 + gas * 5.5);

        float verticalFade = smoothstep(diskThickness, 0.0, abs(p.y));
        float edgeFade = smoothstep(innerR, innerR + rs * 0.22, r) * smoothstep(outerR, outerR - rs * 0.9, r);
        float density = verticalFade * edgeFade * (0.4 + 0.95 * gas) * streaks;

        vec3 tangent = normalize(vec3(-p.z, 0.0, p.x));
        float doppler = -dot(tangent, v);

        float temp = clamp(radialNorm * 0.92 + gas * 0.42, 0.0, 1.0);
        vec3 col = diskColor(temp, doppler);

        float sampleAlpha = density * stepSize * 2.25;
        accColor += (1.0 - alpha) * col * sampleAlpha * 2.05;
        alpha = min(1.0, alpha + sampleAlpha * 0.88);
        if (alpha > 0.985) break;
      }

      p = nextP;
    }

    vec3 finalCol = accColor;
    if (!hitHorizon) {
      vec3 bg = starfield(v);
      finalCol += (1.0 - alpha) * bg;
    }

    float photonRing = exp(-abs(minDist - rs * 1.46) * 24.0);
    if (!hitHorizon) {
      finalCol += vec3(1.0, 0.82, 0.48) * photonRing * 1.35;
    }

    float halo = exp(-abs(uv.y) * 9.0) * exp(-length(uv) * 2.4) * 0.24 * uLensing;
    finalCol += vec3(1.0, 0.62, 0.22) * halo;

    float vig = 1.0 - smoothstep(0.55, 1.35, length(uv));
    finalCol *= (0.78 + 0.22 * vig);

    finalCol = (finalCol * (2.51 * finalCol + 0.03)) / (finalCol * (2.43 * finalCol + 0.59) + 0.14);
    gl_FragColor = vec4(clamp(finalCol, 0.0, 1.0), 1.0);
  }
`;

export default function RealisticBlackHole() {
  const mountRef = useRef<HTMLDivElement>(null);

  const [activePreset, setActivePreset] = useState<PresetId>("gargantua");
  const [solarMasses, setSolarMasses] = useState(62);
  const [spinSpeed, setSpinSpeed] = useState(3.4);
  const [lensingIntensity, setLensingIntensity] = useState(1.45);
  const [showHUD, setShowHUD] = useState(true);
  const [copied, setCopied] = useState(false);

  const [autoOrbit, setAutoOrbit] = useState(false);
  const [showJets, setShowJets] = useState(false);
  const [timeDilationText, setTimeDilationText] = useState("1.04×");
  const [earthActive, setEarthActive] = useState(false);

  // Live Web Audio Black Hole Drone + Recording Stream
  const [soundOn, setSoundOn] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const droneOscRef = useRef<OscillatorNode | null>(null);
  const subOscRef = useRef<OscillatorNode | null>(null);
  const audioDestRef = useRef<MediaStreamAudioDestinationNode | null>(null);

  const toggleSound = () => {
    if (!soundOn) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = audioCtxRef.current ?? new AudioCtx();
      audioCtxRef.current = ctx;

      if (ctx.state === "suspended") ctx.resume();

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
      masterGain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 1.2);
      masterGain.connect(ctx.destination);

      // Route audio into MediaStreamDestination so 10s video recorder captures it
      const dest = ctx.createMediaStreamDestination();
      masterGain.connect(dest);
      audioDestRef.current = dest;

      const drone = ctx.createOscillator();
      drone.type = "sine";
      drone.frequency.value = 56 - (solarMasses / 100) * 20 + spinSpeed * 2.2;
      drone.connect(masterGain);
      drone.start();

      const sub = ctx.createOscillator();
      sub.type = "triangle";
      sub.frequency.value = drone.frequency.value * 1.49;
      const subFilter = ctx.createBiquadFilter();
      subFilter.type = "lowpass";
      subFilter.frequency.value = 110;
      sub.connect(subFilter);
      subFilter.connect(masterGain);
      sub.start();

      droneOscRef.current = drone;
      subOscRef.current = sub;
      setSoundOn(true);
    } else {
      droneOscRef.current?.stop();
      subOscRef.current?.stop();
      droneOscRef.current = null;
      subOscRef.current = null;
      audioDestRef.current = null;
      setSoundOn(false);
    }
  };

  // Built-in 10-second WebGL canvas + Web Audio drone recorder
  const record10sClip = () => {
    const canvas = mountRef.current?.querySelector("canvas");
    if (!canvas || isRecording) return;

    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
      ? "video/webm;codecs=vp9,opus"
      : MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
      ? "video/webm;codecs=vp9"
      : "video/webm";

    const canvasStream = canvas.captureStream(30);
    const tracks = [...canvasStream.getVideoTracks()];

    // Merge live black hole drone audio if currently playing
    if (soundOn && audioDestRef.current) {
      tracks.push(...audioDestRef.current.stream.getAudioTracks());
    }

    const stream = new MediaStream(tracks);
    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: 6_000_000,
    });

    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `blackhole-${activePreset}-10s.webm`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      setIsRecording(false);
    };

    setIsRecording(true);
    recorder.start();

    setTimeout(() => {
      if (recorder.state !== "inactive") recorder.stop();
    }, 10_000);
  };

  useEffect(() => {
    if (soundOn && droneOscRef.current && subOscRef.current && audioCtxRef.current) {
      const baseFreq = 56 - (solarMasses / 100) * 20 + spinSpeed * 2.2;
      droneOscRef.current.frequency.setTargetAtTime(baseFreq, audioCtxRef.current.currentTime, 0.25);
      subOscRef.current.frequency.setTargetAtTime(
        baseFreq * 1.49,
        audioCtxRef.current.currentTime,
        0.25
      );
    }
  }, [solarMasses, spinSpeed, soundOn]);

  useEffect(() => {
    return () => {
      droneOscRef.current?.stop();
      subOscRef.current?.stop();
      audioCtxRef.current?.close?.();
    };
  }, []);

  const stateRef = useRef({
    solarMasses,
    spinSpeed,
    lensingIntensity,
    autoOrbit,
    showJets,
  });
  useEffect(() => {
    stateRef.current = {
      solarMasses,
      spinSpeed,
      lensingIntensity,
      autoOrbit,
      showJets,
    };
  }, [solarMasses, spinSpeed, lensingIntensity, autoOrbit, showJets]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const p = params.get("p") as PresetId | null;
    const m = Number(params.get("m"));
    const s = Number(params.get("s"));

    if (p && PRESETS.some((pr) => pr.id === p)) {
      const preset = PRESETS.find((pr) => pr.id === p)!;
      setActivePreset(preset.id);
      setSolarMasses(m >= 1 && m <= 100 ? m : preset.visualMass);
      setSpinSpeed(s >= 0.2 && s <= 4 ? s : preset.spinSpeed);
      setLensingIntensity(preset.lensing);
      setShowJets(preset.jetsDefault);
    }
  }, []);

  const dropEarthTriggerRef = useRef<(() => void) | null>(null);

  const currentPresetObj = PRESETS.find((p) => p.id === activePreset) || PRESETS[2];
  const displayMassSolar =
    activePreset === "custom" ? solarMasses : currentPresetObj.massSolar;

  const rsKm = displayMassSolar * 2.9532;
  const photonSphereKm = rsKm * 1.5;

  const applyPreset = (preset: BlackHolePreset) => {
    setActivePreset(preset.id);
    setSolarMasses(preset.visualMass);
    setSpinSpeed(preset.spinSpeed);
    setLensingIntensity(preset.lensing);
    setShowJets(preset.jetsDefault);
  };

  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.autoClear = false;
    container.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    camera.position.set(0, 1.85, 11.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 3.8;
    controls.maxDistance = 24;
    controls.enablePan = false;
    controls.autoRotateSpeed = 1.15;

    const bgScene = new THREE.Scene();
    const bgCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      uResolution: {
        value: new THREE.Vector2(
          width * renderer.getPixelRatio(),
          height * renderer.getPixelRatio()
        ),
      },
      uTime: { value: 0 },
      uCamPos: { value: new THREE.Vector3() },
      uCamRight: { value: new THREE.Vector3() },
      uCamUp: { value: new THREE.Vector3() },
      uCamForward: { value: new THREE.Vector3() },
      uMass: { value: stateRef.current.solarMasses },
      uSpin: { value: stateRef.current.spinSpeed },
      uLensing: { value: stateRef.current.lensingIntensity },
    };

    const quadGeo = new THREE.PlaneGeometry(2, 2);
    const quadMat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      depthWrite: false,
      depthTest: false,
    });
    bgScene.add(new THREE.Mesh(quadGeo, quadMat));

    const fgScene = new THREE.Scene();

    const sunLight = new THREE.DirectionalLight(0xfff5e6, 2.8);
    sunLight.position.set(10, 6, 10);
    fgScene.add(sunLight);
    fgScene.add(new THREE.AmbientLight(0x334155, 0.75));

    const jetCount = 1600;
    const jetPos = new Float32Array(jetCount * 3);
    const jetCol = new Float32Array(jetCount * 3);
    const jetSpeed = new Float32Array(jetCount);
    const jetDir = new Float32Array(jetCount);

    for (let i = 0; i < jetCount; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      const h = 1.1 + Math.random() * 11;
      const spread = 0.06 + (h / 11) * 0.85;
      const angle = Math.random() * Math.PI * 2;
      const rad = Math.random() * spread;

      jetDir[i] = dir;
      jetSpeed[i] = 5 + Math.random() * 9;

      jetPos[i * 3] = Math.cos(angle) * rad;
      jetPos[i * 3 + 1] = dir * h;
      jetPos[i * 3 + 2] = Math.sin(angle) * rad;

      const fade = 1 - h / 12.5;
      jetCol[i * 3] = 0.48 + 0.52 * fade;
      jetCol[i * 3 + 1] = 0.78 + 0.22 * fade;
      jetCol[i * 3 + 2] = 1.0;
    }

    const jetGeo = new THREE.BufferGeometry();
    jetGeo.setAttribute("position", new THREE.BufferAttribute(jetPos, 3));
    jetGeo.setAttribute("color", new THREE.BufferAttribute(jetCol, 3));
    const jetMat = new THREE.PointsMaterial({
      size: 0.12,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const polarJets = new THREE.Points(jetGeo, jetMat);
    polarJets.visible = false;
    fgScene.add(polarJets);

    const earthGroup = new THREE.Group();
    const earthTex = createEarthTexture();
    const earthGeo = new THREE.SphereGeometry(0.45, 32, 32);
    const earthMat = new THREE.MeshStandardMaterial({
      map: earthTex,
      roughness: 0.55,
      metalness: 0.12,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthGroup.add(earthMesh);

    const atmoGeo = new THREE.SphereGeometry(0.51, 32, 32);
    const atmoMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      depthWrite: false,
    });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    earthGroup.add(atmoMesh);

    earthGroup.visible = false;
    fgScene.add(earthGroup);

    const debrisCount = 350;
    const debrisPos = new Float32Array(debrisCount * 3);
    const debrisCol = new Float32Array(debrisCount * 3);
    for (let i = 0; i < debrisCount; i++) {
      debrisCol[i * 3] = 1.0;
      debrisCol[i * 3 + 1] = 0.5 + Math.random() * 0.4;
      debrisCol[i * 3 + 2] = 0.15;
    }
    const debrisGeo = new THREE.BufferGeometry();
    debrisGeo.setAttribute("position", new THREE.BufferAttribute(debrisPos, 3));
    debrisGeo.setAttribute("color", new THREE.BufferAttribute(debrisCol, 3));
    const debrisMat = new THREE.PointsMaterial({
      size: 0.11,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const debrisPoints = new THREE.Points(debrisGeo, debrisMat);
    debrisPoints.visible = false;
    fgScene.add(debrisPoints);

    const earthState = {
      active: false,
      r: 9.2,
      angle: 0.6,
      height: 1.4,
    };

    dropEarthTriggerRef.current = () => {
      earthState.active = true;
      earthState.r = 9.2;
      earthState.angle = Math.atan2(camera.position.z, camera.position.x) + 0.7;
      earthState.height = 1.3;
      earthGroup.visible = true;
      earthGroup.scale.set(1, 1, 1);
      earthMat.emissive.setHex(0x000000);
      earthMat.emissiveIntensity = 0;
      atmoMat.color.setHex(0x38bdf8);
      atmoMat.opacity = 0.34;
      debrisPoints.visible = false;
      setEarthActive(true);
    };

    const camForward = new THREE.Vector3();
    const camRight = new THREE.Vector3();
    const camUp = new THREE.Vector3();

    let lastTime = performance.now();
    let elapsed = 0;
    let lastDilationUpdate = 0;
    let animId: number;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      const {
        solarMasses: mass,
        spinSpeed: speed,
        lensingIntensity: lens,
        autoOrbit: orbitOn,
        showJets: jetsOn,
      } = stateRef.current;

      controls.autoRotate = orbitOn;
      controls.update();

      camera.getWorldDirection(camForward).normalize();
      camRight.crossVectors(camForward, camera.up).normalize();
      camUp.crossVectors(camRight, camForward).normalize();

      uniforms.uTime.value = elapsed;
      uniforms.uCamPos.value.copy(camera.position);
      uniforms.uCamForward.value.copy(camForward);
      uniforms.uCamRight.value.copy(camRight);
      uniforms.uCamUp.value.copy(camUp);
      uniforms.uMass.value = mass;
      uniforms.uSpin.value = speed;
      uniforms.uLensing.value = lens;

      const rs = 0.72 + (mass / 100.0) * 1.15;

      if (now - lastDilationUpdate > 160) {
        lastDilationUpdate = now;
        const camDist = camera.position.length();
        const rsEffective = rs * 2.2;
        const ratio = Math.min(0.996, rsEffective / Math.max(camDist, rsEffective + 0.02));
        const gamma = 1 / Math.sqrt(1 - ratio);
        if (gamma >= 3.2) {
          const years = (gamma - 2.2) * 1.8;
          setTimeDilationText(`1 hr = ${years.toFixed(1)} yrs`);
        } else {
          setTimeDilationText(`${gamma.toFixed(2)}×`);
        }
      }

      polarJets.visible = jetsOn;
      if (jetsOn) {
        const jPos = jetGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < jetCount; i++) {
          let y = jPos[i * 3 + 1] + jetDir[i] * jetSpeed[i] * dt * (0.7 + speed * 0.25);
          if (Math.abs(y) > 12.0) {
            y = jetDir[i] * (rs * 0.92);
          }
          jPos[i * 3 + 1] = y;
        }
        jetGeo.attributes.position.needsUpdate = true;
        polarJets.rotation.y += dt * 0.6;
      }

      if (earthState.active) {
        const pull = 1 + (1 / Math.max(earthState.r - rs * 0.7, 0.7)) * 1.65;
        earthState.r -= dt * 1.55 * pull;
        earthState.angle += dt * (1.0 + pull * 0.72);
        earthState.height *= Math.max(0, 1 - dt * 1.15);

        const ex = Math.cos(earthState.angle) * earthState.r;
        const ez = Math.sin(earthState.angle) * earthState.r;
        earthGroup.position.set(ex, earthState.height, ez);
        earthGroup.lookAt(0, 0, 0);
        earthMesh.rotation.y += dt * 1.8;

        const stretch = 1 + Math.max(0, (5.8 - earthState.r) * 1.35);
        const squish = Math.max(0.3, 1 / Math.sqrt(stretch));
        earthGroup.scale.set(squish, squish, stretch);

        const closeness = Math.min(1, Math.max(0, 1 - (earthState.r - rs) / 6.2));
        if (closeness > 0.22) {
          const heat = (closeness - 0.22) / 0.78;
          earthMat.emissive.setRGB(heat * 1.0, heat * 0.3, heat * 0.05);
          earthMat.emissiveIntensity = heat * 2.1;
          atmoMat.color.setRGB(0.22 + heat * 0.78, 0.74 - heat * 0.42, 0.97 - heat * 0.85);
          atmoMat.opacity = 0.34 + heat * 0.35;

          debrisPoints.visible = true;
          const dArr = debrisGeo.attributes.position.array as Float32Array;
          for (let i = 0; i < debrisCount; i++) {
            const lag = (i / debrisCount) * 0.85 * heat;
            const dAngle = earthState.angle - lag;
            const dR = earthState.r + lag * 1.2 + (Math.random() - 0.5) * 0.22 * heat;
            dArr[i * 3] = Math.cos(dAngle) * dR;
            dArr[i * 3 + 1] = earthState.height + (Math.random() - 0.5) * 0.2 * heat;
            dArr[i * 3 + 2] = Math.sin(dAngle) * dR;
          }
          debrisGeo.attributes.position.needsUpdate = true;
        }

        if (earthState.r <= rs * 1.05) {
          earthState.active = false;
          earthGroup.visible = false;
          debrisPoints.visible = false;
          setEarthActive(false);
        }
      }

      renderer.clear();
      renderer.render(bgScene, bgCamera);
      renderer.clearDepth();
      renderer.render(fgScene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      const pr = renderer.getPixelRatio();
      uniforms.uResolution.value.set(w * pr, h * pr);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      controls.dispose();
      renderer.dispose();
      earthTex.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleShare = () => {
    const url = `${window.location.origin}?p=${activePreset}&m=${solarMasses}&s=${spinSpeed}`;
    navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100dvh",
        overflow: "hidden",
        backgroundColor: "#020205",
        color: "#ffffff",
        fontFamily: "system-ui, -apple-system, sans-serif",
        userSelect: "none",
        touchAction: "none",
      }}
    >
      <div
        ref={mountRef}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          zIndex: 0,
          cursor: "grab",
        }}
      />

      {showHUD && (
        <header
          style={{
            position: "absolute",
            top: "14px",
            left: "14px",
            right: "14px",
            zIndex: 10,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: "10px",
            pointerEvents: "none",
          }}
        >
          <div>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                borderRadius: "9999px",
                border: "1px solid rgba(245, 158, 11, 0.35)",
                backgroundColor: "rgba(245, 158, 11, 0.12)",
                padding: "4px 10px",
                fontSize: "10px",
                fontWeight: 600,
                letterSpacing: "0.1em",
                color: "#fcd34d",
                backdropFilter: "blur(8px)",
              }}
            >
              <Sparkles size={12} />
              FAIZAL UNPLUGGED LAB
            </div>
            <h1
              style={{
                marginTop: "6px",
                marginBottom: 0,
                fontSize: "22px",
                fontWeight: 700,
                letterSpacing: "-0.02em",
              }}
            >
              {activePreset === "custom" ? "Relativistic Black Hole" : currentPresetObj.label}
            </h1>
            <p style={{ marginTop: "2px", fontSize: "11px", color: "#a1a1aa" }}>
              {currentPresetObj.subtitle}
            </p>

            {/* Educational Site Navigation Links */}
            <nav
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "6px",
                marginTop: "8px",
                pointerEvents: "auto",
              }}
            >
              {HUD_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  style={{
                    textDecoration: "none",
                    fontSize: "10px",
                    fontWeight: 600,
                    color: "#e4e4e7",
                    backgroundColor: "rgba(255,255,255,0.1)",
                    border: "1px solid rgba(255,255,255,0.18)",
                    borderRadius: "9999px",
                    padding: "4px 10px",
                    backdropFilter: "blur(8px)",
                  }}
                >
                  {item.label} ↗
                </Link>
              ))}
            </nav>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, minmax(76px, 1fr))",
              gap: "8px",
              borderRadius: "10px",
              border: "1px solid rgba(255,255,255,0.12)",
              backgroundColor: "rgba(9,9,11,0.68)",
              padding: "8px 12px",
              backdropFilter: "blur(12px)",
            }}
          >
            <div>
              <p style={{ margin: 0, fontSize: "9px", textTransform: "uppercase", color: "#a1a1aa" }}>
                Horizon
              </p>
              <p style={{ margin: "2px 0 0", fontFamily: "monospace", fontSize: "12px", fontWeight: 600, color: "#fbbf24" }}>
                {formatDistance(rsKm)}
              </p>
            </div>
            <div>
              <p style={{ margin: 0, fontSize: "9px", textTransform: "uppercase", color: "#a1a1aa" }}>
                Photon
              </p>
              <p style={{ margin: "2px 0 0", fontFamily: "monospace", fontSize: "12px", fontWeight: 600, color: "#f4f4f5" }}>
                {formatDistance(photonSphereKm)}
              </p>
            </div>
            <div>
              <p style={{ margin: 0, fontSize: "9px", textTransform: "uppercase", color: "#a1a1aa" }}>
                Time Flow
              </p>
              <p style={{ margin: "2px 0 0", fontFamily: "monospace", fontSize: "12px", fontWeight: 600, color: "#38bdf8" }}>
                {timeDilationText}
              </p>
            </div>
          </div>
        </header>
      )}

      <div
        style={{
          position: "fixed",
          bottom: "max(14px, env(safe-area-inset-bottom))",
          left: "12px",
          right: "12px",
          zIndex: 20,
          margin: "0 auto",
          maxWidth: "520px",
          borderRadius: "16px",
          border: "1px solid rgba(255,255,255,0.12)",
          backgroundColor: "rgba(9,9,11,0.84)",
          padding: "12px 14px",
          boxShadow: "0 20px 50px rgba(0,0,0,0.65)",
          backdropFilter: "blur(16px)",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "6px",
            marginBottom: "8px",
          }}
        >
          {PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                onClick={() => applyPreset(preset)}
                style={{
                  borderRadius: "8px",
                  border: isActive
                    ? "1px solid rgba(245, 158, 11, 0.7)"
                    : "1px solid rgba(255, 255, 255, 0.1)",
                  backgroundColor: isActive
                    ? "rgba(245, 158, 11, 0.2)"
                    : "rgba(255, 255, 255, 0.05)",
                  color: isActive ? "#fcd34d" : "#d4d4d8",
                  padding: "6px 4px",
                  fontSize: "11px",
                  fontWeight: isActive ? 600 : 500,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "6px",
            marginBottom: "10px",
          }}
        >
          <button
            onClick={() => setAutoOrbit((v) => !v)}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "4px",
              borderRadius: "8px",
              border: autoOrbit
                ? "1px solid rgba(56, 189, 248, 0.65)"
                : "1px solid rgba(255, 255, 255, 0.1)",
              backgroundColor: autoOrbit
                ? "rgba(56, 189, 248, 0.18)"
                : "rgba(255, 255, 255, 0.06)",
              color: autoOrbit ? "#7dd3fc" : "#d4d4d8",
              padding: "6px 2px",
              fontSize: "10px",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            {autoOrbit ? <Pause size={12} /> : <Play size={12} />}
            {autoOrbit ? "Orbiting" : "Orbit"}
          </button>

          <button
            onClick={() => setShowJets((v) => !v)}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "4px",
              borderRadius: "8px",
              border: showJets
                ? "1px solid rgba(96, 165, 250, 0.7)"
                : "1px solid rgba(255, 255, 255, 0.1)",
              backgroundColor: showJets
                ? "rgba(59, 130, 246, 0.22)"
                : "rgba(255, 255, 255, 0.06)",
              color: showJets ? "#93c5fd" : "#d4d4d8",
              padding: "6px 2px",
              fontSize: "10px",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            <Zap size={12} /> Jets
          </button>

          <button
            onClick={() => dropEarthTriggerRef.current?.()}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "4px",
              borderRadius: "8px",
              border: earthActive
                ? "1px solid rgba(251, 113, 133, 0.75)"
                : "1px solid rgba(255, 255, 255, 0.1)",
              backgroundColor: earthActive
                ? "rgba(244, 63, 94, 0.22)"
                : "rgba(255, 255, 255, 0.06)",
              color: earthActive ? "#fda4af" : "#d4d4d8",
              padding: "6px 2px",
              fontSize: "10px",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            <Globe size={12} />
            {earthActive ? "Falling..." : "Drop Earth"}
          </button>

          <button
            onClick={toggleSound}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "4px",
              borderRadius: "8px",
              border: soundOn
                ? "1px solid rgba(52, 211, 153, 0.75)"
                : "1px solid rgba(255, 255, 255, 0.1)",
              backgroundColor: soundOn
                ? "rgba(16, 185, 129, 0.2)"
                : "rgba(255, 255, 255, 0.06)",
              color: soundOn ? "#6ee7b7" : "#d4d4d8",
              padding: "6px 2px",
              fontSize: "10px",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            {soundOn ? <Volume2 size={12} /> : <VolumeX size={12} />}
            {soundOn ? "On" : "Sound"}
          </button>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "12px",
          }}
        >
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "10px", marginBottom: "4px" }}>
              <span style={{ color: "#d4d4d8" }}>Mass</span>
              <span style={{ fontFamily: "monospace", color: "#fbbf24" }}>{formatMass(displayMassSolar)}</span>
            </div>
            <input
              type="range"
              min={1}
              max={100}
              value={solarMasses}
              onChange={(e) => {
                setActivePreset("custom");
                setSolarMasses(Number(e.target.value));
              }}
              style={{ width: "100%", accentColor: "#f59e0b", cursor: "pointer" }}
            />
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "10px", marginBottom: "4px" }}>
              <span style={{ color: "#d4d4d8" }}>Spin</span>
              <span style={{ fontFamily: "monospace", color: "#fbbf24" }}>{spinSpeed.toFixed(1)}×</span>
            </div>
            <input
              type="range"
              min={0.2}
              max={4}
              step={0.1}
              value={spinSpeed}
              onChange={(e) => setSpinSpeed(Number(e.target.value))}
              style={{ width: "100%", accentColor: "#f59e0b", cursor: "pointer" }}
            />
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "10px", marginBottom: "4px" }}>
              <span style={{ color: "#d4d4d8" }}>Lensing</span>
              <span style={{ fontFamily: "monospace", color: "#fbbf24" }}>{(lensingIntensity * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min={0.2}
              max={1.6}
              step={0.1}
              value={lensingIntensity}
              onChange={(e) => setLensingIntensity(Number(e.target.value))}
              style={{ width: "100%", accentColor: "#f59e0b", cursor: "pointer" }}
            />
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "10px" }}>
          <button
            onClick={() => applyPreset(PRESETS[2])}
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              borderRadius: "10px",
              border: "none",
              backgroundColor: "rgba(255,255,255,0.1)",
              color: "#fff",
              padding: "8px 0",
              fontSize: "12px",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            <RotateCcw size={14} /> Reset
          </button>

          <button
            onClick={() => setShowHUD((v) => !v)}
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              borderRadius: "10px",
              border: "none",
              backgroundColor: "rgba(255,255,255,0.1)",
              color: "#fff",
              padding: "8px 0",
              fontSize: "12px",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            {showHUD ? <EyeOff size={14} /> : <Eye size={14} />}
            {showHUD ? "Hide HUD" : "Show HUD"}
          </button>

          <button
            onClick={record10sClip}
            disabled={isRecording}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "5px",
              borderRadius: "10px",
              border: isRecording
                ? "1px solid rgba(244, 63, 94, 0.8)"
                : "none",
              backgroundColor: isRecording
                ? "rgba(244, 63, 94, 0.25)"
                : "rgba(255,255,255,0.1)",
              color: isRecording ? "#fda4af" : "#fff",
              padding: "8px 10px",
              fontSize: "12px",
              fontWeight: 500,
              cursor: isRecording ? "wait" : "pointer",
              whiteSpace: "nowrap",
            }}
            title="Record a clean 10-second video clip"
          >
            <Video size={14} /> {isRecording ? "Rec..." : "10s"}
          </button>

          <button
            onClick={() => document.documentElement.requestFullscreen?.()}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "10px",
              border: "none",
              backgroundColor: "rgba(255,255,255,0.1)",
              color: "#fff",
              padding: "8px 12px",
              cursor: "pointer",
            }}
            title="Fullscreen for Recording"
          >
            <Maximize2 size={14} />
          </button>

          <button
            onClick={handleShare}
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              borderRadius: "10px",
              border: "none",
              backgroundColor: "#f59e0b",
              color: "#000",
              padding: "8px 0",
              fontSize: "12px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <Share2 size={14} /> {copied ? "Copied!" : "Share"}
          </button>
        </div>
      </div>
    </main>
  );
}