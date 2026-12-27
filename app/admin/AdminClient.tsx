"use client";

import { useEffect, useState } from "react";

type Tab = "config" | "posts" | "bits" | "place" | "beian";

export default function AdminClient() {
  const [tab, setTab] = useState<Tab>("config");
  const [cfg, setCfg] = useState("");
  const [postFiles, setPostFiles] = useState<{ slug: string; content: string }[]>([]);
  const [postIdx, setPostIdx] = useState(0);
  const [bits, setBits] = useState("");
  const [place, setPlaceState] = useState({ city: "", lat: "", lng: "" });
  const [geoBusy, setGeoBusy] = useState(false);
  const [beian, setBeian] = useState({ icpText: "", icpHref: "", mpsText: "", mpsHref: "" });
  const [loaded, setLoaded] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/config").then((r) => r.json()).catch(() => null),
      fetch("/api/admin/posts").then((r) => r.json()).catch(() => null),
      fetch("/api/admin/bits").then((r) => r.json()).catch(() => null),
      fetch("/api/admin/place").then((r) => r.json()).catch(() => null),
      fetch("/api/admin/beian").then((r) => r.json()).catch(() => null),
    ]).then(([a, b, c, d, e]) => {
      if (a?.ok) setCfg(a.content);
      if (b?.ok) setPostFiles(b.files ?? []);
      if (c?.ok) setBits(c.content);
      if (d?.ok && d.place) setPlaceState({ city: d.place.city, lat: String(d.place.lat), lng: String(d.place.lng) });
      if (e?.ok && e.beian) {
        setBeian({
          icpText: e.beian.icp?.text ?? "",
          icpHref: e.beian.icp?.href ?? "",
          mpsText: e.beian.mps?.text ?? "",
          mpsHref: e.beian.mps?.href ?? "",
        });
      }
      setLoaded(true);
    });
  }, []);

  const savePlace = async () => {
    setStatus("保存中…");
    const r = await fetch("/api/admin/place", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ city: place.city.trim(), lat: Number(place.lat), lng: Number(place.lng) }),
    })
      .then((x) => x.json())
      .catch(() => null);
    setStatus(r?.ok ? "已保存 · 立即生效" : `保存失败：${r?.error || "未知错误"}`);
  };

  const lookupCity = async () => {
    if (!place.city.trim()) return;
    setGeoBusy(true);
    const r = await fetch(`/api/geocode?q=${encodeURIComponent(place.city.trim())}`)
      .then((x) => x.json())
      .catch(() => null);
    setGeoBusy(false);
    if (r?.ok) {
      setPlaceState((p) => ({ city: r.name || p.city, lat: String(r.lat), lng: String(r.lng) }));
      setStatus("已填坐标，记得保存");
    } else {
      setStatus(`查不到：${r?.error || "未知错误"}`);
    }
  };

  const saveBeian = async () => {
    setStatus("保存中…");
    const r = await fetch("/api/admin/beian", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        icp: { text: beian.icpText, href: beian.icpHref },
        mps: { text: beian.mpsText, href: beian.mpsHref },
      }),
    })
      .then((x) => x.json())
      .catch(() => null);
    setStatus(r?.ok ? "已保存 · 立即生效" : `保存失败：${r?.error || "未知错误"}`);
  };

  const save = async (kind: Tab) => {
    setStatus("保存中…");
    const content = kind === "config" ? cfg : kind === "posts" ? postFiles[postIdx]?.content ?? "" : bits;
    const payload = kind === "posts" ? { slug: postFiles[postIdx]?.slug, content } : { content };
    const r = await fetch(`/api/admin/${kind}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((x) => x.json())
      .catch(() => null);
    setStatus(r?.ok ? "已保存 · 重新构建后生效" : `保存失败：${r?.error || "未知错误"}`);
  };

  return (
    <div className="admin">
      <div className="admin-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "config"}
          className={"admin-tab" + (tab === "config" ? " on" : "")}
          onClick={() => { setTab("config"); setStatus(""); }}
        >
          站点配置 site.config.yaml
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "posts"}
          className={"admin-tab" + (tab === "posts" ? " on" : "")}
          onClick={() => { setTab("posts"); setStatus(""); }}
        >
          文章 content/blog/*.mdx
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "bits"}
          className={"admin-tab" + (tab === "bits" ? " on" : "")}
          onClick={() => { setTab("bits"); setStatus(""); }}
        >
          絮语 content/bits.json
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "place"}
          className={"admin-tab" + (tab === "place" ? " on" : "")}
          onClick={() => { setTab("place"); setStatus(""); }}
        >
          地点（居住地 / 天气）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "beian"}
          className={"admin-tab" + (tab === "beian" ? " on" : "")}
          onClick={() => { setTab("beian"); setStatus(""); }}
        >
          备案（ICP / 公安）
        </button>
      </div>

      {loaded ? (
        tab === "config" ? (
          <textarea
            className="admin-edit"
            spellCheck={false}
            value={cfg}
            onChange={(e) => setCfg(e.target.value)}
            aria-label="site.config.yaml"
          />
        ) : tab === "posts" ? (
          <div className="admin-post">
            <select
              className="admin-select"
              value={postIdx}
              onChange={(e) => { setPostIdx(Number(e.target.value)); setStatus(""); }}
              aria-label="选择文章文件"
            >
              {postFiles.map((f, i) => (
                <option key={f.slug} value={i}>{f.slug}.mdx</option>
              ))}
            </select>
            <textarea
              className="admin-edit"
              spellCheck={false}
              value={postFiles[postIdx]?.content ?? ""}
              onChange={(e) => {
                const v = e.target.value;
                setPostFiles((prev) => prev.map((f, i) => (i === postIdx ? { ...f, content: v } : f)));
              }}
              aria-label="content/blog/*.mdx"
            />
          </div>
        ) : tab === "bits" ? (
          <textarea
            className="admin-edit"
            spellCheck={false}
            value={bits}
            onChange={(e) => setBits(e.target.value)}
            aria-label="content/bits.json"
          />
        ) : tab === "place" ? (
          <div className="admin-place">
            <p className="admin-hint">改完立即生效，无需重新构建（写入 content/place.json）。</p>
            <div className="admin-place-row">
              <label className="admin-field">
                <span>城市</span>
                <input
                  className="admin-input"
                  value={place.city}
                  onChange={(e) => setPlaceState((p) => ({ ...p, city: e.target.value }))}
                  placeholder="如 武汉"
                />
              </label>
              <button type="button" className="admin-lookup" onClick={lookupCity} disabled={geoBusy}>
                {geoBusy ? "查找中…" : "按城市名查坐标"}
              </button>
            </div>
            <div className="admin-place-row">
              <label className="admin-field">
                <span>纬度</span>
                <input
                  className="admin-input"
                  inputMode="decimal"
                  value={place.lat}
                  onChange={(e) => setPlaceState((p) => ({ ...p, lat: e.target.value }))}
                />
              </label>
              <label className="admin-field">
                <span>经度</span>
                <input
                  className="admin-input"
                  inputMode="decimal"
                  value={place.lng}
                  onChange={(e) => setPlaceState((p) => ({ ...p, lng: e.target.value }))}
                />
              </label>
            </div>
          </div>
        ) : (
          <div className="admin-place">
            <p className="admin-hint">备案号显示在页脚第二行；留空则不显示。改完立即生效（写入 content/beian.json）。</p>
            <div className="admin-place-row">
              <label className="admin-field">
                <span>ICP 备案号</span>
                <input
                  className="admin-input"
                  value={beian.icpText}
                  onChange={(e) => setBeian((v) => ({ ...v, icpText: e.target.value }))}
                  placeholder="如 鄂ICP备2026000000号"
                />
              </label>
              <label className="admin-field">
                <span>ICP 链接（可留空）</span>
                <input
                  className="admin-input"
                  value={beian.icpHref}
                  onChange={(e) => setBeian((v) => ({ ...v, icpHref: e.target.value }))}
                  placeholder="https://beian.miit.gov.cn/"
                />
              </label>
            </div>
            <div className="admin-place-row">
              <label className="admin-field">
                <span>公安备案号</span>
                <input
                  className="admin-input"
                  value={beian.mpsText}
                  onChange={(e) => setBeian((v) => ({ ...v, mpsText: e.target.value }))}
                  placeholder="如 鄂公网安备 42010602000000号"
                />
              </label>
              <label className="admin-field">
                <span>公安备案链接（可留空）</span>
                <input
                  className="admin-input"
                  value={beian.mpsHref}
                  onChange={(e) => setBeian((v) => ({ ...v, mpsHref: e.target.value }))}
                  placeholder="留空自动按号码拼 recordcode"
                />
              </label>
            </div>
          </div>
        )
      ) : (
        <p className="admin-hint">读取中…</p>
      )}

      <div className="admin-bar">
        <button type="button" className="admin-save" onClick={() => (tab === "place" ? savePlace() : tab === "beian" ? saveBeian() : save(tab))} disabled={!loaded}>
          保存
        </button>
        <span className="admin-hint">{status || "直接编辑文件并保存；改动会在重新构建后生效。"}</span>
      </div>
    </div>
  );
}
