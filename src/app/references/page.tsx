import { SiteHeader, SiteFooter } from "../components/SiteNav";

const REFS = [
  {
    title: "NASA Science — Black Holes",
    desc: "Overview of black hole formation, event horizons, and types.",
    url: "https://science.nasa.gov/universe/black-holes/",
  },
  {
    title: "Event Horizon Telescope (EHT) Collaboration",
    desc: "First direct images of the supermassive black holes M87* (2019) and Sagittarius A* (2022).",
    url: "https://eventhorizontelescope.org/",
  },
  {
    title: "Kip Thorne — The Science of Interstellar",
    desc: "General relativity visualization notes on Gargantua, gravitational lensing, and relativistic Doppler beaming.",
    url: "https://en.wikipedia.org/wiki/The_Science_of_Interstellar",
  },
  {
    title: "Schwarzschild Radius (Wikipedia)",
    desc: "Mathematical derivation of Rs = 2GM / c² for non-rotating black holes.",
    url: "https://en.wikipedia.org/wiki/Schwarzschild_radius",
  },
];

export default function ReferencesPage() {
  return (
    <div style={{ minHeight: "100dvh", backgroundColor: "#020205", color: "#f4f4f5", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <SiteHeader active="/references" />
      <main style={{ maxWidth: "820px", margin: "0 auto", padding: "36px 18px" }}>
        <p style={{ fontSize: "11px", letterSpacing: "0.14em", textTransform: "uppercase", color: "#fbbf24", margin: 0 }}>
          Scientific Sources
        </p>
        <h1 style={{ fontSize: "34px", fontWeight: 800, margin: "10px 0 14px" }}>
          References
        </h1>
        <p style={{ fontSize: "15px", lineHeight: 1.7, color: "#d4d4d8", marginBottom: "24px" }}>
          The formulas, preset masses, and educational explanations in Black Hole Lab are grounded in publicly available astrophysics literature and observatory data.
        </p>
        <ul style={{ listStyle: "none", padding: 0, display: "grid", gap: "12px" }}>
          {REFS.map((r) => (
            <li
              key={r.title}
              style={{
                padding: "16px 20px",
                borderRadius: "12px",
                border: "1px solid rgba(255,255,255,0.12)",
                backgroundColor: "rgba(255,255,255,0.03)",
              }}
            >
              <a
                href={r.url}
                target="_blank"
                rel="noreferrer"
                style={{ color: "#fbbf24", fontWeight: 700, fontSize: "15px", textDecoration: "none" }}
              >
                {r.title} ↗
              </a>
              <p style={{ margin: "6px 0 0", fontSize: "13px", color: "#d4d4d8" }}>{r.desc}</p>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </div>
  );
}