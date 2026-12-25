"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Simulator" },
  { href: "/black-holes", label: "Black Holes" },
  { href: "/types", label: "Types" },
  { href: "/guide", label: "Guide" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/references", label: "References" },
];

export function SiteHeader({ active }: { active: string }) {
  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        width: "100%",
        backgroundColor: "rgba(2, 2, 5, 0.88)",
        backdropFilter: "blur(14px)",
        borderBottom: "1px solid rgba(255,255,255,0.1)",
      }}
    >
      <div
        style={{
          maxWidth: "1060px",
          margin: "0 auto",
          padding: "12px 16px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
        }}
      >
        <Link
          href="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            color: "#ffffff",
            textDecoration: "none",
            fontWeight: 700,
            fontSize: "15px",
            letterSpacing: "-0.01em",
          }}
        >
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: "26px",
              height: "26px",
              borderRadius: "9999px",
              backgroundColor: "rgba(245, 158, 11, 0.16)",
              border: "1px solid rgba(245, 158, 11, 0.45)",
              color: "#fcd34d",
            }}
          >
            <Sparkles size={14} />
          </span>
          Faizal Unplugged · Black Hole Lab
        </Link>

        <nav
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "6px",
          }}
        >
          {NAV_LINKS.map((item) => {
            const isActive = active === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  textDecoration: "none",
                  fontSize: "12px",
                  fontWeight: isActive ? 600 : 500,
                  padding: "6px 10px",
                  borderRadius: "8px",
                  color: isActive ? "#fcd34d" : "#d4d4d8",
                  backgroundColor: isActive
                    ? "rgba(245, 158, 11, 0.16)"
                    : "transparent",
                  border: isActive
                    ? "1px solid rgba(245, 158, 11, 0.4)"
                    : "1px solid transparent",
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer
      style={{
        borderTop: "1px solid rgba(255,255,255,0.1)",
        marginTop: "64px",
        padding: "28px 16px",
        backgroundColor: "#04040a",
        color: "#a1a1aa",
        fontSize: "12px",
      }}
    >
      <div
        style={{
          maxWidth: "1060px",
          margin: "0 auto",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
        }}
      >
        <p style={{ margin: 0 }}>
          © {new Date().getFullYear()} Faizal Unplugged · Black Hole Lab. Educational astrophysics project.
        </p>
        <div style={{ display: "flex", gap: "16px" }}>
          <Link href="/privacy" style={{ color: "#d4d4d8", textDecoration: "none" }}>
            Privacy Policy
          </Link>
          <Link href="/references" style={{ color: "#d4d4d8", textDecoration: "none" }}>
            References
          </Link>
          <Link href="/contact" style={{ color: "#d4d4d8", textDecoration: "none" }}>
            Contact
          </Link>
        </div>
      </div>
    </footer>
  );
}