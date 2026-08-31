import {
  pgTable,
  pgSchema,
  uuid,
  text,
  numeric,
  timestamp,
  date,
  pgEnum,
  integer,
  unique,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// Neon Auth (Managed Better Auth) owns this schema/table already; we only
// reference it as a foreign key target, we never write to it.
const neonAuthSchema = pgSchema("neon_auth");
export const authUsers = neonAuthSchema.table("user", {
  id: uuid("id").primaryKey(),
});

export const ingredientUnit = pgEnum("ingredient_unit", ["gram", "ml", "piece"]);
export const mealCategory = pgEnum("meal_category", [
  "breakfast",
  "lunch",
  "snack",
  "dinner",
]);

export const ingredients = pgTable("ingredients", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => authUsers.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  unit: ingredientUnit("unit").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const purchases = pgTable("purchases", {
  id: uuid("id").primaryKey().defaultRandom(),
  ingredientId: uuid("ingredient_id")
    .notNull()
    .references(() => ingredients.id, { onDelete: "cascade" }),
  userId: uuid("user_id")
    .notNull()
    .references(() => authUsers.id, { onDelete: "cascade" }),
  purchasedAt: date("purchased_at").notNull(),
  quantity: numeric("quantity", { precision: 10, scale: 2 }).notNull(),
  totalCost: numeric("total_cost", { precision: 10, scale: 2 }).notNull(),
  store: text("store"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const plates = pgTable("plates", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => authUsers.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  code: text("code"),
  mealCategory: mealCategory("meal_category").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const plateIngredients = pgTable("plate_ingredients", {
  id: uuid("id").primaryKey().defaultRandom(),
  plateId: uuid("plate_id")
    .notNull()
    .references(() => plates.id, { onDelete: "cascade" }),
  ingredientId: uuid("ingredient_id")
    .notNull()
    .references(() => ingredients.id, { onDelete: "cascade" }),
  quantity: numeric("quantity", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// dayOfWeek: 0 = lunes ... 6 = domingo
export const menuEntries = pgTable(
  "menu_entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    dayOfWeek: integer("day_of_week").notNull(),
    mealCategory: mealCategory("meal_category").notNull(),
    plateId: uuid("plate_id")
      .notNull()
      .references(() => plates.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [unique().on(t.userId, t.dayOfWeek, t.mealCategory)],
);

export const menuEntriesRelations = relations(menuEntries, ({ one }) => ({
  plate: one(plates, {
    fields: [menuEntries.plateId],
    references: [plates.id],
  }),
}));

export const ingredientsRelations = relations(ingredients, ({ many }) => ({
  purchases: many(purchases),
  plateIngredients: many(plateIngredients),
}));

export const purchasesRelations = relations(purchases, ({ one }) => ({
  ingredient: one(ingredients, {
    fields: [purchases.ingredientId],
    references: [ingredients.id],
  }),
}));

export const platesRelations = relations(plates, ({ many }) => ({
  lines: many(plateIngredients),
}));

export const plateIngredientsRelations = relations(plateIngredients, ({ one }) => ({
  plate: one(plates, {
    fields: [plateIngredients.plateId],
    references: [plates.id],
  }),
  ingredient: one(ingredients, {
    fields: [plateIngredients.ingredientId],
    references: [ingredients.id],
  }),
}));
