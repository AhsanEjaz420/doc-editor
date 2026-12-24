"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Markdown } from "@tiptap/markdown";

import { ExportButton } from "./export-button";
import { ShareDialog } from "./share-dialog";
import { SaveStatus } from "./save-status";
import { TitleInput } from "./title-input";
import { Toolbar } from "./toolbar";
import { useAutosave } from "./use-autosave";
import { useRemoteVersion } from "./use-remote-version";

export interface ShareEntry {
  userId: string;
  name: string;
  email: string;
  role: "viewer" | "editor";
}

export interface ShareCandidate {
  id: string;
  name: string;
  email: string;
}

interface Props {
  docId: string;
  initialTitle: string;
  initialContent: string;
  initialVersion: number;
  access: "owner" | "editor" | "viewer";
  ownerName: string;
  shares: ShareEntry[];
  candidates: ShareCandidate[];
  shareError?: string;
}

/**
 * StarterKit is trimmed to exactly what the server-side sanitizer allows
 * (p, br, h1–h3, strong, em, u, ul, ol, li) so nothing a user types can be
 * silently stripped on save.
 */
const EXTENSIONS = [
  StarterKit.configure({
    heading: { levels: [1, 2, 3] },
    blockquote: false,
    code: false,
    codeBlock: false,
    horizontalRule: false,
    link: false,
    strike: false,
    trailingNode: false,
  }),
  Markdown,
];

export function DocumentEditor(props: Props) {
  const { docId, initialTitle, initialContent, initialVersion, access } = props;
  const editable = access !== "viewer";

  const [title, setTitle] = useState(initialTitle);
  const editorRef = useRef<Editor | null>(null);

  const getContent = useCallback(() => editorRef.current?.getHTML() ?? initialContent, [initialContent]);
  const { status, errorMessage, schedule, retry, getVersion } = useAutosave({
    docId,
    initialVersion,
    getContent,
  });
  const remoteUpdate = useRemoteVersion(docId, getVersion);

  const editor = useEditor({
    extensions: EXTENSIONS,
    content: initialContent,
    editable,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "doc-content min-h-[50vh] px-8 py-8 text-[15px] leading-7 text-zinc-800 outline-none",
        "data-placeholder": "Start typing…",
      },
    },
    onUpdate: () => {
      schedule({ content: true });
    },
  });

  useEffect(() => {
    editorRef.current = editor;
  }, [editor]);

  // A 409 means someone else saved first: freeze the editor so nothing typed
  // afterwards is silently lost. emitUpdate=false avoids a spurious save.
  useEffect(() => {
    if (status === "conflict" && editor) {
      editor.setEditable(false, false);
    }
  }, [status, editor]);

  function onTitleChange(value: string) {
    setTitle(value);
    schedule({ title: value.trim() || "Untitled document" });
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-6 py-6">
      <div className="flex items-center gap-3">
        <Link href="/" className="shrink-0 text-sm text-zinc-400 hover:text-zinc-600">
          ← Dashboard
        </Link>
        <TitleInput value={title} onChange={onTitleChange} readOnly={!editable} />
        <SaveStatus status={status} errorMessage={errorMessage} onRetry={retry} />
        <ExportButton editor={editor} title={title} />
        {access === "owner" ? (
          <ShareDialog
            docId={docId}
            shares={props.shares}
            candidates={props.candidates}
            shareError={props.shareError}
          />
        ) : null}
      </div>

      {remoteUpdate ? (
        <div className="mt-3 flex items-center justify-between rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          <span>A newer version of this document was saved elsewhere.</span>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="font-medium underline underline-offset-2 hover:text-amber-900"
          >
            Reload to see it
          </button>
        </div>
      ) : null}

      {access === "viewer" ? (
        <p className="mt-3 rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-500">
          You have view-only access to this document (owned by {props.ownerName}).
        </p>
      ) : null}

      <div className="mt-4 flex-1 overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm">
        {editable ? <Toolbar editor={editor} /> : null}
        <EditorContent editor={editor} />
      </div>

      <p className="mt-3 text-right text-xs text-zinc-400">
        {editable ? "Changes save automatically." : ""}
      </p>
    </div>
  );
}
