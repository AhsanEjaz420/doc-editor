"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

const POLL_MS = 10_000;

/**
 * Polls the server document version. When it is newer than the local
 * autosave version, `remoteUpdate` flips true and the editor shows a
 * non-blocking banner — the user keeps editing and the normal 409
 * conflict flow still protects against clobbering on the next save.
 */
export function useRemoteVersion(docId: string, getLocalVersion: () => number) {
  const [remoteUpdate, setRemoteUpdate] = useState(false);
  const getVersionRef = useRef(getLocalVersion);
  useLayoutEffect(() => {
    getVersionRef.current = getLocalVersion;
  });

  useEffect(() => {
    let cancelled = false;

    async function check() {
      if (cancelled || document.visibilityState !== "visible") return;
      try {
        const res = await fetch(`/api/documents/${docId}`, { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { version?: number };
        if (!cancelled && typeof data.version === "number" && data.version > getVersionRef.current()) {
          setRemoteUpdate(true);
        }
      } catch {
        // Transient network errors are ignored; the next poll retries.
      }
    }

    const onVisible = () => {
      if (document.visibilityState === "visible") void check();
    };
    const interval = setInterval(check, POLL_MS);
    document.addEventListener("visibilitychange", onVisible);
    void check();
    return () => {
      cancelled = true;
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [docId]);

  return remoteUpdate;
}
