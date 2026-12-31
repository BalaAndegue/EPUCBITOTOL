'use client';

import { useRef, useState } from 'react';
import { TableKit } from '@tiptap/extension-table';
import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import type { RichNode } from '@/lib/rich-text';
import { wordToHtml } from '@/lib/word-import';

type Props = {
  id: string;
  label: string;
  describedBy?: string;
  value: RichNode | null;
  onChange: (value: RichNode | null) => void;
  /** Documents Word joints au même contenu. */
  documents: { name: string; url: string }[];
};

const extensions = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    code: false,
    codeBlock: false,
    strike: false,
    link: { openOnClick: false, defaultProtocol: 'https', protocols: ['mailto', 'tel'] },
  }),
  TableKit.configure({ table: { resizable: false } }),
];

type Command = { label: string; name?: string; active: (editor: Editor) => boolean; run: (editor: Editor) => void; className?: string };

const commands: Command[] = [
  { label: 'Titre', active: (e) => e.isActive('heading', { level: 2 }), run: (e) => e.chain().focus().toggleHeading({ level: 2 }).run() },
  { label: 'Sous-titre', active: (e) => e.isActive('heading', { level: 3 }), run: (e) => e.chain().focus().toggleHeading({ level: 3 }).run() },
  { label: 'G', name: 'Gras', className: 'font-bold', active: (e) => e.isActive('bold'), run: (e) => e.chain().focus().toggleBold().run() },
  { label: 'I', name: 'Italique', className: 'italic', active: (e) => e.isActive('italic'), run: (e) => e.chain().focus().toggleItalic().run() },
  { label: 'S', name: 'Souligné', className: 'underline', active: (e) => e.isActive('underline'), run: (e) => e.chain().focus().toggleUnderline().run() },
  { label: 'Liste', active: (e) => e.isActive('bulletList'), run: (e) => e.chain().focus().toggleBulletList().run() },
  { label: 'Liste 1, 2, 3', active: (e) => e.isActive('orderedList'), run: (e) => e.chain().focus().toggleOrderedList().run() },
  { label: 'Citation', active: (e) => e.isActive('blockquote'), run: (e) => e.chain().focus().toggleBlockquote().run() },
];

export default function RichTextEditor({ id, label, describedBy, value, onChange, documents }: Props) {
  const [notice, setNotice] = useState('');
  const picker = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    extensions,
    content: value,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        id,
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': label,
        ...(describedBy && { 'aria-describedby': describedBy }),
        class: 'rich-text min-h-[16rem] max-h-[32rem] overflow-y-auto px-4 py-3 focus:outline-none',
      },
    },
    // React n'envoie au serveur que des objets ordinaires ; ceux de l'éditeur n'en sont pas tous.
    onUpdate: ({ editor: current }) => onChange(current.isEmpty ? null : (JSON.parse(JSON.stringify(current.getJSON())) as RichNode)),
  });

  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      active: commands.map(({ active }) => (current ? active(current) : false)),
      link: current?.isActive('link') ?? false,
      undo: current?.can().undo() ?? false,
      redo: current?.can().redo() ?? false,
      empty: current?.isEmpty ?? true,
    }),
  });

  if (!editor) return <div className="field min-h-[20rem]" aria-busy="true" />;

  const setLink = () => {
    if (state?.link) return void editor.chain().focus().extendMarkRange('link').unsetLink().run();
    const typed = window.prompt('Adresse du lien, par exemple https://…')?.trim();
    if (!typed) return;
    const href = /^(https?:|mailto:|tel:)/i.test(typed) ? typed : `https://${typed}`;
    const chain = editor.chain().focus();
    if (editor.state.selection.empty) chain.insertContent({ type: 'text', text: typed, marks: [{ type: 'link', attrs: { href } }] }).run();
    else chain.setLink({ href }).run();
  };

  const importWord = async (read: () => Promise<ArrayBuffer>) => {
    if (!editor.isEmpty && !window.confirm('Remplacer le texte actuel par celui du document ?')) return;
    setNotice('Lecture du document');
    try {
      const html = await wordToHtml(await read());
      if (!html) throw new Error('Document sans texte');
      editor.chain().setContent(html, { emitUpdate: true }).run();
      setNotice('Texte repris. Relisez-le, puis retirez le titre s’il se répète.');
    } catch (error) {
      console.error(error);
      setNotice('Ce document n’a pas pu être lu. Ouvrez-le dans Word, copiez son texte et collez-le ici.');
    }
  };

  const button = 'min-h-[2.5rem] rounded-lg px-3 hover:bg-brand-soft disabled:opacity-40 aria-pressed:bg-brand aria-pressed:text-white';

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        {documents.map(({ name, url }) => (
          <button
            key={url}
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() =>
              importWord(async () => {
                const response = await fetch(url);
                if (!response.ok) throw new Error(`Réponse ${response.status}`);
                return response.arrayBuffer();
              })
            }
          >
            Reprendre le texte de « {name} »
          </button>
        ))}
        <button type="button" className="link min-h-[2.5rem]" onClick={() => picker.current?.click()}>
          {documents.length > 0 ? 'Choisir un autre document Word' : 'Reprendre le texte d’un document Word'}
        </button>
        <input
          ref={picker}
          type="file"
          accept=".docx"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) void importWord(() => file.arrayBuffer());
          }}
        />
      </div>
      <div className="field overflow-hidden p-0 focus-within:outline focus-within:outline-[3px] focus-within:outline-brand">
        <div role="toolbar" aria-label={`Mise en forme : ${label}`} className="flex flex-wrap gap-1 border-b border-line bg-paper p-1.5">
          {commands.map(({ label: text, name, className = '', run }, index) => (
            <button
              key={text}
              type="button"
              aria-pressed={state?.active[index] ?? false}
              aria-label={name}
              title={name}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => run(editor)}
              className={`${button} ${className}`}
            >
              {text}
            </button>
          ))}
          <button type="button" aria-pressed={state?.link ?? false} onClick={setLink} className={button}>
            Lien
          </button>
          <span className="ml-auto flex gap-1">
            <button type="button" disabled={!state?.undo} onClick={() => editor.chain().focus().undo().run()} className={button}>
              Annuler
            </button>
            <button type="button" disabled={!state?.redo} onClick={() => editor.chain().focus().redo().run()} className={button}>
              Rétablir
            </button>
          </span>
        </div>
        <EditorContent editor={editor} />
      </div>
      <p role="status" className="field-hint">
        {notice}
      </p>
    </>
  );
}
