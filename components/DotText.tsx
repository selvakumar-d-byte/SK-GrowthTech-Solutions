"use client";

import { useEffect, useRef } from "react";

type Dot = { hx: number; hy: number; x: number; y: number; vx: number; vy: number; lime: boolean; ph: number; lvl: number };

const COLORS = ["rgba(255,255,255,0.3)", "rgba(126,208,59,0.9)", "rgba(255,255,255,0.8)", "#d9ffb0"];

export default function DotText({ plain = "SK ", accent = "GrowthTech" }: { plain?: string; accent?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrap || !canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dots: Dot[] = [];
    let W = 0;
    let H = 0;
    let R = 90;
    let dotR = 2;
    let raf = 0;
    let running = false;
    let visible = false;
    let first = true;
    let cancelled = false;
    const ptr = { x: -9999, y: -9999, vx: 0, vy: 0, active: false };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, W, H);

      // soft glow under the pointer
      if (ptr.active) {
        const g = ctx.createRadialGradient(ptr.x, ptr.y, 0, ptr.x, ptr.y, R * 1.3);
        g.addColorStop(0, "rgba(126,208,59,0.16)");
        g.addColorStop(1, "rgba(126,208,59,0)");
        ctx.fillStyle = g;
        ctx.fillRect(ptr.x - R * 1.3, ptr.y - R * 1.3, R * 2.6, R * 2.6);
      }

      for (let lvl = 0; lvl < 4; lvl++) {
        ctx.fillStyle = COLORS[lvl];
        const r = lvl === 3 ? dotR * 1.4 : lvl === 2 ? dotR * 1.15 : dotR;
        ctx.beginPath();
        for (const d of dots) {
          if (d.lvl !== lvl) continue;
          const px = d.x + (reduce ? 0 : Math.sin(t * 0.0016 + d.ph) * 0.7);
          const py = d.y + (reduce ? 0 : Math.cos(t * 0.0013 + d.ph) * 0.7);
          ctx.moveTo(px + r, py);
          ctx.arc(px, py, r, 0, Math.PI * 2);
        }
        ctx.fill();
      }
    };

    const loop = (t: number) => {
      // shimmer band travelling across the text
      const cycle = 5200;
      const wx = ((t % cycle) / cycle) * (W * 1.5) - W * 0.25;
      const band = W * 0.07;

      ptr.vx *= 0.9;
      ptr.vy *= 0.9;

      for (const d of dots) {
        if (ptr.active) {
          const dx = d.x - ptr.x;
          const dy = d.y - ptr.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < R * R && d2 > 0.01) {
            const dist = Math.sqrt(d2);
            const f = 1 - dist / R;
            const nx = dx / dist;
            const ny = dy / dist;
            d.vx += nx * f * 3.2 - ny * f * 2.4 + ptr.vx * f * 0.22;
            d.vy += ny * f * 3.2 + nx * f * 2.4 + ptr.vy * f * 0.22;
          }
        }
        d.vx += (d.hx - d.x) * 0.04;
        d.vy += (d.hy - d.y) * 0.04;
        d.vx *= 0.9;
        d.vy *= 0.9;
        d.x += d.vx;
        d.y += d.vy;

        const moved = Math.abs(d.x - d.hx) + Math.abs(d.y - d.hy);
        const inWave = Math.abs(d.hx - wx) < band;
        d.lvl = moved > 4 ? 3 : inWave ? (d.lime ? 3 : 2) : d.lime ? 1 : 0;
      }
      draw(t);
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      if (reduce || running || !visible || !dots.length) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const build = async () => {
      try {
        await document.fonts.ready;
      } catch {}
      if (cancelled) return;
      W = Math.floor(wrap.clientWidth);
      if (!W) return;

      const family = getComputedStyle(document.body).fontFamily;
      const full = plain + accent;
      const probe = document.createElement("canvas").getContext("2d");
      if (!probe) return;
      probe.font = `800 100px ${family}`;
      const fullW = probe.measureText(full).width;
      const fontSize = ((W * 0.98) / fullW) * 100;
      H = Math.ceil(fontSize * 0.8);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const off = document.createElement("canvas");
      off.width = W;
      off.height = H;
      const o = off.getContext("2d", { willReadFrequently: true });
      if (!o) return;
      o.font = `800 ${fontSize}px ${family}`;
      o.textBaseline = "alphabetic";
      o.fillStyle = "#000";
      const startX = (W - o.measureText(full).width) / 2;
      o.fillText(full, startX, fontSize * 0.74);
      const splitX = startX + o.measureText(plain).width;
      const data = o.getImageData(0, 0, W, H).data;

      const gap = W < 500 ? 4 : W < 900 ? 6 : 8;
      dotR = gap * 0.32;
      R = Math.max(70, W * 0.11);
      const scatter = first && !reduce;
      first = false;

      dots = [];
      for (let y = gap / 2; y < H; y += gap) {
        for (let x = gap / 2; x < W; x += gap) {
          const a = data[(Math.floor(y) * W + Math.floor(x)) * 4 + 3];
          if (a > 110) {
            const lime = x >= splitX;
            dots.push({
              hx: x,
              hy: y,
              x: scatter ? x + (Math.random() - 0.5) * W * 0.5 : x,
              y: scatter ? y + (Math.random() - 0.5) * H * 2 : y,
              vx: 0,
              vy: 0,
              lime,
              ph: Math.random() * 6.283,
              lvl: lime ? 1 : 0,
            });
          }
        }
      }
      draw(0);
      start();
    };

    const toLocal = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onMove = (e: PointerEvent) => {
      const p = toLocal(e);
      if (ptr.active) {
        ptr.vx = Math.max(-40, Math.min(40, ptr.vx * 0.5 + (p.x - ptr.x) * 0.5));
        ptr.vy = Math.max(-40, Math.min(40, ptr.vy * 0.5 + (p.y - ptr.y) * 0.5));
      }
      ptr.x = p.x;
      ptr.y = p.y;
      ptr.active = true;
    };
    const onLeave = () => {
      ptr.active = false;
    };
    const onDown = (e: PointerEvent) => {
      const p = toLocal(e);
      ptr.x = p.x;
      ptr.y = p.y;
      for (const d of dots) {
        const dx = d.x - p.x;
        const dy = d.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < R * 1.6 && dist > 0.01) {
          const f = 1 - dist / (R * 1.6);
          d.vx += (dx / dist) * f * 14;
          d.vy += (dy / dist) * f * 14;
        }
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
        else stop();
      },
      { threshold: 0.15 }
    );
    io.observe(wrap);

    const ro = new ResizeObserver(() => {
      void build();
    });
    ro.observe(wrap);

    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointercancel", onLeave);
    canvas.addEventListener("pointerdown", onDown);

    return () => {
      cancelled = true;
      stop();
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointercancel", onLeave);
      canvas.removeEventListener("pointerdown", onDown);
    };
  }, [plain, accent]);

  return (
    <div ref={wrapRef} className="w-full" aria-hidden>
      <canvas ref={canvasRef} className="block" style={{ touchAction: "pan-y" }} />
    </div>
  );
}