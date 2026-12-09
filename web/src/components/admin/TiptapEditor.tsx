'use client';

import { useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';

export function TiptapEditor({
  value,
  onChange,
  placeholder = 'Write content...'
}: {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({ openOnClick: false }),
      Placeholder.configure({ placeholder })
    ],
    content: value,
    immediatelyRender: false,
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    }
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value || '');
    }
  }, [value, editor]);

  if (!editor) return null;

  return (
    <div className="rounded-xl border border-gold/40 bg-pearl overflow-hidden">
      <div className="flex flex-wrap gap-1 p-2 bg-sand/50 border-b border-gold/30 text-xs">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`px-2.5 py-1 rounded ${editor.isActive('bold') ? 'bg-navy text-pearl' : 'bg-pearl text-navy'}`}
        >
          Bold
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`px-2.5 py-1 rounded ${editor.isActive('italic') ? 'bg-navy text-pearl' : 'bg-pearl text-navy'}`}
        >
          Italic
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={`px-2.5 py-1 rounded ${editor.isActive('heading', { level: 2 }) ? 'bg-navy text-pearl' : 'bg-pearl text-navy'}`}
        >
          H2
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`px-2.5 py-1 rounded ${editor.isActive('bulletList') ? 'bg-navy text-pearl' : 'bg-pearl text-navy'}`}
        >
          List
        </button>
      </div>
      <EditorContent editor={editor} className="p-3 min-h-[160px] prose prose-sm max-w-none focus:outline-none" />
    </div>
  );
}
