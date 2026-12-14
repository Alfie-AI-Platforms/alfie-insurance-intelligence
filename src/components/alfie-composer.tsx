import { useEffect, useRef, useState, type DragEvent } from "react";
import { FileSpreadsheet, FileText, ImagePlus, ArrowUp, Paperclip, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export type Attachment = { id: string; name: string; size: number; type: string; isImage: boolean; url?: string | undefined };

const ACCEPT = ".pdf,.docx,.xlsx,.csv,.txt,.jpg,.jpeg,.png";
const IMAGE_ACCEPT = ".jpg,.jpeg,.png";
export const formatSize = (bytes: number) => (bytes > 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1000))} KB`);
export const fileExt = (name: string) => (name.split(".").pop() ?? "file").toUpperCase();

export function FileGlyph({ name, className = "size-4" }: { name: string; className?: string }) {
  const ext = fileExt(name);
  return ext === "XLSX" || ext === "CSV" ? <FileSpreadsheet className={className} /> : <FileText className={className} />;
}

export function AttachmentChip({ file, onRemove }: { file: Attachment; onRemove?: (() => void) | undefined }) {
  return <div className="relative flex items-center gap-2 rounded-lg border border-border bg-background p-1.5 pr-3">
    {file.isImage && file.url ? <img src={file.url} alt={file.name} className="size-10 rounded-md object-cover" /> : <div className="flex size-10 items-center justify-center rounded-md bg-secondary text-muted-foreground"><FileGlyph name={file.name} /></div>}
    <div className="min-w-0"><p className="max-w-[140px] truncate text-xs font-medium">{file.name}</p><p className="text-[12px] text-muted-foreground">{fileExt(file.name)} · {formatSize(file.size)}</p></div>
    {onRemove ? <button type="button" onClick={onRemove} aria-label={`Remove ${file.name}`} className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full border border-border bg-popover text-muted-foreground hover:text-foreground"><X className="size-3" /></button> : null}
  </div>;
}

export function AlfieComposer({ placeholder, onSend, value, onChange, pending }: { placeholder: string; onSend: (text: string, files: Attachment[]) => void; value: string; onChange: (value: string) => void; pending?: Attachment[] }) {
  const [files, setFiles] = useState<Attachment[]>([]);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const all = [...(pending ?? []), ...files];

  const add = (list: FileList | null) => {
    if (!list) return;
    const allowed = ACCEPT.split(",");
    const next = Array.from(list).filter((f) => allowed.some((ext) => f.name.toLowerCase().endsWith(ext))).map((f) => {
      const isImage = /\.(jpe?g|png)$/i.test(f.name);
      return { id: crypto.randomUUID(), name: f.name, size: f.size, type: f.type, isImage, url: isImage ? URL.createObjectURL(f) : undefined };
    });
    setFiles((current) => [...current, ...next]);
  };
  useEffect(() => {
    const el = textRef.current;
    if (!el) return;
    if (!value) {
      /* At rest the capsule stays one line tall. Measuring scrollHeight
         here would count the wrapped placeholder and inflate the dock
         on narrow screens. */
      el.style.height = "36px";
      el.style.overflowY = "hidden";
      return;
    }
    el.style.height = "auto";
    const cap = 96; /* four lines, then text scrolls inside */
    el.style.height = `${Math.min(el.scrollHeight, cap)}px`;
    el.style.overflowY = el.scrollHeight > cap ? "auto" : "hidden";
  }, [value]);

  const submit = () => {
    if (!value.trim() && all.length === 0) return;
    onSend(value.trim(), all);
    setFiles([]);
    setTimeout(() => textRef.current?.focus(), 0);
  };
  const onDrop = (e: DragEvent) => { e.preventDefault(); setDragging(false); add(e.dataTransfer.files); };

  return <div onDragOver={(e) => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={onDrop} className={`relative overflow-hidden rounded-[26px] border bg-card py-2 pl-4 pr-2 shadow-workspace transition-colors focus-within:border-foreground/30 ${dragging ? "border-foreground/40 bg-secondary" : "border-border"}`}>
    {dragging ? <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-2xl text-sm font-medium text-primary">Drop files to use in this conversation</div> : null}
    {all.length ? <div className="flex flex-wrap gap-2 px-2 pb-2 pt-2">{all.map((f) => <AttachmentChip key={f.id} file={f} onRemove={files.some((x) => x.id === f.id) ? () => setFiles((c) => c.filter((x) => x.id !== f.id)) : undefined} />)}</div> : null}
    {all.length ? <p className="px-3 text-[12px] text-muted-foreground">{all.length} attachment{all.length > 1 ? "s" : ""} for this conversation only, not added to any permanent record.</p> : null}
    <div className="flex items-end gap-1">
    <textarea ref={textRef} value={value} onChange={(e) => onChange(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }} rows={1} placeholder={placeholder} className="min-w-0 flex-1 resize-none overflow-hidden bg-transparent py-1.5 pr-2 text-sm leading-6 outline-none placeholder:text-muted-foreground [&::placeholder]:whitespace-nowrap" />
      <input ref={fileRef} type="file" multiple accept={ACCEPT} className="hidden" onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
      <input ref={imageRef} type="file" multiple accept={IMAGE_ACCEPT} className="hidden" onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
      <Button type="button" variant="ghost" size="icon" className="size-8 shrink-0 rounded-full" onClick={() => fileRef.current?.click()} aria-label="Add attachment" title="Add attachment (PDF, DOCX, XLSX, CSV, TXT)"><Paperclip className="size-4" /></Button>
      <Button type="button" variant="ghost" size="icon" className="size-8 shrink-0 rounded-full" onClick={() => imageRef.current?.click()} aria-label="Upload image" title="Upload image (JPG, PNG)"><ImagePlus className="size-4" /></Button>
      <Button type="button" variant="ghost" size="icon" onClick={submit} disabled={!value.trim() && all.length === 0} className="ml-1 size-8 shrink-0 rounded-full bg-primary text-primary-foreground hover:bg-primary/85 hover:text-primary-foreground disabled:opacity-30" aria-label="Send"><ArrowUp className="size-4" strokeWidth={2.2} /></Button>
    </div>
  </div>;
}
