"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Lock } from "lucide-react";
import type { PropsWithChildren } from "react";
import type { Device } from "@/state/editor-reducer";

export const MOBILE_WIDTH = 390;
export const MOBILE_HEIGHT = 780;

function storeDomain(storeName: string) {
  const slug = storeName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${slug || "your-store"}.qubegrid.shop`;
}

interface PreviewFrameProps extends PropsWithChildren {
  device: Device;
  storeName: string;
}

/**
 * Desktop: a full-width browser window. Mobile: a 390 × 780 phone. The width change is
 * animated; the storefront inside uses container queries, so its layout really
 * switches to the phone layout instead of just being squeezed.
 */
export function PreviewFrame({
  device,
  storeName,
  children,
}: PreviewFrameProps) {
  const mobile = device === "mobile";

  return (
    <div className="@container/stage flex h-full min-h-0 justify-center overflow-auto p-4 lg:p-6">
      <motion.div
        initial={false}
        animate={{
          width: mobile ? MOBILE_WIDTH : "100%",
          height: mobile ? MOBILE_HEIGHT : "100%",
          borderRadius: mobile ? 44 : 12,
        }}
        transition={{ type: "tween", duration: 0.32, ease: [0.4, 0, 0.2, 1] }}
        className="relative flex max-h-full shrink-0 flex-col overflow-hidden border border-neutral-300 bg-white shadow-xl data-[device=mobile]:border-[10px] data-[device=mobile]:border-neutral-900"
        data-device={device}
        aria-label={`${mobile ? "Mobile" : "Desktop"} preview`}
        role="region"
      >
        <AnimatePresence initial={false} mode="wait">
          {mobile ? (
            <motion.div
              key="phone"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex h-7 shrink-0 items-center justify-center bg-white"
              aria-hidden
            >
              <span className="h-5 w-24 rounded-full bg-neutral-900" />
            </motion.div>
          ) : (
            <motion.div
              key="browser"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex h-10 shrink-0 items-center gap-3 border-b border-neutral-200 bg-neutral-100 px-3"
              aria-hidden
            >
              <span className="flex gap-1.5">
                <span className="size-3 rounded-full bg-red-400" />
                <span className="size-3 rounded-full bg-amber-400" />
                <span className="size-3 rounded-full bg-green-400" />
              </span>
              <span className="mx-auto flex max-w-md min-w-0 flex-1 items-center justify-center gap-1.5 truncate rounded-md bg-white px-3 py-1 text-xs text-neutral-500">
                <Lock className="size-3 shrink-0" />
                <span className="truncate">{storeDomain(storeName)}</span>
              </span>
              <span className="w-12" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* translateZ(0) makes this non-scrolling wrapper the containing block for
            `fixed` children, so the mobile menu covers the frame, not the window. */}
        <div className="relative min-h-0 flex-1 [transform:translateZ(0)]">
          <div className="h-full overflow-y-auto overscroll-contain">
            {children}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
