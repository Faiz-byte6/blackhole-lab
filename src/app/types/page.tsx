import { SiteHeader, SiteFooter } from "../components/SiteNav";

const TYPES = [
  {
    name: "Stellar-Mass Black Holes",
    mass: "3 – 100 Solar Masses (M☉)",
    size: "10 – 300 km wide",
    origin: "Core collapse of massive stars at the end of their life cycle.",
    example: "Cygnus X-1 (~21 M☉)",
    color: "#38bdf8",
  },
  {
    name: "Intermediate-Mass Black Holes (IMBH)",
    mass: "100 – 100,000 M☉",
    size: "300 – 300,000 km wide",
    origin:
      "Thought to form via mergers of stellar black holes in dense star clusters or direct collapse of early gas clouds.",
    example: "GW190521 (~142 M☉ merger remnant)",
    color: "#a78bfa",
  },
  {
    name: "Supermassive Black Holes (SMBH)",
    mass: "Millions – Billions of M☉",
    size: "Millions to Billions of km wide",
    origin:
      "Found at the centers of nearly every large galaxy; grown over billions of years through accretion and galaxy mergers.",
    example: "Sagittarius A* (4.3M M☉) & M87* (6.5B M☉)",
    color: "#fbbf24",
  },
];

export default function TypesPage() {
  return (
    <div
      style={{
        minHeight: "100dvh",
        backgroundColor: "#020205",
        color: "#f4f4f5",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      <SiteHeader active="/types" />
      <main style={{ maxWidth: "900px", margin: "0 auto", padding: "36px 18px" }}>
        <p
          style={{
            fontSize: "11px",
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#fbbf24",
            margin: 0,
          }}
        >
          Cosmic Classification
        </p>
        <h1 style={{ fontSize: "34px", fontWeight: 800, margin: "10px 0 14px" }}>
          Types of Black Holes
        </h1>
        <p
          style={{
            fontSize: "16px",
            lineHeight: 1.7,
            color: "#d4d4d8",
            marginBottom: "28px",
          }}
        >
          Astrophysicists classify black holes primarily by their mass. While all
          of them share the same core geometry defined by Einstein&apos;s
          equations, their formation histories and scale differ by factors of
          billions.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "18px",
          }}
        >
          {TYPES.map((t) => (
            <div
              key={t.name}
              style={{
                borderRadius: "16px",
                border: "1px solid rgba(255,255,255,0.12)",
                backgroundColor: "rgba(255,255,255,0.03)",
                padding: "20px",
              }}
            >
              <h2 style={{ fontSize: "18px", color: t.color, marginTop: 0 }}>
                {t.name}
              </h2>
              <p style={{ fontSize: "13px", margin: "8px 0", color: "#f4f4f5" }}>
                <strong>Mass:</strong> {t.mass}
              </p>
              <p style={{ fontSize: "13px", margin: "8px 0", color: "#f4f4f5" }}>
                <strong>Horizon Size:</strong> {t.size}
              </p>
              <p
                style={{
                  fontSize: "13px",
                  lineHeight: 1.6,
                  color: "#d4d4d8",
                  margin: "12px 0",
                }}
              >
                {t.origin}
              </p>
              <p
                style={{
                  fontSize: "12px",
                  fontFamily: "monospace",
                  color: "#a1a1aa",
                  marginBottom: 0,
                }}
              >
                Example: {t.example}
              </p>
            </div>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}