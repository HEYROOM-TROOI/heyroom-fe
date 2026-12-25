"use client";

import { useTranslations } from "next-intl";
import { useRateTenant, useTenantRating } from "@/lib/api/listing-reviews";
import { toast } from "@/lib/utils/toast";
import { StarPicker } from "./Stars";

/** One tap for the landlord; hidden for people who never rented from them or have no account. */
export function TenantRating({ residentId }: { residentId: string }) {
  const t = useTranslations("reviews.tenant");
  const current = useTenantRating(residentId, true).data?.data;
  const rate = useRateTenant(residentId);
  if (!current?.can_rate) return null;
  return (
    <div className="mt-6 border-t border-gray-100 pt-4">
      <p className="text-xs text-gray-500">{t("title")}</p>
      <StarPicker
        value={rate.isPending ? rate.variables : current.rating}
        label={t("label")}
        disabled={rate.isPending}
        onChange={(rating) =>
          rate.mutate(rating, {
            onSuccess: () => toast.success(t("saved")),
            onError: (error) => toast.apiError(error),
          })
        }
      />
      <p className="text-xs text-gray-500">{t("hint")}</p>
    </div>
  );
}
