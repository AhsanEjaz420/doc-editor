"use client";

import {
  Bold,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  List,
  ListOrdered,
  Redo2,
  Underline,
  Undo2,
} from "lucide-react";
import { type Editor } from "@tiptap/react";

import { IconButton } from "@/components/ui/icon-button";

function Divider() {
  return <span className="mx-1 h-5 w-px bg-line" aria-hidden />;
}

export function Toolbar({ editor }: { editor: Editor | null }) {
  if (!editor) return null;
  return (
    <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5">
      <IconButton
        label="Bold"
        shortcut="Ctrl+B"
        active={editor.isActive("bold")}
        onClick={() => editor.chain().focus().toggleBold().run()}
      >
        <Bold size={16} strokeWidth={2} />
      </IconButton>
      <IconButton
        label="Italic"
        shortcut="Ctrl+I"
        active={editor.isActive("italic")}
        onClick={() => editor.chain().focus().toggleItalic().run()}
      >
        <Italic size={16} strokeWidth={2} />
      </IconButton>
      <IconButton
        label="Underline"
        shortcut="Ctrl+U"
        active={editor.isActive("underline")}
        onClick={() => editor.chain().focus().toggleUnderline().run()}
      >
        <Underline size={16} strokeWidth={2} />
      </IconButton>

      <Divider />

      {([1, 2, 3] as const).map((level) => {
        const Icon = level === 1 ? Heading1 : level === 2 ? Heading2 : Heading3;
        return (
          <IconButton
            key={level}
            label={`Heading ${level}`}
            shortcut={`Ctrl+Alt+${level}`}
            active={editor.isActive("heading", { level })}
            onClick={() => editor.chain().focus().toggleHeading({ level }).run()}
          >
            <Icon size={16} strokeWidth={2} />
          </IconButton>
        );
      })}

      <Divider />

      <IconButton
        label="Bullet list"
        shortcut="Ctrl+Shift+8"
        active={editor.isActive("bulletList")}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
      >
        <List size={16} strokeWidth={2} />
      </IconButton>
      <IconButton
        label="Numbered list"
        shortcut="Ctrl+Shift+7"
        active={editor.isActive("orderedList")}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
      >
        <ListOrdered size={16} strokeWidth={2} />
      </IconButton>

      <Divider />

      <IconButton
        label="Undo"
        shortcut="Ctrl+Z"
        disabled={!editor.can().undo()}
        onClick={() => editor.chain().focus().undo().run()}
      >
        <Undo2 size={16} strokeWidth={2} />
      </IconButton>
      <IconButton
        label="Redo"
        shortcut="Ctrl+Y"
        disabled={!editor.can().redo()}
        onClick={() => editor.chain().focus().redo().run()}
      >
        <Redo2 size={16} strokeWidth={2} />
      </IconButton>
    </div>
  );
}
