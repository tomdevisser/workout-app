import { Heart } from "lucide-react";

export function TogetherBadge() {
  return (
    <span className="inline-flex w-fit items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
      <Heart className="size-3 fill-current" aria-hidden="true" />
      Samen
    </span>
  );
}
