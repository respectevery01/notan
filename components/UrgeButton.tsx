"use client";
import { useState } from "react";
import NumberFlow from "@number-flow/react";
import { ThumbsUp } from "lucide-react";

export default function UrgeButton() {
  const [n, setN] = useState(37);
  const [done, setDone] = useState(false);
  return (
    <button type="button" className="urge-btn" disabled={done} data-done={done ? "true" : "false"}
      onClick={() => { setDone(true); setN((v) => v + 1); }}>
      <ThumbsUp size={14} strokeWidth={1.6} fill={done ? "currentColor" : "none"} aria-hidden="true" />
      <span>催更</span>
      <span className="urge-count"><NumberFlow value={n} /></span>
    </button>
  );
}
