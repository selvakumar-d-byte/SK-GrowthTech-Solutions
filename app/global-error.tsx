"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Arial, sans-serif", textAlign: "center", padding: "96px 24px" }}>
        <h1 style={{ fontSize: 28 }}>Something went wrong</h1>
        <p style={{ color: "#555", marginTop: 12 }}>Please try again in a moment.</p>
        <button
          onClick={() => reset()}
          style={{ marginTop: 24, background: "#7ed03b", border: 0, borderRadius: 999, padding: "12px 28px", fontWeight: 700, cursor: "pointer" }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}