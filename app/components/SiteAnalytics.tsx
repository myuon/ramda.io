"use client";

import { Analytics } from "@vercel/analytics/react";
import { useEffect, useState } from "react";

// ramda.io の Vercel Web Analytics の設定(public/works/* の静的ページと同じ決まり)
// - ?internal=1 でこの端末に印(localStorage 'ramda-internal'='1')を立て、?internal=0 で消す。印のある端末の訪問は送らない。
// - ?ref=<x> が付いた訪問は、utm_source=<x> も付けて送る(Hobby の Analytics で数えられるのは utm_* だけのため)。
const KEY = "ramda-internal";

const isInternal = () => {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
};

const readInternalParam = () => {
  try {
    const u = new URL(window.location.href);
    const q = u.searchParams.get("internal");
    if (q === "1") localStorage.setItem(KEY, "1");
    else if (q === "0") localStorage.removeItem(KEY);
    if (q !== null) {
      u.searchParams.delete("internal");
      window.history.replaceState(
        window.history.state,
        "",
        u.pathname + u.search + u.hash,
      );
    }
  } catch {}
};

// 最初の pageview より前に印を読む(Analytics の初回送信は描画後に起きるが、念のためモジュールの読み込み時にも処理する)
if (typeof window !== "undefined") readInternalParam();

export const SiteAnalytics = () => {
  const [internal, setInternal] = useState(false);
  useEffect(() => {
    readInternalParam();
    setInternal(isInternal());
  }, []);

  return (
    <>
      <Analytics
        beforeSend={(event) => {
          if (isInternal()) return null;
          try {
            const x = new URL(event.url);
            const r = x.searchParams.get("ref");
            if (r && !x.searchParams.get("utm_source")) {
              x.searchParams.set("utm_source", r);
              return { ...event, url: x.href };
            }
          } catch {}
          return event;
        }}
      />
      {internal ? (
        <div
          style={{
            position: "fixed",
            left: 8,
            bottom: 8,
            zIndex: 2147483647,
            font: "12px/1.4 system-ui, sans-serif",
            background: "rgba(0,0,0,.72)",
            color: "#fff",
            padding: "3px 8px",
            borderRadius: 6,
            pointerEvents: "none",
          }}
        >
          この端末は数えない設定
        </div>
      ) : null}
    </>
  );
};
