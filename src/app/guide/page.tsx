import { SiteHeader, SiteFooter } from "../components/SiteNav";

const CONTROLS = [
  {
    title: "Mass (M☉)",
    desc: "Controls the mass of the black hole in solar masses. Increasing mass expands the event horizon (Rs), photon sphere (1.5 Rs), and ISCO limit proportionally.",
  },
  {
    title: "Spin Velocity",
    desc: "Adjusts how rapidly plasma orbits inside the accretion disk. In rotating Kerr black holes, frame-dragging twists spacetime itself around the horizon.",
  },
  {
    title: "Gravitational Lensing",
    desc: "Controls how strongly light rays curve as they pass near the black hole. Higher values bend the back side of the accretion disk higher over the top and bottom of the shadow.",
  },
  {
    title: "Relativistic Doppler Beaming",
    desc: "Notice that one side of the disk looks brighter and slightly whiter-blue while the other side looks dimmer and redder? Gas moving toward your camera is blueshifted and beamed brighter.",
  },
  {
    title: "Time Flow Readout",
    desc: "Zoom closer to the event horizon using scroll or pinch. The readout estimates gravitational time dilation—how slowly clocks tick near strong gravity relative to Earth.",
  },
  {
    title: "Drop Earth (Spaghettification)",
    desc: "Launches a 3D Earth into a decaying spiral orbit. As it approaches the horizon, tidal forces pull harder on the near side than the far side, stretching it into a glowing stream of debris.",
  },
];

export default function GuidePage() {
  return (
    <div style={{ minHeight: "100dvh", backgroundColor: "#020205", color: "#f4f4f5", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <SiteHeader active="/guide" />
      <main style={{ maxWidth: "820px", margin: "0 auto", padding: "36px 18px" }}>
        <p style={{ fontSize: "11px", letterSpacing: "0.14em", textTransform: "uppercase", color: "#fbbf24", margin: 0 }}>
          How To Use The Lab
        </p>
        <h1 style={{ fontSize: "34px", fontWeight: 800, margin: "10px 0 14px" }}>
          Simulation Guide
        </h1>
        <p style={{ fontSize: "16px", lineHeight: 1.7, color: "#d4d4d8", marginBottom: "28px" }}>
          Black Hole Lab uses a real-time GLSL raymarching shader running directly on your device&apos;s GPU. Every slider and toggle mirrors a real concept from general relativity.
        </p>

        <div style={{ display: "grid", gap: "14px" }}>
          {CONTROLS.map((c) => (
            <div
              key={c.title}
              style={{
                borderRadius: "14px",
                border: "1px solid rgba(255,255,255,0.1)",
                backgroundColor: "rgba(255,255,255,0.03)",
                padding: "16px 20px",
              }}
            >
              <h2 style={{ fontSize: "17px", color: "#fcd34d", margin: "0 0 6px" }}>{c.title}</h2>
              <p style={{ fontSize: "14px", lineHeight: 1.65, color: "#d4d4d8", margin: 0 }}>{c.desc}</p>
            </div>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}