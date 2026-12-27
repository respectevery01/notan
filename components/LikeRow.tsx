"use client";
import { useState } from "react";
import { Coffee, ThumbsDown, ThumbsUp } from "lucide-react";
import NumberFlow from "@number-flow/react";
import DislikeDodge from "./DislikeDodge";

function Thumb({ filled, down }: { filled: boolean; down?: boolean }) {
  const Icon = down ? ThumbsDown : ThumbsUp;
  return <Icon size={14} strokeWidth={1.6} fill={filled ? "currentColor" : "none"} aria-hidden="true" />;
}

export default function LikeRow({ blockDislike = false }: { blockDislike?: boolean }) {
  const [vote, setVote] = useState<"" | "up" | "down">("");
  const [detached, setDetached] = useState(false);
  const up = vote === "up" ? 710 : 709;
  const down = vote === "down" ? 13 : 12;
  return (
    <div className="like-row">
      <div className="like-pill" data-detached={detached ? "" : undefined}>
        <button type="button" aria-label="给这章点赞" aria-pressed={vote === "up"} data-tip="给这章点赞"
          className={"like-btn" + (vote === "up" ? " on" : "")} onClick={() => setVote(vote === "up" ? "" : "up")}>
          <Thumb filled={vote === "up"} />
        </button>
        <span className="like-count"><NumberFlow value={up} /></span>
        {blockDislike ? (
          <DislikeDodge onDetachedChange={setDetached} />
        ) : (
          <>
            <button type="button" aria-label="没帮助" aria-pressed={vote === "down"} data-tip="没帮助"
              className={"like-btn" + (vote === "down" ? " on" : "")} onClick={() => setVote(vote === "down" ? "" : "down")}>
              <Thumb filled={vote === "down"} down />
            </button>
            <span className="like-count like-count-down"><NumberFlow value={down} /></span>
          </>
        )}
      </div>
      <span className="like-text">这章有帮助到你吗？</span>
      <a className="coffee" href="https://www.buymeacoffee.com/" target="_blank" rel="noopener noreferrer">
        <Coffee size={14} strokeWidth={1.6} /> 请我喝杯咖啡
      </a>
    </div>
  );
}
