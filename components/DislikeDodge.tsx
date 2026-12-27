"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ThumbsDown } from "lucide-react";

/**
 * cuvii-style dislike evasion: the thumb button detaches from the pill
 * (the pill shrinks to just the like part) and springs away from the pointer.
 * It returns to the slot after a few quiet seconds; clicking never counts.
 */
export default function DislikeDodge({
  onDetachedChange,
}: {
  onDetachedChange?: (detached: boolean) => void;
}) {
  const slotRef = useRef<HTMLSpanElement>(null);
  const pos = useRef({ x: 0, y: 0 });
  const dodge = useRef(0);
  const detached = useRef(false);
  const last = useRef(0);
  const resetTimer = useRef<number | null>(null);
  const quipTimer = useRef<number | null>(null);
  const [off, setOff] = useState({ x: 0, y: 0 });
  const [tilt, setTilt] = useState(0);
  const [scale, setScale] = useState(1);
  const [quip, setQuip] = useState("");

  const say = useCallback((text: string) => {
    setQuip(text);
    if (quipTimer.current) window.clearTimeout(quipTimer.current);
    quipTimer.current = window.setTimeout(() => setQuip(""), 1600);
  }, []);

  const setDetached = useCallback(
    (v: boolean) => {
      if (detached.current === v) return;
      detached.current = v;
      onDetachedChange?.(v);
    },
    [onDetachedChange],
  );

  const redock = useCallback(() => {
    pos.current = { x: 0, y: 0 };
    dodge.current = 0;
    setOff({ x: 0, y: 0 });
    setTilt(0);
    setScale(1);
    setDetached(false);
  }, [setDetached]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const now = performance.now();
      if (now - last.current < 16) return;
      last.current = now;
      const slot = slotRef.current;
      if (!slot) return;
      const r = slot.getBoundingClientRect();
      // anchor to the slot's left edge: stable even after the slot collapses to 0 width
      const bx = r.left + 15;
      const by = r.top + 15;
      if (Math.abs(e.clientY - by) > 110) return;

      const cx = bx + pos.current.x;
      const cy = by + pos.current.y;
      const dx = cx - e.clientX;
      const dy = cy - e.clientY;
      const dist = Math.hypot(dx, dy);
      if (dist > (detached.current ? 32 : 20)) return;

      const n = dodge.current + 1;
      dodge.current = n;
      setDetached(true);

      let ux = dx;
      let uy = dy;
      const len = Math.hypot(ux, uy);
      if (len < 0.5) {
        ux = 1;
        uy = -0.4;
      } else {
        ux /= len;
        uy /= len;
      }
      const step = 68 + Math.min(n, 9) * 12;
      let nx = pos.current.x + ux * step;
      let ny = pos.current.y + uy * step;
      nx = Math.max(24, Math.min(160, nx));
      ny = Math.max(-46, Math.min(40, ny));
      if (Math.abs(nx - pos.current.x) < 6 && Math.abs(ny - pos.current.y) < 6) {
        nx = pos.current.x > 90 ? 30 : 130;
        ny = ny >= 0 ? -36 : 34;
      }
      setTilt((nx >= pos.current.x ? 1 : -1) * (n <= 2 ? 12 : 20));
      setScale(n >= 7 ? 0.84 : 1);
      pos.current = { x: nx, y: ny };
      setOff({ x: nx, y: ny });

      if (n === 3) say("有点难度");
      if (n === 6) say("还没放弃吗");
      if (n === 9) say("你手速很快");

      if (resetTimer.current) window.clearTimeout(resetTimer.current);
      resetTimer.current = window.setTimeout(redock, 3600);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
      if (quipTimer.current) window.clearTimeout(quipTimer.current);
    };
  }, [redock, say, setDetached]);

  return (
    <span className="dodge-slot" ref={slotRef}>
      <span
        className="dodge-mover"
        style={{
          transform: `translate(${off.x}px, ${off.y}px) rotate(${tilt}deg) scale(${scale})`,
        }}
      >
        <span
          className="dodge-btn"
          aria-hidden="true"
          onClick={(e) => {
            e.preventDefault();
            say(dodge.current > 0 ? "没点中" : "这儿只收好评");
          }}
          onPointerDown={(e) => {
            if (e.pointerType === "touch") say("这儿只收好评");
          }}
        >
          <ThumbsDown size={14} strokeWidth={1.6} aria-hidden="true" />
        </span>
      </span>
      {quip && (
        <span className="dodge-quip" role="status">
          {quip}
        </span>
      )}
    </span>
  );
}
