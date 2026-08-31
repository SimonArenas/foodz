const mxn = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});

export function formatMXN(value: number) {
  return mxn.format(value);
}

export const unitLabels: Record<string, string> = {
  gram: "g",
  ml: "ml",
  piece: "pieza",
};

export const mealCategoryLabels: Record<string, string> = {
  breakfast: "Desayuno",
  lunch: "Comida",
  snack: "Snack",
  dinner: "Cena",
};

export const mealCategoryOrder = ["breakfast", "lunch", "snack", "dinner"] as const;

export const dayOfWeekLabels = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
];
