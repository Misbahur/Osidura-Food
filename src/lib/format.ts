export const formatIDR = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

export const formatNumber = (value: number) => new Intl.NumberFormat("id-ID").format(value);

export const dayNames: Record<number, { id: string; en: string }> = {
  0: { id: "Minggu", en: "Sunday" },
  1: { id: "Senin", en: "Monday" },
  2: { id: "Selasa", en: "Tuesday" },
  3: { id: "Rabu", en: "Wednesday" },
  4: { id: "Kamis", en: "Thursday" },
  5: { id: "Jumat", en: "Friday" },
  6: { id: "Sabtu", en: "Saturday" },
};
