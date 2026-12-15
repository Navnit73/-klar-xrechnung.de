"use client";

import { useEffect } from "react";
import { Icon } from "@/components/icon";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="main">
      <div className="container error-page">
        <div className="eyebrow">Unerwarteter Fehler</div>
        <h1>Das hat nicht geklappt.</h1>
        <p>
          Bitte laden Sie die Seite neu. Ihre Eingaben bleiben, sofern Sie im
          Browser gearbeitet haben, auf Ihrem Gerät. Es wurden keine Dateien
          hochgeladen.
        </p>
        <button type="button" className="btn btn-primary" onClick={reset}>
          <Icon name="RotateCcw" size={16} /> Erneut versuchen
        </button>
      </div>
    </main>
  );
}
