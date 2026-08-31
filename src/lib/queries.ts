import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { ingredients, menuEntries, plateIngredients, plates, purchases } from "@/db/schema";
import { mealCategoryOrder } from "@/lib/format";

export type IngredientWithPrice = {
  id: string;
  name: string;
  unit: string;
  latestUnitPrice: number | null;
  latestPurchaseAt: string | null;
  purchaseCount: number;
};

export async function getIngredientsWithLatestPrice(
  userId: string,
): Promise<IngredientWithPrice[]> {
  const rows = await db.query.ingredients.findMany({
    where: eq(ingredients.userId, userId),
    orderBy: (t, { asc }) => asc(t.name),
    with: {
      purchases: {
        orderBy: [desc(purchases.purchasedAt), desc(purchases.createdAt)],
      },
    },
  });

  return rows.map((ingredient) => {
    const latest = ingredient.purchases[0];
    const latestUnitPrice = latest
      ? Number(latest.totalCost) / Number(latest.quantity)
      : null;
    return {
      id: ingredient.id,
      name: ingredient.name,
      unit: ingredient.unit,
      latestUnitPrice,
      latestPurchaseAt: latest?.purchasedAt ?? null,
      purchaseCount: ingredient.purchases.length,
    };
  });
}

export type PlateLine = {
  id: string;
  ingredientId: string;
  ingredientName: string;
  unit: string;
  quantity: number;
  unitPrice: number | null;
  lineCost: number | null;
};

export type PlateWithCost = {
  id: string;
  name: string;
  code: string | null;
  mealCategory: string;
  notes: string | null;
  lines: PlateLine[];
  totalCost: number | null;
  hasMissingPrice: boolean;
};

export async function getPlatesWithCost(userId: string): Promise<PlateWithCost[]> {
  const priced = await getIngredientsWithLatestPrice(userId);
  const priceById = new Map(priced.map((i) => [i.id, i]));

  const rows = await db.query.plates.findMany({
    where: eq(plates.userId, userId),
    orderBy: (t, { asc }) => asc(t.name),
    with: {
      lines: {
        with: { ingredient: true },
      },
    },
  });

  return rows.map((plate) => {
    let totalCost = 0;
    let hasMissingPrice = false;

    const lines: PlateLine[] = plate.lines.map((line) => {
      const priceInfo = priceById.get(line.ingredientId);
      const unitPrice = priceInfo?.latestUnitPrice ?? null;
      const quantity = Number(line.quantity);
      const lineCost = unitPrice !== null ? unitPrice * quantity : null;
      if (lineCost === null) hasMissingPrice = true;
      else totalCost += lineCost;

      return {
        id: line.id,
        ingredientId: line.ingredientId,
        ingredientName: line.ingredient.name,
        unit: line.ingredient.unit,
        quantity,
        unitPrice,
        lineCost,
      };
    });

    return {
      id: plate.id,
      name: plate.name,
      code: plate.code,
      mealCategory: plate.mealCategory,
      notes: plate.notes,
      lines,
      totalCost: lines.length > 0 ? totalCost : null,
      hasMissingPrice,
    };
  });
}

export async function getPlateWithCost(userId: string, plateId: string) {
  const all = await getPlatesWithCost(userId);
  return all.find((p) => p.id === plateId) ?? null;
}

export async function getIngredientDetail(userId: string, ingredientId: string) {
  const ingredient = await db.query.ingredients.findFirst({
    where: and(eq(ingredients.id, ingredientId), eq(ingredients.userId, userId)),
  });
  if (!ingredient) return null;

  const history = await db.query.purchases.findMany({
    where: eq(purchases.ingredientId, ingredientId),
    orderBy: [desc(purchases.purchasedAt), desc(purchases.createdAt)],
  });

  return { ingredient, history };
}

export type MenuSlot = {
  mealCategory: string;
  entryId: string | null;
  plate: PlateWithCost | null;
};

export type MenuDay = {
  dayOfWeek: number;
  slots: MenuSlot[];
  dayTotal: number | null;
  dayHasMissingPrice: boolean;
};

export async function getWeekMenu(userId: string): Promise<{
  days: MenuDay[];
  weekTotal: number | null;
  weekHasMissingPrice: boolean;
}> {
  const [platesWithCost, entries] = await Promise.all([
    getPlatesWithCost(userId),
    db.query.menuEntries.findMany({ where: eq(menuEntries.userId, userId) }),
  ]);
  const plateById = new Map(platesWithCost.map((p) => [p.id, p]));

  const days: MenuDay[] = [];
  let weekTotal = 0;
  let weekHasMissingPrice = false;
  let weekHasAnyPlate = false;

  for (let dayOfWeek = 0; dayOfWeek < 7; dayOfWeek++) {
    const slots: MenuSlot[] = mealCategoryOrder.map((mealCategory) => {
      const entry = entries.find(
        (e) => e.dayOfWeek === dayOfWeek && e.mealCategory === mealCategory,
      );
      const plate = entry ? (plateById.get(entry.plateId) ?? null) : null;
      return { mealCategory, entryId: entry?.id ?? null, plate };
    });

    let dayTotal = 0;
    let dayHasMissingPrice = false;
    let dayHasAnyPlate = false;
    for (const slot of slots) {
      if (!slot.plate) continue;
      dayHasAnyPlate = true;
      if (slot.plate.totalCost === null) dayHasMissingPrice = true;
      else dayTotal += slot.plate.totalCost;
    }

    if (dayHasAnyPlate) {
      weekHasAnyPlate = true;
      weekTotal += dayTotal;
      if (dayHasMissingPrice) weekHasMissingPrice = true;
    }

    days.push({
      dayOfWeek,
      slots,
      dayTotal: dayHasAnyPlate ? dayTotal : null,
      dayHasMissingPrice,
    });
  }

  return {
    days,
    weekTotal: weekHasAnyPlate ? weekTotal : null,
    weekHasMissingPrice,
  };
}

export async function getPlateIngredientIds(plateId: string) {
  const rows = await db.query.plateIngredients.findMany({
    where: eq(plateIngredients.plateId, plateId),
  });
  return new Set(rows.map((r) => r.ingredientId));
}
