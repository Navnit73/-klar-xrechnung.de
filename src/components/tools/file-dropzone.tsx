"use client";

import { useId, useState, type DragEvent, type ReactNode } from "react";
import { Icon } from "@/components/icon";
import { fileSizeLabel } from "@/lib/download";

export interface SelectedFileInfo {
  name: string;
  size: number;
}

export function FileDropzone({
  onFile,
  file,
  onClear,
  title,
  hint,
  meta,
  accept,
  busy = false,
  children,
}: {
  onFile: (file: File) => void | Promise<void>;
  file?: SelectedFileInfo | null;
  onClear?: () => void;
  title: string;
  hint?: string;
  meta?: string;
  accept: string;
  busy?: boolean;
  children?: ReactNode;
}) {
  const id = useId();
  const [dragging, setDragging] = useState(false);

  function handleFileList(files: FileList | null) {
    const first = files?.[0];
    if (first) void onFile(first);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    if (busy) return;
    handleFileList(event.dataTransfer.files);
  }

  return (
    <div>
      <label
        htmlFor={id}
        className={`dropzone ${dragging ? "is-drag" : ""}`}
        onDragOver={(event) => {
          event.preventDefault();
          if (!busy) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <input
          id={id}
          type="file"
          accept={accept}
          disabled={busy}
          onChange={(event) => {
            handleFileList(event.target.files);
            event.target.value = "";
          }}
        />
        <span className="dropzone-icon">
          <Icon name={busy ? "RotateCcw" : "Upload"} size={21} />
        </span>
        <span className="dropzone-title">{busy ? "Datei wird gelesen …" : title}</span>
        {hint ? <span className="dropzone-hint">{hint}</span> : null}
        {meta ? <span className="dropzone-meta">{meta}</span> : null}
      </label>
      {file ? (
        <div className="file-chip">
          <span className="file-chip-icon">
            <Icon name={file.name.toLowerCase().endsWith(".pdf") ? "FileText" : "FileCode2"} size={18} />
          </span>
          <div className="file-chip-meta">
            <div className="file-chip-name">{file.name}</div>
            <div className="file-chip-size">{fileSizeLabel(file.size)} · lokal eingelesen</div>
          </div>
          {onClear ? (
            <button
              type="button"
              className="icon-btn file-chip-remove"
              aria-label="Datei entfernen"
              onClick={onClear}
            >
              <Icon name="X" size={17} />
            </button>
          ) : null}
        </div>
      ) : null}
      {children}
    </div>
  );
}
