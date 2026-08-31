import { db } from "@/db";
import { ingredients, plateIngredients, plates, purchases } from "@/db/schema";

type Unit = "gram" | "ml" | "piece";

const userId = process.env.SEED_USER_ID;
if (!userId) {
  console.error("Falta SEED_USER_ID. Uso: SEED_USER_ID=<uuid> bun run scripts/seed.ts");
  process.exit(1);
}

const ingredientDefs: { key: string; name: string; unit: Unit }[] = [
  { key: "huevo", name: "Huevo", unit: "piece" },
  { key: "quesoPanela", name: "Queso panela", unit: "gram" },
  { key: "tortilla", name: "Tortilla de maíz", unit: "piece" },
  { key: "aguacate", name: "Aguacate", unit: "piece" },
  { key: "yogurtFage", name: "Yogurt griego Fage", unit: "gram" },
  { key: "proteina", name: "Proteína en polvo GNC (scoop)", unit: "piece" },
  { key: "avena", name: "Avena germinada", unit: "gram" },
  { key: "platano", name: "Plátano", unit: "piece" },
  { key: "berries", name: "Fresas y zarzamoras congeladas", unit: "gram" },
  { key: "miel", name: "Miel", unit: "gram" },
  { key: "manteqMani", name: "Mantequilla de maní", unit: "gram" },
  { key: "pollo", name: "Pechuga de pollo (cruda)", unit: "gram" },
  { key: "arroz", name: "Arroz (crudo)", unit: "gram" },
  { key: "ensalada", name: "Mix de lechugas / ensalada verde", unit: "gram" },
  { key: "aceiteOliva", name: "Aceite de oliva", unit: "ml" },
  { key: "carneMolida", name: "Carne molida (cruda)", unit: "gram" },
  { key: "quinoa", name: "Quinoa (cruda)", unit: "gram" },
  { key: "camote", name: "Camote", unit: "piece" },
  { key: "lecheAlpura", name: "Leche Alpura Pro", unit: "ml" },
  { key: "atun", name: "Atún en agua (lata)", unit: "piece" },
  { key: "frijoles", name: "Frijoles cocidos", unit: "gram" },
  { key: "pan", name: "Pan Oroweat (rebanada)", unit: "piece" },
  { key: "nueces", name: "Nueces o almendras", unit: "gram" },
];

type PlateDef = {
  code: string;
  name: string;
  mealCategory: "breakfast" | "lunch" | "snack" | "dinner";
  lines: { key: string; quantity: number }[];
};

const plateDefs: PlateDef[] = [
  {
    code: "D1",
    name: "Omelette rápido",
    mealCategory: "breakfast",
    lines: [
      { key: "huevo", quantity: 3 },
      { key: "quesoPanela", quantity: 30 },
      { key: "tortilla", quantity: 2 },
      { key: "aguacate", quantity: 0.25 },
    ],
  },
  {
    code: "D2",
    name: "Yogurt power bowl",
    mealCategory: "breakfast",
    lines: [
      { key: "yogurtFage", quantity: 245 },
      { key: "proteina", quantity: 1 },
      { key: "avena", quantity: 40 },
      { key: "platano", quantity: 1 },
      { key: "berries", quantity: 100 },
      { key: "miel", quantity: 21 },
      { key: "manteqMani", quantity: 16 },
    ],
  },
  {
    code: "C1",
    name: "Pollo clásico",
    mealCategory: "lunch",
    lines: [
      { key: "pollo", quantity: 200 },
      { key: "arroz", quantity: 90 },
      { key: "ensalada", quantity: 30 },
      { key: "aceiteOliva", quantity: 13 },
    ],
  },
  {
    code: "C2",
    name: "Res con quinoa",
    mealCategory: "lunch",
    lines: [
      { key: "carneMolida", quantity: 200 },
      { key: "quinoa", quantity: 90 },
      { key: "ensalada", quantity: 30 },
      { key: "aguacate", quantity: 0.25 },
    ],
  },
  {
    code: "C3",
    name: "Pollo con camote",
    mealCategory: "lunch",
    lines: [
      { key: "pollo", quantity: 200 },
      { key: "camote", quantity: 1 },
      { key: "ensalada", quantity: 30 },
      { key: "aceiteOliva", quantity: 13 },
    ],
  },
  {
    code: "S1",
    name: "Batido post-gym",
    mealCategory: "snack",
    lines: [
      { key: "proteina", quantity: 1 },
      { key: "platano", quantity: 1 },
      { key: "manteqMani", quantity: 16 },
      { key: "lecheAlpura", quantity: 240 },
    ],
  },
  {
    code: "S2",
    name: "Yogurt + frutos secos",
    mealCategory: "snack",
    lines: [
      { key: "yogurtFage", quantity: 245 },
      { key: "miel", quantity: 21 },
      { key: "nueces", quantity: 25 },
      { key: "berries", quantity: 80 },
    ],
  },
  {
    code: "S3",
    name: "Sándwich rápido",
    mealCategory: "snack",
    lines: [
      { key: "pan", quantity: 2 },
      { key: "atun", quantity: 1 },
      { key: "quesoPanela", quantity: 30 },
    ],
  },
  {
    code: "N1",
    name: "Pollo + arroz ligero",
    mealCategory: "dinner",
    lines: [
      { key: "pollo", quantity: 150 },
      { key: "arroz", quantity: 60 },
      { key: "ensalada", quantity: 30 },
      { key: "aceiteOliva", quantity: 13 },
    ],
  },
  {
    code: "N2",
    name: "Huevos noche",
    mealCategory: "dinner",
    lines: [
      { key: "huevo", quantity: 3 },
      { key: "quesoPanela", quantity: 30 },
      { key: "tortilla", quantity: 2 },
      { key: "frijoles", quantity: 130 },
      { key: "aguacate", quantity: 0.25 },
    ],
  },
  {
    code: "N3",
    name: "Bowl de quinoa",
    mealCategory: "dinner",
    lines: [
      { key: "pollo", quantity: 150 },
      { key: "quinoa", quantity: 60 },
      { key: "ensalada", quantity: 30 },
      { key: "aguacate", quantity: 0.25 },
    ],
  },
];

