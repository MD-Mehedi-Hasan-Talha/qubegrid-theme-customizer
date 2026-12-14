import { toast } from "sonner";

export function notifySaved() {
  toast.success("Theme saved", { id: "theme-saved" });
}
