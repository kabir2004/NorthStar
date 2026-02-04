"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

interface PopoverContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  triggerRef: React.RefObject<HTMLDivElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
}

const PopoverContext = React.createContext<PopoverContextValue | null>(null);

const Popover = ({
  open,
  onOpenChange,
  children,
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}) => {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const triggerRef = React.useRef<HTMLDivElement | null>(null);
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : internalOpen;
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange]
  );

  React.useEffect(() => {
    if (!isOpen) return;
    const handle = (e: MouseEvent) => {
      const target = e.target as Node;
      const inTrigger = triggerRef.current?.contains(target);
      const inContent = contentRef.current?.contains(target);
      if (!inTrigger && !inContent) setOpen(false);
    };
    document.addEventListener("mousedown", handle, true);
    return () => document.removeEventListener("mousedown", handle, true);
  }, [isOpen, setOpen]);

  const value: PopoverContextValue = { open: isOpen, setOpen, triggerRef, contentRef };
  return (
    <PopoverContext.Provider value={value}>
      <div className="relative inline-block">{children}</div>
    </PopoverContext.Provider>
  );
};

const PopoverTrigger = React.forwardRef<
  HTMLDivElement,
  { asChild?: boolean; children: React.ReactNode; className?: string }
>(function PopoverTrigger({ asChild, children, className }, ref) {
  const ctx = React.useContext(PopoverContext);
  if (!ctx) throw new Error("PopoverTrigger must be used within Popover");
  const { setOpen, open, triggerRef } = ctx;

  const mergedRef = (node: HTMLDivElement | null) => {
    (triggerRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
  };

  const toggle = () => setOpen(!open);

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<{ ref?: unknown; onClick?: () => void }>, {
      ref: mergedRef,
      onClick: (e: React.MouseEvent) => {
        toggle();
        (children as React.ReactElement<{ onClick?: (e: React.MouseEvent) => void }>).props?.onClick?.(e);
      },
    });
  }

  return (
    <div ref={mergedRef} className={cn(className)} onClick={toggle} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && toggle()}>
      {children}
    </div>
  );
});

const PopoverContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { align?: "start" | "center" | "end"; sideOffset?: number }
>(function PopoverContent({ className, align = "start", sideOffset = 8, style, ...props }, ref) {
  const ctx = React.useContext(PopoverContext);
  if (!ctx) throw new Error("PopoverContent must be used within Popover");
  const { open, triggerRef, contentRef } = ctx;

  const mergedRef = (node: HTMLDivElement | null) => {
    (contentRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
  };

  if (!open) return null;

  const rect = triggerRef.current?.getBoundingClientRect();
  const content = (
    <div
      ref={mergedRef}
      data-popover-content
      className={cn(
        "z-50 w-auto rounded-xl border border-border bg-popover p-0 text-popover-foreground shadow-lg outline-none",
        "animate-in fade-in-0 zoom-in-95",
        className
      )}
      style={{
        ...style,
        position: "fixed",
        top: (rect?.bottom ?? 0) + sideOffset,
        left: align === "end" ? undefined : (rect?.left ?? 0),
        right: align === "end" ? window.innerWidth - (rect?.right ?? 0) : undefined,
      }}
      {...props}
    />
  );

  if (typeof document !== "undefined") {
    return createPortal(content, document.body);
  }
  return content;
});

const PopoverAnchor = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function PopoverAnchor({ className, ...props }, ref) {
    return <div ref={ref} className={cn(className)} {...props} />;
  }
);

export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor };
