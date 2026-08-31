import { db } from "@/db";
import { menuEntries, plates } from "@/db/schema";
import { eq } from "drizzle-orm";

const userId = process.env.SEED_USER_ID;
if (!userId) {
  console.error("Falta SEED_USER_ID. Uso: SEED_USER_ID=<uuid> bun run scripts/seed-menu.ts");
  process.exit(1);
}

// Semana de ejemplo tomada de diet_v1.md ("Ejemplo de semana armada").
// dayOfWeek: 0 = lunes ... 6 = domingo
const week: { day: number; breakfast: string; lunch: string; snack: string; dinner: string }[] = [
  { day: 0, breakfast: "D2", lunch: "C1", snack: "S1", dinner: "N1" }, // lunes
  { day: 1, breakfast: "D1", lunch: "C2", snack: "S2", dinner: "N2" }, // martes
  { day: 2, breakfast: "D2", lunch: "C1", snack: "S1", dinner: "N3" }, // miércoles
  { day: 3, breakfast: "D1", lunch: "C3", snack: "S3", dinner: "N1" }, // jueves
  { day: 4, breakfast: "D2", lunch: "C2", snack: "S1", dinner: "N2" }, // viernes
  { day: 5, breakfast: "D1", lunch: "C3", snack: "S2", dinner: "N3" }, // sábado
  { day: 6, breakfast: "D2", lunch: "C1", snack: "S1", dinner: "N1" }, // domingo
];

async function main() {
  const allPlates = await db.query.plates.findMany({ where: eq(plates.userId, userId!) });
  const idByCode = new Map(allPlates.filter((p) => p.code).map((p) => [p.code!, p.id]));

  for (const row of week) {
    for (const [mealCategory, code] of [
      ["breakfast", row.breakfast],
      ["lunch", row.lunch],
      ["snack", row.snack],
      ["dinner", row.dinner],
    ] as const) {
      const plateId = idByCode.get(code);
      if (!plateId) throw new Error(`Plato desconocido: ${code}`);
      await db
        .insert(menuEntries)
        .values({ userId: userId!, dayOfWeek: row.day, mealCategory, plateId })
        .onConflictDoUpdate({
          target: [menuEntries.userId, menuEntries.dayOfWeek, menuEntries.mealCategory],
          set: { plateId },
        });
    }
    console.log(`+ día ${row.day}: ${row.breakfast}/${row.lunch}/${row.snack}/${row.dinner}`);
  }

  console.log("Listo.");
}

main().then(() => process.exit(0));
