"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Markdown } from "@tiptap/markdown";
import { ArrowLeft, Eye } from "lucide-react";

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

function countWords(html: string): number {
  const text = html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ");
  const words = text.trim().split(/\s+/).filter(Boolean);
  return words.length;
}

export function DocumentEditor(props: Props) {
  const { docId, initialTitle, initialContent, initialVersion, access } = props;
  const editable = access !== "viewer";

  const [title, setTitle] = useState(initialTitle);
  const [words, setWords] = useState(() => countWords(initialContent));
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
        class: "doc-content min-h-[55vh] px-2 py-4 text-ink outline-none",
        "data-placeholder": "Start writing — your work saves automatically.",
      },
    },
    onUpdate: ({ editor: e }) => {
      setWords(countWords(e.getText()));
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
    <div className="page-in mx-auto flex w-full max-w-4xl flex-1 flex-col px-6 pb-10 pt-6">
      {/* Desk bar: navigation left, status + actions right */}
      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2 text-sm text-ink-soft transition-colors hover:bg-[#efeadd] hover:text-ink"
        >
          <ArrowLeft size={15} />
          <span className="hidden sm:inline">Dashboard</span>
        </Link>
        <div className="ml-auto flex items-center gap-2">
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
      </div>

      {status === "conflict" ? (
        <div className="fade-in mt-3 flex items-center justify-between rounded-lg border border-[#ecc9c2] bg-[#faf0ee] px-3.5 py-2.5 text-xs text-danger">
          <span>
            <strong className="font-semibold">Changed elsewhere.</strong> Someone saved a newer version
            of this document, so editing is paused to protect their work.
          </span>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="ml-4 shrink-0 rounded-md bg-danger px-2.5 py-1 font-semibold text-paper transition-opacity hover:opacity-90"
          >
            Reload latest
          </button>
        </div>
      ) : remoteUpdate ? (
        <div className="fade-in mt-3 flex items-center justify-between rounded-lg border border-[#e8d9a8] bg-[#faf5e4] px-3.5 py-2 text-xs text-saving">
          <span>
            A newer version of this document was saved elsewhere — continuing to edit may cause a
            conflict when you save.
          </span>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="ml-4 shrink-0 font-semibold underline underline-offset-2 hover:text-ink"
          >
            Reload to see it
          </button>
        </div>
      ) : null}

      {access === "viewer" ? (
        <p className="fade-in mt-3 flex items-center gap-2 rounded-lg border border-line bg-card px-3.5 py-2 text-xs text-ink-soft">
          <Eye size={13} className="text-accent" />
          View-only access — this document is owned by {props.ownerName}.
        </p>
      ) : null}

      {/* The page */}
      <div className="mt-4 flex-1 overflow-hidden rounded-xl border border-line bg-paper shadow-[0_1px_3px_rgba(60,50,30,0.08),0_8px_24px_rgba(60,50,30,0.06)]">
        <div className="border-b border-line bg-card/70 px-5 pb-4 pt-5">
          <TitleInput value={title} onChange={onTitleChange} readOnly={!editable} />
        </div>
        {editable ? (
          <div className="border-b border-line bg-card/40">
            <Toolbar editor={editor} />
          </div>
        ) : null}
        <div className="px-6 pb-8 pt-2 sm:px-10">
          <EditorContent editor={editor} />
        </div>
        <div className="flex items-center justify-between border-t border-line bg-card/50 px-5 py-2 text-[11px] text-ink-faint">
          <span>{words === 1 ? "1 word" : `${words} words`}</span>
          <span>{editable ? "Changes save automatically" : ""}</span>
        </div>
      </div>
    </div>
  );
}
