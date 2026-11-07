interface NamedAddressOption {
  name: string;
}

function normalizeAddressLabel(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase("vi-VN")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/^(thanh pho|tp\.?|tinh|quan|huyen|thi xa|phuong|xa)\s+/i, "")
    .replace(/\s+/g, " ");
}

export function matchAddressOption<T extends NamedAddressOption>(
  options: T[],
  label?: string | null,
): T | undefined {
  if (!label?.trim()) return undefined;
  const normalized = normalizeAddressLabel(label);
  return options.find((option) => normalizeAddressLabel(option.name) === normalized);
}
