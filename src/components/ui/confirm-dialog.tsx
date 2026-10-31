"use client";

import { AlertTriangle, Trash2, Pencil, Info } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  Dialog,
  DialogContent,
  DialogClose,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "./dialog";
import { Button } from "./button";
import type { ConfirmVariant, ConfirmDialogProps } from "./types";

const variantConfig: Record<
  ConfirmVariant,
  {
    icon: React.ElementType;
    iconClass: string;
    bgClass: string;
    confirmVariant: "primary" | "danger" | "outline" | "ghost";
    defaultTitleKey: string;
    defaultDescriptionKey: string;
    defaultConfirmLabelKey: string;
  }
> = {
  delete: {
    icon: Trash2,
    iconClass: "text-red-600",
    bgClass: "bg-red-50",
    confirmVariant: "danger",
    defaultTitleKey: "components.confirmDialog.deleteTitle",
    defaultDescriptionKey: "components.confirmDialog.deleteDescription",
    defaultConfirmLabelKey: "components.confirmDialog.deleteConfirm",
  },
  edit: {
    icon: Pencil,
    iconClass: "text-blue-600",
    bgClass: "bg-blue-50",
    confirmVariant: "primary",
    defaultTitleKey: "components.confirmDialog.editTitle",
    defaultDescriptionKey: "components.confirmDialog.editDescription",
    defaultConfirmLabelKey: "components.confirmDialog.editConfirm",
  },
  warning: {
    icon: AlertTriangle,
    iconClass: "text-yellow-600",
    bgClass: "bg-yellow-50",
    confirmVariant: "primary",
    defaultTitleKey: "components.confirmDialog.warningTitle",
    defaultDescriptionKey: "components.confirmDialog.warningDescription",
    defaultConfirmLabelKey: "components.confirmDialog.warningConfirm",
  },
  info: {
    icon: Info,
    iconClass: "text-gray-600",
    bgClass: "bg-gray-50",
    confirmVariant: "primary",
    defaultTitleKey: "components.confirmDialog.infoTitle",
    defaultDescriptionKey: "components.confirmDialog.infoDescription",
    defaultConfirmLabelKey: "components.confirmDialog.infoConfirm",
  },
};

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  variant = "info",
  isLoading = false,
  onConfirm,
}: ConfirmDialogProps) {
  const t = useTranslations("common");
  const config = variantConfig[variant];
  const Icon = config.icon;

  const resolvedTitle = title ?? t(config.defaultTitleKey);
  const resolvedDescription = description ?? t(config.defaultDescriptionKey);
  const resolvedCancelLabel = cancelLabel ?? t("components.confirmDialog.cancel");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        {/* Accessibility cho Radix Dialog */}
        <DialogHeader className="sr-only">
          <DialogTitle>{resolvedTitle}</DialogTitle>
          <DialogDescription>{resolvedDescription}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-4 py-2 text-center">
          {/* Icon */}
          <div
            className={`flex h-14 w-14 items-center justify-center rounded-full ${config.bgClass}`}
          >
            <Icon className={`h-7 w-7 ${config.iconClass}`} />
          </div>

          {/* Nội dung hiển thị */}
          <div className="flex flex-col gap-1">
            <p className="text-base font-semibold text-gray-900">{resolvedTitle}</p>
            <p className="text-sm text-gray-500">{resolvedDescription}</p>
          </div>

          {/* Actions */}
          <div className="flex w-full gap-3 pt-2">
            <DialogClose asChild>
              <Button variant="outline" className="flex-1" disabled={isLoading}>
                {resolvedCancelLabel}
              </Button>
            </DialogClose>

            <Button
              variant={config.confirmVariant}
              className="flex-1"
              loading={isLoading}
              onClick={onConfirm}
            >
              {confirmLabel ?? t(config.defaultConfirmLabelKey)}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
