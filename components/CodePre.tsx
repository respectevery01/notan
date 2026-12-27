"use client";

import { useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

export default function CodePre({ children, ...rest }: any) {
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLPreElement>(null);
  const lang = String(rest["data-language"] || "code");

  const onCopy = async () => {
    const text = (ref.current?.innerText ?? "").replace(/\n$/, "");
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch {
      /* insecure context */
    }
    if (!ok) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      ta.style.pointerEvents = "none";
      document.body.appendChild(ta);
      ta.select();
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      ta.remove();
    }
    if (!ok) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <>
      <div className="code-head">
        <span className="code-lang">{lang}</span>
        <button
          type="button"
          className="code-copy"
          aria-label={copied ? "已复制" : "复制代码"}
          title={copied ? "已复制" : "复制"}
          onClick={onCopy}
        >
          {copied ? (
            <Check size={14} strokeWidth={1.8} aria-hidden="true" />
          ) : (
            <Copy size={14} strokeWidth={1.8} aria-hidden="true" />
          )}
        </button>
      </div>
      <pre ref={ref} {...rest}>{children}</pre>
    </>
  );
}
