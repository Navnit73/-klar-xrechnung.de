"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "@/components/icon";
import { copyToClipboard } from "@/lib/download";

export type CopyState = "idle" | "success" | "error";

/** Copies text and reports success/error for a short time (error stays longer so it can be read). */
export function useCopyState() {
  const [state, setState] = useState<CopyState>("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = useCallback(async (text: string) => {
    const ok = await copyToClipboard(text);
    setState(ok ? "success" : "error");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), ok ? 1800 : 3500);
    return ok;
  }, []);

  return { state, copy };
}

export const COPY_STATE_ICON: Record<CopyState, IconName> = {
  idle: "Copy",
  success: "Check",
  error: "CircleAlert",
};

/** Screen readers do not reliably announce a changed button label, so announce it separately. */
export function CopyAnnouncer({ state }: { state: CopyState }) {
  return (
    <span className="sr-only" role="status" aria-live="polite">
      {state === "success" ? "In die Zwischenablage kopiert." : state === "error" ? "Kopieren nicht möglich." : ""}
    </span>
  );
}

export function CopyButton({
  text,
  label,
  className = "btn btn-secondary btn-sm",
}: {
  text: string;
  label: string;
  className?: string;
}) {
  const { state, copy } = useCopyState();
  return (
    <>
      <button
        type="button"
        className={className}
        data-state={state === "idle" ? undefined : state}
        onClick={() => void copy(text)}
      >
        <Icon name={COPY_STATE_ICON[state]} size={15} />
        {state === "success" ? "Kopiert" : state === "error" ? "Kopieren nicht möglich" : label}
      </button>
      <CopyAnnouncer state={state} />
    </>
  );
}
