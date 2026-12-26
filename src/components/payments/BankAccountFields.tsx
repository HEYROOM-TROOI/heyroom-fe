"use client";

import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { VN_BANKS } from "@/lib/banks";

export interface BankAccountValue {
  bin: string;
  number: string;
  name: string;
}

/** Banks print the holder in capitals without accents. */
export const accountHolder = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "D")
    .toUpperCase();

export const isBankAccount = ({ bin, number, name }: BankAccountValue) =>
  /^\d{6}$/.test(bin) && number.length >= 6 && name.trim().length >= 2;

/** Where to send money back to: bank, number, holder (deposit refunds and HeyRoom refunds). */
export function BankAccountFields({
  value,
  onChange,
}: {
  value: BankAccountValue;
  onChange: (value: BankAccountValue) => void;
}) {
  const t = useTranslations("contracts.checkout.refund");
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <SearchableSelect
        label={t("bank")}
        options={Object.entries(VN_BANKS)
          .map(([bin, label]) => ({ value: bin, label }))
          .sort((a, b) => a.label.localeCompare(b.label))}
        value={value.bin}
        onValueChange={(bin) => onChange({ ...value, bin })}
        placeholder={t("bankPlaceholder")}
      />
      <Input
        label={t("accountNumber")}
        value={value.number}
        inputMode="numeric"
        onChange={(event) =>
          onChange({ ...value, number: event.target.value.replace(/[^A-Za-z0-9]/g, "") })
        }
      />
      <Input
        label={t("accountName")}
        value={value.name}
        onChange={(event) => onChange({ ...value, name: accountHolder(event.target.value) })}
      />
    </div>
  );
}
