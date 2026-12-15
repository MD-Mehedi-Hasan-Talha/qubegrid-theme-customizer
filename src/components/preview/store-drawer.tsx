"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import {
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";
import { cn } from "@/lib/utils";

/**
 * A modal panel inside the store: the mobile menu, the cart and search. It is `fixed`,
 * and <ThemeScope> is its containing block, so in the editor it covers the preview
 * frame, not the window. Escape and the backdrop close it; focus moves into the panel
 * and returns to the button that opened it.
 */
export function StoreDrawer({
  open,
  onClose,
  title,
  side,
  closeLabel = "Close",
  initialFocusRef,
  className,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  side: "left" | "right" | "top";
  closeLabel?: string;
  /** Focused on open instead of the Close button (e.g. the search field). */
  initialFocusRef?: RefObject<HTMLElement | null>;
  className?: string;
  children: ReactNode;
}) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);

  // Reads the latest onClose without re-running the open/close effect.
  const close = useEffectEvent(() => onClose());

  useEffect(() => {
    if (!open) return;
    const opener =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    (initialFocusRef?.current ?? closeRef.current)?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (opener?.isConnected) opener.focus();
    };
  }, [open, initialFocusRef]);

  const offscreen =
    side === "left"
      ? { x: "-100%" }
      : side === "right"
        ? { x: "100%" }
        : { y: "-100%" };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-30">
          <motion.div
            className="absolute inset-0 bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className={cn(
              "absolute flex flex-col bg-white shadow-xl",
              side === "left" && "inset-y-0 left-0 w-72 max-w-[85%]",
              side === "right" && "inset-y-0 right-0 w-96 max-w-[90%]",
              side === "top" && "inset-x-0 top-0 max-h-[85%]",
              className,
            )}
            initial={offscreen}
            animate={{ x: 0, y: 0 }}
            exit={offscreen}
            transition={{ type: "tween", duration: 0.25, ease: "easeOut" }}
          >
            <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-neutral-200 px-4">
              <h2 id={titleId} className="truncate font-semibold">
                {title}
              </h2>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label={closeLabel}
                className="flex size-9 shrink-0 items-center justify-center rounded-md hover:bg-neutral-100"
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
