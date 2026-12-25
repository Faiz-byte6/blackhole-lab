import { SiteHeader, SiteFooter } from "../components/SiteNav";

export default function ContactPage() {
  return (
    <div style={{ minHeight: "100dvh", backgroundColor: "#020205", color: "#f4f4f5", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <SiteHeader active="/contact" />
      <main style={{ maxWidth: "720px", margin: "0 auto", padding: "36px 18px", lineHeight: 1.7 }}>
        <p style={{ fontSize: "11px", letterSpacing: "0.14em", textTransform: "uppercase", color: "#fbbf24", margin: 0 }}>
          Get In Touch
        </p>
        <h1 style={{ fontSize: "34px", fontWeight: 800, margin: "10px 0 14px" }}>
          Contact
        </h1>
        <p style={{ color: "#d4d4d8", fontSize: "15px" }}>
          Have a suggestion for a new cosmic simulation, spotted a physics detail to improve, or want to collaborate on a space video? Reach out using any of the options below.
        </p>

        <div style={{ display: "grid", gap: "14px", marginTop: "24px" }}>
          <div style={{ padding: "18px", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.12)", backgroundColor: "rgba(255,255,255,0.03)" }}>
            <h2 style={{ fontSize: "16px", color: "#fbbf24", margin: "0 0 6px" }}>GitHub Repository</h2>
            <p style={{ margin: 0, fontSize: "14px", color: "#d4d4d8" }}>
              Open an issue or browse the source code:{" "}
              <a href="https://github.com/Faiz-byte6/blackhole-lab" target="_blank" rel="noreferrer" style={{ color: "#38bdf8" }}>
                github.com/Faiz-byte6/blackhole-lab
              </a>
            </p>
          </div>

          <div style={{ padding: "18px", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.12)", backgroundColor: "rgba(255,255,255,0.03)" }}>
            <h2 style={{ fontSize: "16px", color: "#fbbf24", margin: "0 0 6px" }}>Email</h2>
            <p style={{ margin: 0, fontSize: "14px", color: "#d4d4d8" }}>
              Replace this with your contact email in <code>src/app/contact/page.tsx</code> or connect a free Formspree form URL.
            </p>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}