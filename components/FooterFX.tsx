"use client";

import { useEffect, useRef } from "react";

type Dot = { hx: number; hy: number; x: number; y: number; vx: number; vy: number; lime: boolean; ph: number; lvl: number };

const COLORS = ["rgba(255,255,255,0.3)", "rgba(126,208,59,0.9)", "rgba(255,255,255,0.8)", "#d9ffb0"];

/**
 * Full-footer canvas: a soft green glow follows the cursor anywhere in the footer,
 * and the dot-matrix brand text (drawn where [data-dot-box] sits) reacts to it.
 */
export default function FooterFX({ plain = "SK ", accent = "GrowthTech" }: { plain?: string; accent?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const footer = canvas?.closest("footer") as HTMLElement | null;
    const box = footer?.querySelector<HTMLElement>("[data-dot-box]") ?? null;
    if (!canvas || !ctx || !footer || !box) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dots: Dot[] = [];
    let FW = 0;
    let FH = 0;
    let R = 90;
    let dotR = 2;
    let glowR = 180;
    let raf = 0;
    let running = false;
    let visible = false;
    let first = true;
    let cancelled = false;
    const BG = 26;
    let bgCanvas: HTMLCanvasElement | null = null;
    let brandTop = 0;
    let brandBottom = 0;
    let boxOffX = 0;
    let boxWidth = 0;
    let lastW = 0;
    let lastH = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const ptr = { x: -9999, y: -9999, active: false };
    const g = { x: -9999, y: -9999, a: 0, vx: 0, vy: 0 };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, FW, FH);

      if (g.a > 0.01) {
        const grad = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, glowR);
        grad.addColorStop(0, `rgba(126,208,59,${0.3 * g.a})`);
        grad.addColorStop(0.45, `rgba(126,208,59,${0.1 * g.a})`);
        grad.addColorStop(1, "rgba(126,208,59,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(g.x - glowR, g.y - glowR, glowR * 2, glowR * 2);
      }

      if (bgCanvas) ctx.drawImage(bgCanvas, 0, 0, FW, FH);
      if (g.a > 0.02) {
        const i0 = Math.max(0, Math.floor((g.x - glowR - BG / 2) / BG));
        const i1 = Math.ceil((g.x + glowR - BG / 2) / BG);
        const j0 = Math.max(0, Math.floor((g.y - glowR - BG / 2) / BG));
        const j1 = Math.ceil((g.y + glowR - BG / 2) / BG);
        for (let j = j0; j <= j1; j++) {
          const y = BG / 2 + j * BG;
          if (y > FH || (y > brandTop && y < brandBottom)) continue;
          for (let i = i0; i <= i1; i++) {
            const x = BG / 2 + i * BG;
            if (x > FW) continue;
            const dist = Math.hypot(x - g.x, y - g.y);
            if (dist >= glowR) continue;
            ctx.fillStyle = `rgba(126,208,59,${(1 - dist / glowR) * g.a * 0.8})`;
            ctx.beginPath();
            ctx.arc(x, y, 1.7, 0, Math.PI * 2);
            ctx.fill();
          }
        }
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
      // smooth follower: no sudden jumps when the cursor enters the footer
      if (g.a < 0.02 && ptr.active) {
        g.x = ptr.x;
        g.y = ptr.y;
      }
      const px0 = g.x;
      const py0 = g.y;
      if (ptr.active) {
        g.x += (ptr.x - g.x) * 0.2;
        g.y += (ptr.y - g.y) * 0.2;
      }
      g.vx = Math.max(-30, Math.min(30, g.x - px0));
      g.vy = Math.max(-30, Math.min(30, g.y - py0));
      g.a += ((ptr.active ? 1 : 0) - g.a) * 0.08;

      const cycle = 5200;
      const bw = boxWidth;
      const wx = ((t % cycle) / cycle) * (bw * 1.5) - bw * 0.25;
      const band = bw * 0.07;

      for (const d of dots) {
        if (g.a > 0.02) {
          const dx = d.x - g.x;
          const dy = d.y - g.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < R * R && d2 > 0.01) {
            const dist = Math.sqrt(d2);
            const f = (1 - dist / R) * g.a;
            const nx = dx / dist;
            const ny = dy / dist;
            d.vx += nx * f * 3.2 - ny * f * 2.4 + g.vx * f * 0.22;
            d.vy += ny * f * 3.2 + nx * f * 2.4 + g.vy * f * 0.22;
          }
        }
        d.vx += (d.hx - d.x) * 0.04;
        d.vy += (d.hy - d.y) * 0.04;
        d.vx *= 0.9;
        d.vy *= 0.9;
        d.x += d.vx;
        d.y += d.vy;

        const moved = Math.abs(d.x - d.hx) + Math.abs(d.y - d.hy);
        const inWave = Math.abs(d.hx - (wx + boxOffX)) < band;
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

      const boxW = Math.floor(box.clientWidth);
      if (!boxW) return;

      const family = getComputedStyle(document.body).fontFamily;
      const full = plain + accent;
      const probe = document.createElement("canvas").getContext("2d");
      if (!probe) return;
      probe.font = `800 100px ${family}`;
      const fontSize = ((boxW * 0.98) / probe.measureText(full).width) * 100;
      const H = Math.ceil(fontSize * 0.8);

      if (Math.abs(box.offsetHeight - H) > 1) {
        box.style.height = `${H}px`;
        await new Promise((r) => requestAnimationFrame(r));
        if (cancelled) return;
      }

      FW = Math.floor(footer.clientWidth);
      FH = Math.floor(footer.clientHeight);
      lastW = FW;
      lastH = FH;
      const fRect = footer.getBoundingClientRect();
      const bRect = box.getBoundingClientRect();
      const offX = bRect.left - fRect.left;
      const offY = bRect.top - fRect.top;
      boxOffX = offX;
      boxWidth = boxW;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = FW * dpr;
      canvas.height = FH * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      brandTop = offY - 6;
      brandBottom = offY + H + 6;
      bgCanvas = document.createElement("canvas");
      bgCanvas.width = FW * dpr;
      bgCanvas.height = FH * dpr;
      const bctx = bgCanvas.getContext("2d");
      if (bctx) {
        bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        bctx.fillStyle = "rgba(255,255,255,0.09)";
        bctx.beginPath();
        for (let y = BG / 2; y < FH; y += BG) {
          if (y > brandTop && y < brandBottom) continue;
          for (let x = BG / 2; x < FW; x += BG) {
            bctx.moveTo(x + 1.1, y);
            bctx.arc(x, y, 1.1, 0, Math.PI * 2);
          }
        }
        bctx.fill();
      }

      const off = document.createElement("canvas");
      off.width = boxW;
      off.height = H;
      const o = off.getContext("2d", { willReadFrequently: true });
      if (!o) return;
      o.font = `800 ${fontSize}px ${family}`;
      o.textBaseline = "alphabetic";
      o.fillStyle = "#000";
      const startX = (boxW - o.measureText(full).width) / 2;
      o.fillText(full, startX, fontSize * 0.74);
      const splitX = startX + o.measureText(plain).width;
      const data = o.getImageData(0, 0, boxW, H).data;

      const gap = boxW < 500 ? 4 : boxW < 900 ? 6 : 8;
      dotR = gap * 0.32;
      R = Math.max(70, boxW * 0.11);
      glowR = Math.max(150, boxW * 0.22);
      const scatter = first && !reduce;
      first = false;

      dots = [];
      for (let y = gap / 2; y < H; y += gap) {
        for (let x = gap / 2; x < boxW; x += gap) {
          const a = data[(Math.floor(y) * boxW + Math.floor(x)) * 4 + 3];
          if (a > 110) {
            const lime = x >= splitX;
            const hx = offX + x;
            const hy = offY + y;
            dots.push({
              hx,
              hy,
              x: scatter ? hx + (Math.random() - 0.5) * boxW * 0.5 : hx,
              y: scatter ? hy + (Math.random() - 0.5) * H * 2 : hy,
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

    const local = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onMove = (e: PointerEvent) => {
      const p = local(e);
      ptr.x = p.x;
      ptr.y = p.y;
      ptr.active = true;
    };
    const onLeave = () => {
      ptr.active = false;
    };
    const onDown = (e: PointerEvent) => {
      const p = local(e);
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
      { threshold: 0 }
    );
    io.observe(footer);

    const ro = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (Math.floor(footer.clientWidth) === lastW && Math.floor(footer.clientHeight) === lastH) return;
        void build();
      }, 120);
    });
    ro.observe(footer);
    void build();

    footer.addEventListener("pointermove", onMove);
    footer.addEventListener("pointerleave", onLeave);
    footer.addEventListener("pointercancel", onLeave);
    footer.addEventListener("pointerdown", onDown);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      stop();
      io.disconnect();
      ro.disconnect();
      footer.removeEventListener("pointermove", onMove);
      footer.removeEventListener("pointerleave", onLeave);
      footer.removeEventListener("pointercancel", onLeave);
      footer.removeEventListener("pointerdown", onDown);
    };
  }, [plain, accent]);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}