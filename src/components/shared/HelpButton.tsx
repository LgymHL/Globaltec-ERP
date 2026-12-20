import { useState } from "react";
import { HelpCircle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function HelpButton({ title, body }: { title: string; body: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card hover:bg-muted/30 hover:border-primary/40 hover:text-primary text-muted-foreground px-2.5 py-1.5 text-xs font-medium transition-colors"
        title="Ajuda da tela"
      >
        <HelpCircle className="size-3.5" />
        <span className="hidden sm:inline">Ajuda da tela</span>
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg bg-card border-border">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-foreground">
              <HelpCircle className="size-5 text-primary" /> {title}
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-line">{body}</p>
        </DialogContent>
      </Dialog>
    </>
  );
}