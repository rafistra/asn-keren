"use client";

import { useRef, useState } from "react";
import { EditorContent, Node, mergeAttributes, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { Table, TableCell, TableHeader, TableRow } from "@tiptap/extension-table";
import { Mathematics } from "@tiptap/extension-mathematics";
import {
  BoldIcon,
  Heading2Icon,
  Heading3Icon,
  ImageIcon,
  ItalicIcon,
  ListIcon,
  ListOrderedIcon,
  SigmaIcon,
  SquareDashedIcon,
  TableIcon,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { DialogRumus, type IsianRumus } from "./DialogRumus";
import { unggahGambar } from "./unggah-klien";

/** Kotak "Contoh Soal" di materi modul (FR-MDL-002). */
const ContohSoal = Node.create({
  name: "contohSoal",
  group: "block",
  content: "block+",
  defining: true,
  parseHTML: () => [{ tag: "div.contoh-soal" }],
  renderHTML: ({ HTMLAttributes }) => ["div", mergeAttributes(HTMLAttributes, { class: "contoh-soal" }), 0],
});

function Tombol({ aktif, label, onClick, children }: { aktif?: boolean; label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={aktif}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn("inline-flex size-9 items-center justify-center rounded-sm hover:bg-muted", aktif && "bg-primary text-on-primary hover:bg-primary-hover")}
    >
      {children}
    </button>
  );
}

function BilahAlat({ editor, lengkap, onRumus }: { editor: Editor; lengkap: boolean; onRumus: () => void }) {
  const file = useRef<HTMLInputElement>(null);
  return (
    <div className="flex flex-wrap gap-1 border-b border-border p-1" role="toolbar" aria-label="Format teks">
      <Tombol label="Tebal" aktif={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()}>
        <BoldIcon className="size-4" />
      </Tombol>
      <Tombol label="Miring" aktif={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()}>
        <ItalicIcon className="size-4" />
      </Tombol>
      {lengkap ? (
        <>
          <Tombol label="Judul 2" aktif={editor.isActive("heading", { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
            <Heading2Icon className="size-4" />
          </Tombol>
          <Tombol label="Judul 3" aktif={editor.isActive("heading", { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
            <Heading3Icon className="size-4" />
          </Tombol>
        </>
      ) : null}
      <Tombol label="Daftar berpoin" aktif={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()}>
        <ListIcon className="size-4" />
      </Tombol>
      <Tombol label="Daftar bernomor" aktif={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
        <ListOrderedIcon className="size-4" />
      </Tombol>
      <Tombol label="Sisipkan tabel" onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>
        <TableIcon className="size-4" />
      </Tombol>
      <Tombol label="Sisipkan gambar" onClick={() => file.current?.click()}>
        <ImageIcon className="size-4" />
      </Tombol>
      <Tombol label="Sisipkan rumus" onClick={onRumus}>
        <SigmaIcon className="size-4" />
      </Tombol>
      {lengkap ? (
        <Tombol label="Kotak Contoh Soal" aktif={editor.isActive("contohSoal")} onClick={() => editor.chain().focus().toggleWrap("contohSoal").run()}>
          <SquareDashedIcon className="size-4" />
        </Tombol>
      ) : null}
      <input
        ref={file}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          try {
            const url = await unggahGambar(f);
            editor.chain().focus().setImage({ src: url, alt: "" }).run();
          } catch (err) {
            toast.error((err as Error).message);
          }
        }}
      />
    </div>
  );
}

/** Editor rich text Admin (Tiptap). Keluaran HTML disanitasi lagi di server. */
export function EditorKaya({
  id,
  nilai,
  onChange,
  lengkap = false,
  invalid,
  label,
}: {
  id: string;
  nilai: string;
  onChange: (html: string) => void;
  lengkap?: boolean;
  invalid?: boolean;
  label: string;
}) {
  const [rumus, setRumus] = useState<IsianRumus | null>(null);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false } }),
      Image,
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
      ContohSoal,
      // Rumus LaTeX (lib/rumus.ts). Klik rumus untuk mengubah atau menghapusnya.
      Mathematics.configure({
        katexOptions: { output: "mathml", throwOnError: false },
        inlineOptions: { onClick: (node, pos) => setRumus({ latex: node.attrs.latex, blok: false, pos }) },
        blockOptions: { onClick: (node, pos) => setRumus({ latex: node.attrs.latex, blok: true, pos }) },
      }),
    ],
    content: nilai,
    editorProps: {
      attributes: {
        id,
        "aria-label": label,
        "aria-multiline": "true",
        role: "textbox",
        class: "konten-kaya min-h-40 px-3 py-2 outline-none",
      },
    },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });
  return (
    <div
      className={cn(
        "rounded-sm border border-input bg-background focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50",
        invalid && "border-destructive",
      )}
    >
      {editor ? <BilahAlat editor={editor} lengkap={lengkap} onRumus={() => setRumus({ latex: "", blok: false })} /> : null}
      <EditorContent editor={editor} />
      <DialogRumus
        isian={rumus}
        onTutup={() => setRumus(null)}
        onSimpan={(r) => {
          if (!editor) return;
          const c = editor.chain().focus();
          if (r.pos === undefined) (r.blok ? c.insertBlockMath({ latex: r.latex }) : c.insertInlineMath({ latex: r.latex })).run();
          else (r.blok ? c.updateBlockMath({ latex: r.latex, pos: r.pos }) : c.updateInlineMath({ latex: r.latex, pos: r.pos })).run();
          setRumus(null);
        }}
        onHapus={() => {
          if (!editor || !rumus || rumus.pos === undefined) return;
          const c = editor.chain().focus();
          (rumus.blok ? c.deleteBlockMath({ pos: rumus.pos }) : c.deleteInlineMath({ pos: rumus.pos })).run();
          setRumus(null);
        }}
      />
    </div>
  );
}
