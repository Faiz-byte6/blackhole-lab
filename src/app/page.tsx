"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RotateCcw, Eye, EyeOff, Share2, Sparkles, Maximize2 } from "lucide-react";

export default function RealisticBlackHole() {
  const mountRef = useRef<HTMLDivElement>(null);

  // Interactive Physics Controls
  const [solarMasses, setSolarMasses] = useState(15); // 1 to 100 Solar Masses
  const [spinSpeed, setSpinSpeed] = useState(1.2);
  const [lensingIntensity, setLensingIntensity] = useState(1.0);
  const [showHUD, setShowHUD] = useState(true);
  const [copied, setCopied] = useState(false);

  const stateRef = useRef({ solarMasses, spinSpeed, lensingIntensity });
  useEffect(() => {
    stateRef.current = { solarMasses, spinSpeed, lensingIntensity };
  }, [solarMasses, spinSpeed, lensingIntensity]);

  // Real Astrophysics Formulas
  const rsKm = solarMasses * 2.95; // Schwarzschild radius (2GM/c²)
  const photonSphereKm = rsKm * 1.5; // Photon sphere (1.5 Rs)
  const iscoKm = rsKm * 3.0; // Innermost stable circular orbit (3 Rs)

  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Scene & Camera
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

    // 2. Smooth OrbitControls (Drag to orbit, scroll/pinch to zoom)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 5;
    controls.maxDistance = 40;
    controls.enablePan = false;

    // 3. Black Hole Shadow (Event Horizon)
    const horizonGeo = new THREE.SphereGeometry(1.6, 64, 64);
    const horizonMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const eventHorizon = new THREE.Mesh(horizonGeo, horizonMat);
    scene.add(eventHorizon);

    // 4. Razor-Thin Photon Ring (Always faces camera)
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

    // 5. Gravitational Lensing Halo (Bent light from back of disk)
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

    // 6. Primary Relativistic Accretion Disk (6,000 swirling particles)
    const buildDisk = (count: number, innerR: number, outerR: number, verticalWarp: number) => {
      const geo = new THREE.BufferGeometry();
      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      const radii = new Float32Array(count);
      const angles = new Float32Array(count);
      const speeds = new Float32Array(count);
      const baseHeights = new Float32Array(count);

      const cHot = new THREE.Color("#fff7e6");
      const cMid = new THREE.Color("#ff8c1a");
      const cCool = new THREE.Color("#5c1600");

      for (let i = 0; i < count; i++) {
        const tRand = Math.pow(Math.random(), 1.8);
        const r = innerR + tRand * (outerR - innerR);
        const theta = Math.random() * Math.PI * 2;
        const h = (Math.random() - 0.5) * (0.08 + r * 0.025) * verticalWarp;

        radii[i] = r;
        angles[i] = theta;
        speeds[i] = 2.4 / Math.pow(r, 1.35);
        baseHeights[i] = h;

        positions[i * 3] = Math.cos(theta) * r;
        positions[i * 3 + 1] = h;
        positions[i * 3 + 2] = Math.sin(theta) * r;

        const c = tRand < 0.3
          ? cHot.clone().lerp(cMid, tRand / 0.3)
          : cMid.clone().lerp(cCool, (tRand - 0.3) / 0.7);
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }

      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

      const mat = new THREE.PointsMaterial({
        size: 0.09,
        vertexColors: true,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      return { points: new THREE.Points(geo, mat), geo, radii, angles, speeds, baseHeights, count };
    };

    const mainDisk = buildDisk(6000, 2.05, 8.8, 1.0);
    mainDisk.points.rotation.z = 0.08;
    scene.add(mainDisk.points);

    // 7. Secondary Bent Disk (Top/Bottom Lensed Light Arc)
    const warpedArc = buildDisk(2400, 1.9, 4.4, 2.2);
    warpedArc.points.rotation.x = Math.PI / 2 - 0.15;
    scene.add(warpedArc.points);

    // 8. Deep Space Starfield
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
      const sCol = tint > 0.8 ? new THREE.Color("#a8c7ff") : tint > 0.6 ? new THREE.Color("#ffd9b3") : new THREE.Color("#ffffff");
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

    // 9. Animation Loop (using performance.now instead of deprecated THREE.Clock)
    let animId: number;
    let lastTime = performance.now();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const { solarMasses: mass, spinSpeed: speed, lensingIntensity: lens } = stateRef.current;

      controls.update();

      const scaleFactor = 0.65 + (mass / 100) * 1.15;
      eventHorizon.scale.setScalar(scaleFactor);
      photonRing.scale.setScalar(scaleFactor);
      photonRing.quaternion.copy(camera.quaternion);

      // Update Gravitational Lensing Glow
      const lensSize = (8.5 + (mass / 100) * 5.5) * lens;
      lensSprite.scale.set(lensSize, lensSize, 1);
      lensMat.opacity = Math.min(0.95, 0.5 + lens * 0.35);

      // Animate Main Accretion Disk with Doppler-like speed boost
      const mPos = mainDisk.geo.attributes.position.array as Float32Array;
      for (let i = 0; i < mainDisk.count; i++) {
        mainDisk.angles[i] += mainDisk.speeds[i] * speed * (0.7 + mass / 60) * dt * 2.2;
        const r = mainDisk.radii[i] * (0.85 + scaleFactor * 0.28);
        mPos[i * 3] = Math.cos(mainDisk.angles[i]) * r;
        mPos[i * 3 + 2] = Math.sin(mainDisk.angles[i]) * r;
      }
      mainDisk.geo.attributes.position.needsUpdate = true;

      // Animate Secondary Lensed Arc (always faces camera horizontally)
      warpedArc.points.quaternion.copy(camera.quaternion);
      warpedArc.points.rotateX(Math.PI / 2 - 0.12);
      const wPos = warpedArc.geo.attributes.position.array as Float32Array;
      for (let i = 0; i < warpedArc.count; i++) {
        warpedArc.angles[i] += warpedArc.speeds[i] * speed * 1.4 * dt * 2.0;
        const r = warpedArc.radii[i] * scaleFactor * (0.8 + lens * 0.25);
        wPos[i * 3] = Math.cos(warpedArc.angles[i]) * r;
        wPos[i * 3 + 2] = Math.sin(warpedArc.angles[i]) * r;
      }
      warpedArc.geo.attributes.position.needsUpdate = true;

      stars.rotation.y += 0.00018;
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      controls.dispose();
      renderer.dispose();
      container.removeChild(renderer.domElement);
    };
  }, []);

  const handleShare = () => {
    const url = `${window.location.origin}?m=${solarMasses}&s=${spinSpeed}`;
    navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#020205] text-white select-none">
      {/* 3D WebGL Canvas */}
      <div ref={mountRef} className="absolute inset-0 z-0 cursor-grab active:cursor-grabbing" />

      {/* Top HUD Readout */}
      {showHUD && (
        <header className="pointer-events-none absolute top-5 left-5 right-5 z-10 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold tracking-widest text-amber-300 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              FAIZAL UNPLUGGED LAB
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              Relativistic Black Hole
            </h1>
            <p className="mt-0.5 text-xs text-zinc-400">
              Drag to orbit · Scroll or pinch to zoom
            </p>
          </div>

          {/* Live Telemetry Card */}
          <div className="grid grid-cols-3 gap-3 rounded-xl border border-white/10 bg-zinc-950/60 px-4 py-2.5 backdrop-blur-xl">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-zinc-400">Event Horizon</p>
              <p className="font-mono text-sm font-semibold text-amber-400">{rsKm.toFixed(1)} km</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-zinc-400">Photon Sphere</p>
              <p className="font-mono text-sm font-semibold text-zinc-100">{photonSphereKm.toFixed(1)} km</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-zinc-400">ISCO Limit</p>
              <p className="font-mono text-sm font-semibold text-zinc-100">{iscoKm.toFixed(1)} km</p>
            </div>
          </div>
        </header>
      )}

      {/* Bottom Floating Control Panel */}
      <div className="absolute bottom-5 left-4 right-4 z-10 mx-auto max-w-lg rounded-2xl border border-white/10 bg-zinc-950/75 p-4 shadow-2xl backdrop-blur-xl">
        <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
          {/* Mass Slider */}
          <div>
            <div className="mb-1 flex justify-between text-[11px]">
              <span className="text-zinc-300">Mass</span>
              <span className="font-mono text-amber-400">{solarMasses} M☉</span>
            </div>
            <input
              type="range"
              min={1}
              max={100}
              value={solarMasses}
              onChange={(e) => setSolarMasses(Number(e.target.value))}
              className="h-1.5 w-full appearance-none rounded-lg bg-zinc-800"
            />
          </div>

          {/* Spin Slider */}
          <div>
            <div className="mb-1 flex justify-between text-[11px]">
              <span className="text-zinc-300">Spin Velocity</span>
              <span className="font-mono text-amber-400">{spinSpeed.toFixed(1)}×</span>
            </div>
            <input
              type="range"
              min={0.2}
              max={4}
              step={0.1}
              value={spinSpeed}
              onChange={(e) => setSpinSpeed(Number(e.target.value))}
              className="h-1.5 w-full appearance-none rounded-lg bg-zinc-800"
            />
          </div>

          {/* Lensing Slider */}
          <div>
            <div className="mb-1 flex justify-between text-[11px]">
              <span className="text-zinc-300">Lensing Glow</span>
              <span className="font-mono text-amber-400">{(lensingIntensity * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min={0.2}
              max={1.6}
              step={0.1}
              value={lensingIntensity}
              onChange={(e) => setLensingIntensity(Number(e.target.value))}
              className="h-1.5 w-full appearance-none rounded-lg bg-zinc-800"
            />
          </div>
        </div>

        {/* Action Bar */}
        <div className="mt-4 flex items-center gap-2">
          <button
            onClick={() => {
              setSolarMasses(15);
              setSpinSpeed(1.2);
              setLensingIntensity(1.0);
            }}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-white/10 py-2 text-xs font-medium transition hover:bg-white/20"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>

          <button
            onClick={() => setShowHUD((v) => !v)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-white/10 py-2 text-xs font-medium transition hover:bg-white/20"
          >
            {showHUD ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showHUD ? "Hide HUD" : "Show HUD"}
          </button>

          <button
            onClick={() => document.documentElement.requestFullscreen?.()}
            className="hidden items-center justify-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-medium transition hover:bg-white/20 sm:flex"
            title="Fullscreen for Recording"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>

          <button
            onClick={handleShare}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-amber-500 py-2 text-xs font-semibold text-black transition hover:bg-amber-400"
          >
            <Share2 className="h-3.5 w-3.5" /> {copied ? "Copied!" : "Share"}
          </button>
        </div>
      </div>
    </main>
  );
}