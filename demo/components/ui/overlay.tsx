"use client";
import * as Radix from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { usePhoneFrame } from "@/components/shell/phone-frame";
import { IconButton } from "./button";

interface OverlayProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  desc?: string;
  children?: ReactNode;
  footer?: ReactNode;
}

const PANEL = {
  dialog: "top-1/2 left-1/2 max-h-[calc(100%-32px)] w-[calc(100%-32px)] max-w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-card",
  sheet: "inset-x-0 bottom-0 mx-auto max-h-[88%] max-w-[560px] rounded-t-card",
  drawer: "inset-y-0 right-0 w-full max-w-[420px]",
};

/** Di layar mobile, lapisan dipasang di dalam bingkai HP, bukan seluruh jendela. */
function Overlay({ kind, open, onOpenChange, title, desc, children, footer, fullWindow }: OverlayProps & { kind: keyof typeof PANEL; fullWindow?: boolean }) {
  const frame = usePhoneFrame();
  const inFrame = !fullWindow && !!frame;
  const pos = inFrame ? "absolute" : "fixed";
  return (
    <Radix.Root open={open} onOpenChange={onOpenChange}>
      <Radix.Portal container={inFrame ? frame : undefined}>
        <Radix.Overlay className={cn(pos, "inset-0 z-50 bg-navy-900/50")} />
        <Radix.Content
          className={cn(pos, "z-50 flex flex-col bg-surface text-ink focus:outline-none", PANEL[kind])}
          {...(desc ? {} : { "aria-describedby": undefined })}
        >
          <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3">
            <div className="flex flex-col gap-1">
              <Radix.Title className="t-h2">{title}</Radix.Title>
              {desc && <Radix.Description className="t-small text-ink-2">{desc}</Radix.Description>}
            </div>
            <Radix.Close asChild>
              <IconButton label="Tutup" className="-mt-1.5 -mr-2 text-ink-2 hover:bg-canvas">
                <X size={20} strokeWidth={1.75} aria-hidden />
              </IconButton>
            </Radix.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-1 pb-5">{children}</div>
          {footer && <div className="flex justify-end gap-2 border-t border-line px-5 py-4">{footer}</div>}
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}

export const Dialog = (props: OverlayProps & { fullWindow?: boolean }) => <Overlay kind="dialog" {...props} />;
export const Sheet = (props: OverlayProps) => <Overlay kind="sheet" {...props} />;
export const Drawer = (props: OverlayProps & { fullWindow?: boolean }) => <Overlay kind="drawer" {...props} />;
