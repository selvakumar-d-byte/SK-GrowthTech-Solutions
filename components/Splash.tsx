"use client";

import { useEffect } from "react";

const KEY = "skgt_splash";

export default function Splash() {
  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {}
    // After the animation, mark it as done so it never replays in this tab
    const t = setTimeout(() => document.documentElement.classList.add("splash-done"), 3000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div
      className="splash"
      aria-hidden="true"
      onClick={() => document.documentElement.classList.add("splash-done")}
    >
      <div className="splash-inner">
        <div className="splash-mark">
          <span>S</span>
          <span className="k">K</span>
        </div>
        <div>
          <div className="splash-name">GrowthTech</div>
          <div className="splash-sub">SOLUTIONS</div>
        </div>
      </div>
      <div className="splash-bar">
        <span />
      </div>
    </div>
  );
}