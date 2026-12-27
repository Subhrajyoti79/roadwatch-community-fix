import { Check, ThumbsUp } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { supportIssue, useSupportedIds } from "@/lib/store";

export function SupportButton({ id, size = "sm" }: { id: string; size?: "sm" | "default" }) {
  const supported = useSupportedIds().includes(id);

  const onSupport = () => {
    const result = supportIssue(id);
    if (result === "added") toast.success("Thanks! Your support has been counted.");
    else if (result === "already") toast.info("You've already supported this issue.");
    else toast.error("We couldn't save your support. Please try again.");
  };

  if (supported) {
    return (
      <Button size={size} variant="secondary" disabled>
        <Check aria-hidden /> Supported
      </Button>
    );
  }
  return (
    <Button size={size} variant="default" onClick={onSupport}>
      <ThumbsUp aria-hidden /> Support This Issue
    </Button>
  );
}
