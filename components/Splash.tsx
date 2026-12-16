"use client";

import { useEffect, useRef } from "react";

const KEY = "skgt_splash";
// Desktop: plays the cinematic intro this many times faster (8.5s becomes about 4s).
const SPEED = 2.2;

const closeSplash = () => document.documentElement.classList.add("splash-done");

export default function Splash() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {}

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      closeSplash();
      return;
    }

    const lite = document.documentElement.classList.contains("splash-lite");

    if (!lite) {
      ref.current?.getAnimations?.({ subtree: true }).forEach((a) => {
        a.playbackRate = SPEED;
      });
    }

    const minMs = lite ? 2600 : Math.round(8500 / SPEED);
    const maxMs = lite ? 4500 : Math.round(12000 / SPEED);

    const minTimer = window.setTimeout(() => {
      if (document.readyState === "complete") closeSplash();
      else window.addEventListener("load", closeSplash, { once: true });
    }, minMs);
    const maxTimer = window.setTimeout(closeSplash, maxMs);

    return () => {
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
      window.removeEventListener("load", closeSplash);
    };
  }, []);

  return (
        <div ref={ref} className="splash" aria-label="Loading SK GrowthTech Solutions">
            <div className="splash-bg-glow" />
            <div className="splash-grid" />
            <div className="splash-vignette" />

            <div className="splash-content">
                <div className="portal-scene">
                    <div className="portal-ring portal-ring-back" />
                    <div className="portal-ring portal-ring-main" />
                    <div className="portal-ring portal-ring-front" />
                    <div className="portal-core" />


                    <div className="portal-spotlight" />
                    <div className="portal-energy-burst" />
                    <div className="portal-energy-flash" />

                    <span className="portal-particle particle-seven" />
                    <span className="portal-particle particle-eight" />
                    <span className="portal-particle particle-nine" />
                    <span className="portal-particle particle-ten" />


                    <div className="portal-beam portal-beam-one" />
                    <div className="portal-beam portal-beam-two" />

                    <span className="portal-particle particle-one" />
                    <span className="portal-particle particle-two" />
                    <span className="portal-particle particle-three" />
                    <span className="portal-particle particle-four" />
                    <span className="portal-particle particle-five" />
                    <span className="portal-particle particle-six" />

                    {/* Original SK lettermark recreated as SVG */}
                    <div className="splash-logo-wrap">
                        <div className="splash-logo-3d">
                            <svg
                                className="splash-sk-mark"
                                viewBox="0 0 200 125"
                                role="img"
                                aria-label="SK"
                            >
                                <defs>
                                    <linearGradient id="skBlack" x1="0" y1="0" x2="1" y2="1">
                                        <stop offset="0%" stopColor="#ffffff" />
                                        <stop offset="35%" stopColor="#bfc8b9" />
                                        <stop offset="100%" stopColor="#343a32" />
                                    </linearGradient>

                                    <linearGradient id="skGreen" x1="0" y1="0" x2="1" y2="1">
                                        <stop offset="0%" stopColor="#e3ffbd" />
                                        <stop offset="45%" stopColor="#7ed03b" />
                                        <stop offset="100%" stopColor="#3f861c" />
                                    </linearGradient>
                                </defs>

                                {/* S letter */}
                                <text
                                    className="sk-letter sk-s"
                                    x="57"
                                    y="103"
                                    textAnchor="middle"
                                >
                                    S
                                </text>

                                {/* Upward arrow stem */}
                                <path
                                    className="sk-letter sk-arrow"
                                    d="M112 5 L96 23 H105 V103 H119 V23 H128 Z"
                                />

                                {/* K upper diagonal */}
                                <path
                                    className="sk-letter sk-k-top"
                                    d="M113 57 L151 17 H167 L126 64 Z"
                                />

                                {/* K lower diagonal */}
                                <path
                                    className="sk-letter sk-k-bottom"
                                    d="M113 64 L151 105 H167 L126 59 Z"
                                />
                            </svg>

                            <div className="splash-logo-glint" />
                            <div className="splash-logo-aura" />
                        </div>
                    </div>

                    <div className="splash-logo-shadow" />
                </div>

                <div className="splash-brand-text">
                    <p className="splash-eyebrow">WELCOME TO</p>


                    <h1 className="splash-brand-heading">
                        {Array.from("SK GROWTHTECH SOLUTIONS").map((letter, index) => (
                            <span
                                key={index}
                                className="brand-letter"
                                style={{ animationDelay: `${5.0 + index * 0.045}s` }}
                            >
                                {letter === " " ? "\u00A0" : letter}
                            </span>
                        ))}
                    </h1>


                    <p className="splash-tagline">
                        LEARN <span>•</span> BUILD <span>•</span> GROW
                    </p>
                </div>

                <div className="splash-loading">
                    <div className="splash-loading-track">
                        <span />
                    </div>
                    <p>PREPARING YOUR EXPERIENCE</p>
                </div>
            </div>

            <button
                type="button"
                className="splash-skip"
                onClick={closeSplash}
                aria-label="Skip intro animation"
            >
                SKIP INTRO <span>→</span>
            </button>
        </div>
    );
}
