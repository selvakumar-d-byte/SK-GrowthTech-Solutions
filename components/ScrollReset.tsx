"use client";

import { useEffect } from "react";

export default function ScrollReset() {
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if (!window.location.hash) {
      const el = document.documentElement;
      const prev = el.style.scrollBehavior;
      el.style.scrollBehavior = "auto";
      window.scrollTo(0, 0);
      el.style.scrollBehavior = prev;
    }
  }, []);
  return null;
}