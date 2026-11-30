import { LockIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function BadgePaket({ jenis }: { jenis: string }) {
  return jenis === "PREMIUM" ? (
    <Badge className="bg-accent text-on-signal">Premium</Badge>
  ) : (
    <Badge variant="outline" className="border-text-muted">
      Gratis
    </Badge>
  );
}

export function IkonGembok({ className }: { className?: string }) {
  return <LockIcon className={className ?? "size-4"} strokeWidth={1.5} aria-label="Terkunci" role="img" />;
}
