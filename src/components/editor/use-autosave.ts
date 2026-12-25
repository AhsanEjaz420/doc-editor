"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

export type SaveStatus = "idle" | "dirty" | "saving" | "saved" | "error" | "conflict" | "too-large";

type Patch = { title?: string; content?: boolean };

const DEBOUNCE_MS = 800;

/**
 * Debounced, serial autosave with optimistic concurrency.
 * - Edits merge into one pending patch, sent 800 ms after the last change.
 * - Only one request in flight; later edits go out right after it.
 * - Every request carries `baseVersion`; a 409 means someone else saved
 *   first, so autosave stops instead of overwriting their work.
 * - Content HTML is read lazily (`getContent`) at send time.
 */
export function useAutosave(opts: {
  docId: string;
  initialVersion: number;
  getContent: () => string;
}) {
  const { docId } = opts;
  const getContentRef = useRef(opts.getContent);
  useLayoutEffect(() => {
    getContentRef.current = opts.getContent;
  });

  const [status, setStatus] = useState<SaveStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const versionRef = useRef(opts.initialVersion);
  const pendingRef = useRef<Patch | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inFlightRef = useRef(false);
  const stoppedRef = useRef(false);
  const flushRef = useRef<(options?: { keepalive?: boolean }) => Promise<void>>(async () => {});

  const flush = useCallback(
    async (options: { keepalive?: boolean } = {}) => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      const patch = pendingRef.current;
      if (!patch || inFlightRef.current || stoppedRef.current) return;
      pendingRef.current = null;
      inFlightRef.current = true;
      setStatus("saving");

      const body: Record<string, unknown> = { baseVersion: versionRef.current };
      if (patch.title !== undefined) body.title = patch.title;
      if (patch.content) body.content = getContentRef.current();

      try {
        const json = JSON.stringify(body);
        const res = await fetch(`/api/documents/${docId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: json,
          // Browsers cap keepalive bodies at 64 KB; larger saves use a normal request.
          keepalive: options.keepalive && json.length < 60_000,
        });
        const data = await res.json().catch(() => ({}));
        inFlightRef.current = false;

        if (res.ok) {
          versionRef.current = data.version;
          setErrorMessage(null);
          if (pendingRef.current) {
            void flushRef.current();
          } else {
            setStatus("saved");
          }
          return;
        }
        if (res.status === 409) {
          stoppedRef.current = true;
          setStatus("conflict");
          return;
        }
        if (res.status === 413) {
          pendingRef.current = mergePending(patch, pendingRef.current);
          setStatus("too-large");
          return;
        }
        // Validation errors (400) are not retried automatically; others keep
        // the patch so the user can hit Retry.
        pendingRef.current = res.status === 400 ? pendingRef.current : mergePending(patch, pendingRef.current);
        setErrorMessage(data.error ?? null);
        setStatus("error");
      } catch {
        inFlightRef.current = false;
        pendingRef.current = mergePending(patch, pendingRef.current);
        setErrorMessage(null);
        setStatus("error");
      }
    },
    [docId],
  );

  useEffect(() => {
    flushRef.current = flush;
  }, [flush]);

  const schedule = useCallback(
    (patch: Patch) => {
      if (stoppedRef.current) return;
      pendingRef.current = { ...pendingRef.current, ...patch };
      setStatus((s) => (s === "saving" ? s : "dirty"));
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => void flush(), DEBOUNCE_MS);
    },
    [flush],
  );

  // Flush pending edits when the tab hides/closes and warn while unsaved.
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === "hidden") void flush({ keepalive: true });
    };
    const onPageHide = () => void flush({ keepalive: true });
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (pendingRef.current || inFlightRef.current) e.preventDefault();
    };
    const onBlur = () => void flush();
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("beforeunload", onBeforeUnload);
    window.addEventListener("blur", onBlur);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("beforeunload", onBeforeUnload);
      window.removeEventListener("blur", onBlur);
      void flush({ keepalive: true });
    };
  }, [flush]);

  return {
    status,
    errorMessage,
    schedule,
    retry: () => void flush(),
    getVersion: () => versionRef.current,
  };
}

/** Newer pending edits win over the patch that failed to send. */
function mergePending(failed: Patch, newer: Patch | null): Patch {
  return { ...failed, ...(newer ?? {}) };
}
