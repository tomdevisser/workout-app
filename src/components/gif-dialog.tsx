import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export interface ViewingGif {
  name: string;
  gif: string;
}

export function GifDialog({ viewing, onClose }: { viewing: ViewingGif | null; onClose: () => void }) {
  return (
    <Dialog open={!!viewing} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{viewing?.name}</DialogTitle>
        </DialogHeader>
        {viewing && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={viewing.gif}
            alt={`Correcte uitvoering van ${viewing.name}`}
            className="w-full rounded-lg"
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
