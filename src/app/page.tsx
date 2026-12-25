"use client";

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
  ArrowDownCircle,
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
    subtitle: "Interactive Sandbox",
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

export default function RealisticBlackHole() {
  const mountRef = useRef<HTMLDivElement>(null);

  const [activePreset, setActivePreset] = useState<PresetId>("custom");
  const [solarMasses, setSolarMasses] = useState(15);
  const [spinSpeed, setSpinSpeed] = useState(1.2);
  const [lensingIntensity, setLensingIntensity] = useState(1.0);
  const [showHUD, setShowHUD] = useState(true);
  const [copied, setCopied] = useState(false);

  // Upgrade 1 & 2 States
  const [autoOrbit, setAutoOrbit] = useState(false);
  const [showJets, setShowJets] = useState(false);
  const [timeDilationText, setTimeDilationText] = useState("1.04×");
  const [probeActive, setProbeActive] = useState(false);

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

  // Ref to trigger probe drop inside Three.js loop
  const dropProbeTriggerRef = useRef<(() => void) | null>(null);

  const currentPresetObj = PRESETS.find((p) => p.id === activePreset) || PRESETS[0];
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

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#020205");

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 1000);
    camera.position.set(0, 3.2, 16);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 4.2;
    controls.maxDistance = 40;
    controls.enablePan = false;
    controls.autoRotateSpeed = 1.4;

    // 1. Event Horizon
    const horizonGeo = new THREE.SphereGeometry(1.6, 64, 64);
    const horizonMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const eventHorizon = new THREE.Mesh(horizonGeo, horizonMat);
    scene.add(eventHorizon);

    // 2. Photon Ring
    const photonGeo = new THREE.RingGeometry(1.61, 1.72, 128);
    const photonMat = new THREE.MeshBasicMaterial({
      color: 0xffd27d,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
    });
    const photonRing = new THREE.Mesh(photonGeo, photonMat);
    scene.add(photonRing);

    // 3. Gravitational Lensing Halo
    const lensCanvas = document.createElement("canvas");
    lensCanvas.width = 512;
    lensCanvas.height = 512;
    const lctx = lensCanvas.getContext("2d")!;
    const grad = lctx.createRadialGradient(256, 256, 95, 256, 256, 250);
    grad.addColorStop(0.0, "rgba(0,0,0,0)");
    grad.addColorStop(0.28, "rgba(255, 220, 150, 0.85)");
    grad.addColorStop(0.45, "rgba(255, 130, 30, 0.5)");
    grad.addColorStop(0.75, "rgba(180, 45, 5, 0.15)");
    grad.addColorStop(1.0, "rgba(0,0,0,0)");
    lctx.fillStyle = grad;
    lctx.fillRect(0, 0, 512, 512);

    const lensTex = new THREE.CanvasTexture(lensCanvas);
    const lensMat = new THREE.SpriteMaterial({
      map: lensTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const lensSprite = new THREE.Sprite(lensMat);
    lensSprite.scale.set(9.5, 9.5, 1);
    scene.add(lensSprite);

    // 4. Relativistic Polar Jets (Twin Plasma Beams)
    const jetCount = 1800;
    const jetPos = new Float32Array(jetCount * 3);
    const jetCol = new Float32Array(jetCount * 3);
    const jetSpeed = new Float32Array(jetCount);
    const jetDir = new Float32Array(jetCount);

    for (let i = 0; i < jetCount; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      const h = 1.6 + Math.random() * 14;
      const spread = 0.08 + (h / 14) * 1.15;
      const angle = Math.random() * Math.PI * 2;
      const rad = Math.random() * spread;

      jetDir[i] = dir;
      jetSpeed[i] = 6 + Math.random() * 10;

      jetPos[i * 3] = Math.cos(angle) * rad;
      jetPos[i * 3 + 1] = dir * h;
      jetPos[i * 3 + 2] = Math.sin(angle) * rad;

      const fade = 1 - h / 16;
      jetCol[i * 3] = 0.45 + 0.55 * fade;
      jetCol[i * 3 + 1] = 0.72 + 0.28 * fade;
      jetCol[i * 3 + 2] = 1.0;
    }

    const jetGeo = new THREE.BufferGeometry();
    jetGeo.setAttribute("position", new THREE.BufferAttribute(jetPos, 3));
    jetGeo.setAttribute("color", new THREE.BufferAttribute(jetCol, 3));
    const jetMat = new THREE.PointsMaterial({
      size: 0.14,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const polarJets = new THREE.Points(jetGeo, jetMat);
    polarJets.visible = false;
    scene.add(polarJets);

    // 5. Spaghettification Probe
    const probeGeo = new THREE.SphereGeometry(0.18, 24, 24);
    const probeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const probeMesh = new THREE.Mesh(probeGeo, probeMat);
    probeMesh.visible = false;
    scene.add(probeMesh);

    const probeState = {
      active: false,
      r: 12,
      angle: 0.4,
      height: 1.5,
      progress: 0,
    };

    dropProbeTriggerRef.current = () => {
      probeState.active = true;
      probeState.r = 12.5;
      probeState.angle = Math.atan2(camera.position.z, camera.position.x) + 0.65;
      probeState.height = 1.4;
      probeState.progress = 0;
      probeMesh.visible = true;
      probeMesh.scale.set(1, 1, 1);
      probeMat.color.setHex(0x38bdf8);
      setProbeActive(true);
    };

    // 6. Accretion Disk with Dynamic Doppler Beaming
    const buildDisk = (count: number, innerR: number, outerR: number, verticalWarp: number) => {
      const geo = new THREE.BufferGeometry();
      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      const radii = new Float32Array(count);
      const angles = new Float32Array(count);
      const speeds = new Float32Array(count);
      const tempFactor = new Float32Array(count);

      for (let i = 0; i < count; i++) {
        const tRand = Math.pow(Math.random(), 1.8);
        const r = innerR + tRand * (outerR - innerR);
        const theta = Math.random() * Math.PI * 2;
        const h = (Math.random() - 0.5) * (0.08 + r * 0.025) * verticalWarp;

        radii[i] = r;
        angles[i] = theta;
        speeds[i] = 2.4 / Math.pow(r, 1.35);
        tempFactor[i] = tRand;

        positions[i * 3] = Math.cos(theta) * r;
        positions[i * 3 + 1] = h;
        positions[i * 3 + 2] = Math.sin(theta) * r;

        colors[i * 3] = 1.0;
        colors[i * 3 + 1] = 0.7;
        colors[i * 3 + 2] = 0.3;
      }

      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

      const mat = new THREE.PointsMaterial({
        size: 0.09,
        vertexColors: true,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      return { points: new THREE.Points(geo, mat), geo, radii, angles, speeds, tempFactor, count };
    };

    const mainDisk = buildDisk(6000, 2.05, 8.8, 1.0);
    mainDisk.points.rotation.z = 0.08;
    scene.add(mainDisk.points);

    const warpedArc = buildDisk(2400, 1.9, 4.4, 2.2);
    warpedArc.points.rotation.x = Math.PI / 2 - 0.15;
    scene.add(warpedArc.points);

    // 7. Background Starfield
    const starCount = 2500;
    const starPos = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 45 + Math.random() * 120;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPos[i * 3 + 2] = r * Math.cos(phi);

      const tint = Math.random();
      const sCol =
        tint > 0.8
          ? new THREE.Color("#a8c7ff")
          : tint > 0.6
          ? new THREE.Color("#ffd9b3")
          : new THREE.Color("#ffffff");
      starColors[i * 3] = sCol.r;
      starColors[i * 3 + 1] = sCol.g;
      starColors[i * 3 + 2] = sCol.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute("color", new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.22,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    const camDir = new THREE.Vector3();
    const velVec = new THREE.Vector3();
    let lastTime = performance.now();
    let lastDilationUpdate = 0;
    let animId: number;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const {
        solarMasses: mass,
        spinSpeed: speed,
        lensingIntensity: lens,
        autoOrbit: orbitOn,
        showJets: jetsOn,
      } = stateRef.current;

      controls.autoRotate = orbitOn;
      controls.update();

      const scaleFactor = 0.65 + (mass / 100) * 1.15;
      const horizonR = 1.6 * scaleFactor;
      eventHorizon.scale.setScalar(scaleFactor);
      photonRing.scale.setScalar(scaleFactor);
      photonRing.quaternion.copy(camera.quaternion);

      // Update Gravitational Time Dilation readout (throttled to ~6 Hz)
      if (now - lastDilationUpdate > 160) {
        lastDilationUpdate = now;
        const camDist = camera.position.length();
        const rsEffective = horizonR * 1.9;
        const ratio = Math.min(0.996, rsEffective / Math.max(camDist, rsEffective + 0.02));
        const gamma = 1 / Math.sqrt(1 - ratio);
        if (gamma >= 3.2) {
          const years = (gamma - 2.2) * 1.8;
          setTimeDilationText(`1 hr = ${years.toFixed(1)} yrs`);
        } else {
          setTimeDilationText(`${gamma.toFixed(2)}×`);
        }
      }

      // Update Lensing Glow
      const lensSize = (8.5 + (mass / 100) * 5.5) * lens;
      lensSprite.scale.set(lensSize, lensSize, 1);
      lensMat.opacity = Math.min(0.95, 0.5 + lens * 0.35);

      // Update Relativistic Polar Jets
      polarJets.visible = jetsOn;
      if (jetsOn) {
        const jPos = jetGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < jetCount; i++) {
          let y = jPos[i * 3 + 1] + jetDir[i] * jetSpeed[i] * dt * (0.7 + speed * 0.25);
          if (Math.abs(y) > 15.5) {
            y = jetDir[i] * (horizonR * 0.95);
          }
          jPos[i * 3 + 1] = y;
        }
        jetGeo.attributes.position.needsUpdate = true;
        polarJets.rotation.y += dt * 0.6;
      }

      // Update Spaghettification Probe
      if (probeState.active) {
        probeState.progress += dt * 0.34;
        const pull = 1 + (1 / Math.max(probeState.r - horizonR * 0.7, 0.8)) * 2.2;
        probeState.r -= dt * 2.1 * pull;
        probeState.angle += dt * (1.2 + pull * 0.85);
        probeState.height *= Math.max(0, 1 - dt * 1.2);

        const px = Math.cos(probeState.angle) * probeState.r;
        const pz = Math.sin(probeState.angle) * probeState.r;
        probeMesh.position.set(px, probeState.height, pz);
        probeMesh.lookAt(0, 0, 0);

        // Stretch toward black hole (spaghettification)
        const stretch = 1 + Math.max(0, (7.5 - probeState.r) * 1.45);
        const squish = Math.max(0.28, 1 / Math.sqrt(stretch));
        probeMesh.scale.set(squish, squish, stretch);

        // Gravitational redshift: Cyan -> Orange -> Deep Red
        const closeness = Math.min(1, Math.max(0, 1 - (probeState.r - horizonR) / 8));
        if (closeness < 0.5) {
          probeMat.color.setRGB(
            0.22 + closeness * 1.56,
            0.74 - closeness * 0.32,
            0.97 - closeness * 1.75
          );
        } else {
          const t2 = (closeness - 0.5) * 2;
          probeMat.color.setRGB(1.0 - t2 * 0.45, 0.58 - t2 * 0.5, 0.1 * (1 - t2));
        }

        if (probeState.r <= horizonR * 1.02) {
          probeState.active = false;
          probeMesh.visible = false;
          setProbeActive(false);
        }
      }

      // Compute camera direction for Doppler Beaming
      camera.getWorldDirection(camDir).normalize();

      // Animate Main Disk with Doppler Shift
      const mPos = mainDisk.geo.attributes.position.array as Float32Array;
      const mCol = mainDisk.geo.attributes.color.array as Float32Array;
      for (let i = 0; i < mainDisk.count; i++) {
        mainDisk.angles[i] += mainDisk.speeds[i] * speed * (0.7 + mass / 60) * dt * 2.2;
        const a = mainDisk.angles[i];
        const r = mainDisk.radii[i] * (0.85 + scaleFactor * 0.28);
        const cosA = Math.cos(a);
        const sinA = Math.sin(a);
        mPos[i * 3] = cosA * r;
        mPos[i * 3 + 2] = sinA * r;

        // Tangent velocity vector (-sinA, 0, cosA) dotted against camera view
        velVec.set(-sinA, 0, cosA);
        const doppler = -velVec.dot(camDir); // +1 moving toward camera, -1 moving away
        const t = mainDisk.tempFactor[i];
        const beam = Math.max(0.32, Math.min(1.55, 1.0 + doppler * 0.52));

        // Hot inner edge white-blue when approaching; cool red-orange when receding
        if (doppler > 0) {
          mCol[i * 3] = Math.min(1, (0.95 + 0.05 * (1 - t)) * beam);
          mCol[i * 3 + 1] = Math.min(1, (0.62 + 0.35 * (1 - t) + doppler * 0.28) * beam);
          mCol[i * 3 + 2] = Math.min(1, (0.28 + 0.45 * (1 - t) + doppler * 0.55) * beam);
        } else {
          mCol[i * 3] = Math.min(1, (0.95 - t * 0.35) * beam);
          mCol[i * 3 + 1] = Math.min(1, (0.42 - t * 0.28) * beam);
          mCol[i * 3 + 2] = Math.min(1, (0.12 - t * 0.08) * beam);
        }
      }
      mainDisk.geo.attributes.position.needsUpdate = true;
      mainDisk.geo.attributes.color.needsUpdate = true;

      // Animate Secondary Lensed Arc
      warpedArc.points.quaternion.copy(camera.quaternion);
      warpedArc.points.rotateX(Math.PI / 2 - 0.12);
      const wPos = warpedArc.geo.attributes.position.array as Float32Array;
      const wCol = warpedArc.geo.attributes.color.array as Float32Array;
      for (let i = 0; i < warpedArc.count; i++) {
        warpedArc.angles[i] += warpedArc.speeds[i] * speed * 1.4 * dt * 2.0;
        const r = warpedArc.radii[i] * scaleFactor * (0.8 + lens * 0.25);
        wPos[i * 3] = Math.cos(warpedArc.angles[i]) * r;
        wPos[i * 3 + 2] = Math.sin(warpedArc.angles[i]) * r;
        const t = warpedArc.tempFactor[i];
        wCol[i * 3] = 1.0 - t * 0.2;
        wCol[i * 3 + 1] = 0.78 - t * 0.45;
        wCol[i * 3 + 2] = 0.42 - t * 0.32;
      }
      warpedArc.geo.attributes.position.needsUpdate = true;
      warpedArc.geo.attributes.color.needsUpdate = true;

      stars.rotation.y += 0.00018;
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      controls.dispose();
      renderer.dispose();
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
      {/* 3D WebGL Canvas */}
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

      {/* Top HUD Readout */}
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

      {/* Bottom Floating Control Panel */}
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
        {/* Preset Selector Row */}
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

        {/* Action Lab Toggles Row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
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
              gap: "5px",
              borderRadius: "8px",
              border: autoOrbit
                ? "1px solid rgba(56, 189, 248, 0.65)"
                : "1px solid rgba(255, 255, 255, 0.1)",
              backgroundColor: autoOrbit
                ? "rgba(56, 189, 248, 0.18)"
                : "rgba(255, 255, 255, 0.06)",
              color: autoOrbit ? "#7dd3fc" : "#d4d4d8",
              padding: "6px 4px",
              fontSize: "11px",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            {autoOrbit ? <Pause size={12} /> : <Play size={12} />}
            {autoOrbit ? "Orbiting" : "Auto-Orbit"}
          </button>

          <button
            onClick={() => setShowJets((v) => !v)}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "5px",
              borderRadius: "8px",
              border: showJets
                ? "1px solid rgba(96, 165, 250, 0.7)"
                : "1px solid rgba(255, 255, 255, 0.1)",
              backgroundColor: showJets
                ? "rgba(59, 130, 246, 0.22)"
                : "rgba(255, 255, 255, 0.06)",
              color: showJets ? "#93c5fd" : "#d4d4d8",
              padding: "6px 4px",
              fontSize: "11px",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            <Zap size={12} /> Polar Jets
          </button>

          <button
            onClick={() => dropProbeTriggerRef.current?.()}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "5px",
              borderRadius: "8px",
              border: probeActive
                ? "1px solid rgba(251, 113, 133, 0.75)"
                : "1px solid rgba(255, 255, 255, 0.1)",
              backgroundColor: probeActive
                ? "rgba(244, 63, 94, 0.22)"
                : "rgba(255, 255, 255, 0.06)",
              color: probeActive ? "#fda4af" : "#d4d4d8",
              padding: "6px 4px",
              fontSize: "11px",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            <ArrowDownCircle size={12} />
            {probeActive ? "Falling..." : "Drop Probe"}
          </button>
        </div>

        {/* Sliders */}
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

        {/* Utility Buttons */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "10px" }}>
          <button
            onClick={() => applyPreset(PRESETS[0])}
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