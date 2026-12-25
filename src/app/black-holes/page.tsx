import { SiteHeader, SiteFooter } from "../components/SiteNav";
import Link from "next/link";

export default function BlackHolesPage() {
  return (
    <div style={{ minHeight: "100dvh", backgroundColor: "#020205", color: "#f4f4f5", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <SiteHeader active="/black-holes" />
      <main style={{ maxWidth: "820px", margin: "0 auto", padding: "36px 18px" }}>
        <p style={{ fontSize: "11px", letterSpacing: "0.14em", textTransform: "uppercase", color: "#fbbf24", margin: 0 }}>
          Astrophysics Fundamentals
        </p>
        <h1 style={{ fontSize: "34px", fontWeight: 800, margin: "10px 0 14px", letterSpacing: "-0.02em" }}>
          Understanding Black Holes
        </h1>
        <p style={{ fontSize: "16px", lineHeight: 1.7, color: "#d4d4d8" }}>
          A black hole is a region of spacetime where gravity has become so intense that nothing—not even light—can escape once it crosses a boundary called the event horizon. Predicted by Albert Einstein&apos;s theory of general relativity in 1915, black holes are among the most extreme laboratories in the universe.
        </p>

        {/* Inline SVG Anatomy Diagram */}
        <figure
          style={{
            margin: "32px 0",
            padding: "20px",
            borderRadius: "16px",
            border: "1px solid rgba(255,255,255,0.12)",
            backgroundColor: "rgba(255,255,255,0.03)",
          }}
        >
          <svg viewBox="0 0 600 260" width="100%" style={{ display: "block" }} aria-label="Anatomy of a Black Hole">
            <defs>
              <radialGradient id="halo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#000000" />
                <stop offset="40%" stopColor="#000000" />
                <stop offset="52%" stopColor="#f59e0b" stopOpacity="0.9" />
                <stop offset="78%" stopColor="#ea580c" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="600" height="260" fill="#04040a" rx="12" />
            <ellipse cx="300" cy="130" rx="185" ry="22" fill="#d97706" opacity="0.55" />
            <circle cx="300" cy="130" r="88" fill="url(#halo)" />
            <circle cx="300" cy="130" r="44" fill="#000000" stroke="#fcd34d" strokeWidth="2.5" />
            {/* Labels */}
            <line x1="300" y1="86" x2="300" y2="42" stroke="#fcd34d" strokeWidth="1" strokeDasharray="3 3" />
            <text x="300" y="34" fill="#fcd34d" fontSize="12" textAnchor="middle" fontFamily="monospace">Photon Ring (1.5 Rs)</text>

            <line x1="344" y1="130" x2="430" y2="80" stroke="#a1a1aa" strokeWidth="1" strokeDasharray="3 3" />
            <text x="436" y="78" fill="#ffffff" fontSize="12" fontFamily="monospace">Event Horizon (Rs)</text>

            <line x1="150" y1="138" x2="96" y2="195" stroke="#fb923c" strokeWidth="1" strokeDasharray="3 3" />
            <text x="90" y="212" fill="#fb923c" fontSize="12" textAnchor="middle" fontFamily="monospace">Accretion Disk</text>

            <circle cx="300" cy="130" r="3" fill="#ffffff" />
            <line x1="300" y1="130" x2="300" y2="215" stroke="#38bdf8" strokeWidth="1" strokeDasharray="3 3" />
            <text x="300" y="232" fill="#38bdf8" fontSize="12" textAnchor="middle" fontFamily="monospace">Singularity (center)</text>
          </svg>
          <figcaption style={{ fontSize: "12px", color: "#a1a1aa", textAlign: "center", marginTop: "10px" }}>
            Simplified cross-section of a Schwarzschild black hole showing the event horizon, photon ring, accretion disk, and central singularity.
          </figcaption>
        </figure>

        <article style={{ display: "grid", gap: "24px", lineHeight: 1.75, color: "#d4d4d8" }}>
          <section>
            <h2 style={{ fontSize: "22px", color: "#ffffff", marginBottom: "8px" }}>1. How Black Holes Form</h2>
            <p>
              Stellar black holes are born when massive stars (roughly 20 times the mass of our Sun or larger) exhaust their nuclear fuel. Without outward radiation pressure to balance gravity, the core collapses in a fraction of a second, triggering a supernova explosion and leaving behind a crushed remnant denser than an atomic nucleus.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: "22px", color: "#ffffff", marginBottom: "8px" }}>2. The Event Horizon & Schwarzschild Radius</h2>
            <p>
              The event horizon is not a solid surface—it is a point of no return in spacetime. For a non-rotating black hole, its radius is given by the Schwarzschild formula: <strong style={{ color: "#fbbf24" }}>Rₛ = 2GM / c²</strong>. If you compressed Earth to the size of a marble (about 9 mm across), it would become a black hole.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: "22px", color: "#ffffff", marginBottom: "8px" }}>3. Why We Can &ldquo;See&rdquo; Them</h2>
            <p>
              Although black holes emit no light themselves, gas and dust spiraling inward form a superheated <strong>accretion disk</strong>. Friction heats this plasma to millions of degrees, causing it to glow fiercely in optical light and X-rays. Gravity then bends light from the back of the disk over and under the shadow—creating the iconic halo seen in <em>Interstellar</em> and our simulator.
            </p>
          </section>
        </article>

        <div style={{ marginTop: "32px" }}>
          <Link
            href="/"
            style={{
              display: "inline-block",
              padding: "10px 18px",
              borderRadius: "10px",
              backgroundColor: "#f59e0b",
              color: "#000000",
              fontWeight: 700,
              fontSize: "13px",
              textDecoration: "none",
            }}
          >
            Launch Interactive Simulator →
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}