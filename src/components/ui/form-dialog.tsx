"use client";

import { Dialog, DialogContent, DialogFooter } from "./dialog";

/** Dialog with one form: title in the header bar, buttons in the footer, scrolls inside on small phones. */
export function FormDialog({
  title,
  description,
  footer,
  onClose,
  children,
}: {
  title: string;
  description?: string;
  footer?: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        title={title}
        description={description}
        className="max-h-[92dvh] overflow-y-auto"
      >
        <div className="space-y-4">{children}</div>
        {footer && <DialogFooter className="-mx-5 mt-5 -mb-5">{footer}</DialogFooter>}
      </DialogContent>
    </Dialog>
  );
}