// Precios reales capturados por el usuario en groceries.md (2026-08-31).
// Los marcados "estimado" no vinieron de un ticket real.
const purchaseDefs: {
  key: string;
  quantity: number;
  totalCost: number;
  store?: string;
}[] = [
  { key: "pollo", quantity: 2859, totalCost: 335.83 },
  { key: "carneMolida", quantity: 800, totalCost: 190.7 },
  { key: "huevo", quantity: 18, totalCost: 43 },
  { key: "atun", quantity: 4, totalCost: 104 },
  { key: "quesoPanela", quantity: 1000, totalCost: 100 },
  { key: "arroz", quantity: 1000, totalCost: 37 },
  { key: "quinoa", quantity: 2000, totalCost: 239 },
  { key: "camote", quantity: 1000, totalCost: 54, store: "estimado (internet, no comprado)" },
  { key: "tortilla", quantity: 16, totalCost: 27 },
  { key: "frijoles", quantity: 750, totalCost: 25 },
  { key: "pan", quantity: 15, totalCost: 85 },
  { key: "yogurtFage", quantity: 907, totalCost: 199.48 },
  { key: "lecheAlpura", quantity: 12000, totalCost: 380 },
  { key: "aguacate", quantity: 7, totalCost: 100 },
  { key: "platano", quantity: 8, totalCost: 34 },
  // fresas congeladas (2720g/$234.26) + zarzamoras (510g/$116.62) combinadas
  { key: "berries", quantity: 3230, totalCost: 350.88 },
  { key: "ensalada", quantity: 454, totalCost: 85.82 },
  { key: "nueces", quantity: 50, totalCost: 0, store: "no comprado, estimado en $0" },
  { key: "proteina", quantity: 75, totalCost: 2000 },
  { key: "avena", quantity: 2270, totalCost: 193.34 },
  { key: "miel", quantity: 250, totalCost: 0, store: "ya la tenía" },
  { key: "manteqMani", quantity: 340, totalCost: 75, store: "cantidad estimada (frasco típico)" },
  { key: "aceiteOliva", quantity: 500, totalCost: 0, store: "ya la tenía" },
];

async function main() {
  const idByKey = new Map<string, string>();

  for (const def of ingredientDefs) {
    const [row] = await db
      .insert(ingredients)
      .values({ userId: userId!, name: def.name, unit: def.unit })
      .returning({ id: ingredients.id });
    idByKey.set(def.key, row.id);
    console.log(`+ ingrediente: ${def.name}`);
  }

  for (const plate of plateDefs) {
    const [row] = await db
      .insert(plates)
      .values({
        userId: userId!,
        name: plate.name,
        code: plate.code,
        mealCategory: plate.mealCategory,
      })
      .returning({ id: plates.id });

    for (const line of plate.lines) {
      const ingredientId = idByKey.get(line.key);
      if (!ingredientId) throw new Error(`Ingrediente desconocido: ${line.key}`);
      await db.insert(plateIngredients).values({
        plateId: row.id,
        ingredientId,
        quantity: String(line.quantity),
      });
    }
    console.log(`+ plato: ${plate.code} — ${plate.name}`);
  }

  const today = new Date().toISOString().slice(0, 10);
  for (const purchase of purchaseDefs) {
    const ingredientId = idByKey.get(purchase.key);
    if (!ingredientId) throw new Error(`Ingrediente desconocido: ${purchase.key}`);
    await db.insert(purchases).values({
      ingredientId,
      userId: userId!,
      purchasedAt: today,
      quantity: String(purchase.quantity),
      totalCost: String(purchase.totalCost),
      store: purchase.store ?? null,
    });
    console.log(`+ compra: ${purchase.key} — ${purchase.quantity} por $${purchase.totalCost}`);
  }

  console.log("Listo.");
}

main().then(() => process.exit(0));
