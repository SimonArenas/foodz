"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { ingredients, menuEntries, plateIngredients, plates, purchases } from "@/db/schema";
import { requireUserId } from "@/lib/session";

const UNITS = new Set(["gram", "ml", "piece"]);
const MEAL_CATEGORIES = new Set(["breakfast", "lunch", "snack", "dinner"]);

export async function createIngredient(formData: FormData) {
  const userId = await requireUserId();
  const name = String(formData.get("name") ?? "").trim();
  const unit = String(formData.get("unit") ?? "");

  if (!name) throw new Error("El nombre es obligatorio");
  if (!UNITS.has(unit)) throw new Error("Unidad inválida");

  await db.insert(ingredients).values({ userId, name, unit: unit as "gram" | "ml" | "piece" });
  revalidatePath("/ingredientes");
}

export async function deleteIngredient(formData: FormData) {
  const userId = await requireUserId();
  const id = String(formData.get("id") ?? "");
  await db
    .delete(ingredients)
    .where(and(eq(ingredients.id, id), eq(ingredients.userId, userId)));
  revalidatePath("/ingredientes");
}

export async function logPurchase(formData: FormData) {
  const userId = await requireUserId();
  const ingredientId = String(formData.get("ingredientId") ?? "");
  const purchasedAt = String(formData.get("purchasedAt") ?? "");
  const quantity = String(formData.get("quantity") ?? "");
  const totalCost = String(formData.get("totalCost") ?? "");
  const store = String(formData.get("store") ?? "").trim() || null;

  if (!ingredientId || !purchasedAt) throw new Error("Faltan datos de la compra");
  if (Number(quantity) <= 0 || Number(totalCost) < 0) {
    throw new Error("Cantidad o costo inválido");
  }

  const owned = await db.query.ingredients.findFirst({
    where: and(eq(ingredients.id, ingredientId), eq(ingredients.userId, userId)),
  });
  if (!owned) throw new Error("Ingrediente no encontrado");

  await db.insert(purchases).values({
    ingredientId,
    userId,
    purchasedAt,
    quantity,
    totalCost,
    store,
  });

  revalidatePath("/ingredientes");
  revalidatePath("/platos");
  revalidatePath(`/ingredientes/${ingredientId}`);
}

export async function deletePurchase(formData: FormData) {
  const userId = await requireUserId();
  const id = String(formData.get("id") ?? "");
  await db.delete(purchases).where(and(eq(purchases.id, id), eq(purchases.userId, userId)));
  revalidatePath("/ingredientes");
  revalidatePath("/platos");
}

export async function createPlate(formData: FormData) {
  const userId = await requireUserId();
  const name = String(formData.get("name") ?? "").trim();
  const code = String(formData.get("code") ?? "").trim() || null;
  const mealCategory = String(formData.get("mealCategory") ?? "");
  const notes = String(formData.get("notes") ?? "").trim() || null;

  if (!name) throw new Error("El nombre es obligatorio");
  if (!MEAL_CATEGORIES.has(mealCategory)) throw new Error("Categoría inválida");

  const [plate] = await db
    .insert(plates)
    .values({
      userId,
      name,
      code,
      mealCategory: mealCategory as "breakfast" | "lunch" | "snack" | "dinner",
      notes,
    })
    .returning({ id: plates.id });

  revalidatePath("/platos");
  redirect(`/platos/${plate.id}`);
}

export async function deletePlate(formData: FormData) {
  const userId = await requireUserId();
  const id = String(formData.get("id") ?? "");
  await db.delete(plates).where(and(eq(plates.id, id), eq(plates.userId, userId)));
  revalidatePath("/platos");
  redirect("/platos");
}

export async function addPlateIngredient(formData: FormData) {
  const userId = await requireUserId();
  const plateId = String(formData.get("plateId") ?? "");
  const ingredientId = String(formData.get("ingredientId") ?? "");
  const quantity = String(formData.get("quantity") ?? "");

  if (Number(quantity) <= 0) throw new Error("Cantidad inválida");

  const ownedPlate = await db.query.plates.findFirst({
    where: and(eq(plates.id, plateId), eq(plates.userId, userId)),
  });
  if (!ownedPlate) throw new Error("Plato no encontrado");

  await db.insert(plateIngredients).values({ plateId, ingredientId, quantity });
  revalidatePath(`/platos/${plateId}`);
  revalidatePath("/platos");
}

export async function removePlateIngredient(formData: FormData) {
  await requireUserId();
  const id = String(formData.get("id") ?? "");
  const plateId = String(formData.get("plateId") ?? "");
  await db.delete(plateIngredients).where(eq(plateIngredients.id, id));
  revalidatePath(`/platos/${plateId}`);
  revalidatePath("/platos");
}

export async function setMenuSlot(formData: FormData) {
  const userId = await requireUserId();
  const dayOfWeek = Number(formData.get("dayOfWeek"));
  const mealCategory = String(formData.get("mealCategory") ?? "");
  const plateId = String(formData.get("plateId") ?? "");

  if (!MEAL_CATEGORIES.has(mealCategory)) throw new Error("Categoría inválida");

  if (!plateId) {
    await db
      .delete(menuEntries)
      .where(
        and(
          eq(menuEntries.userId, userId),
          eq(menuEntries.dayOfWeek, dayOfWeek),
          eq(menuEntries.mealCategory, mealCategory as "breakfast" | "lunch" | "snack" | "dinner"),
        ),
      );
    revalidatePath("/menu");
    return;
  }

  const ownedPlate = await db.query.plates.findFirst({
    where: and(eq(plates.id, plateId), eq(plates.userId, userId)),
  });
  if (!ownedPlate) throw new Error("Plato no encontrado");

  await db
    .insert(menuEntries)
    .values({
      userId,
      dayOfWeek,
      mealCategory: mealCategory as "breakfast" | "lunch" | "snack" | "dinner",
      plateId,
    })
    .onConflictDoUpdate({
      target: [menuEntries.userId, menuEntries.dayOfWeek, menuEntries.mealCategory],
      set: { plateId },
    });

  revalidatePath("/menu");
}
