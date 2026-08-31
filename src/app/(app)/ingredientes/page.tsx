import Link from "next/link";
import { requireUserId } from "@/lib/session";
import { getIngredientsWithLatestPrice } from "@/lib/queries";
import { formatMXN, unitLabels } from "@/lib/format";
import { createIngredient } from "@/lib/actions";

export default async function IngredientesPage() {
  const userId = await requireUserId();
  const ingredients = await getIngredientsWithLatestPrice(userId);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Ingredientes</h1>
        <p className="mt-1 text-sm opacity-70">
          El precio mostrado es el de tu compra más reciente de cada ingrediente.
        </p>
      </div>

      <form
        action={createIngredient}
        className="flex flex-wrap items-end gap-3 rounded-xl border border-black/10 p-4 dark:border-white/10"
      >
        <div className="flex flex-col gap-1">
          <label className="text-xs opacity-70" htmlFor="name">
            Nombre
          </label>
          <input
            id="name"
            name="name"
            required
            placeholder="Pechuga de pollo"
            className="rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm dark:border-white/15"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs opacity-70" htmlFor="unit">
            Unidad
          </label>
          <select
            id="unit"
            name="unit"
            className="rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm dark:border-white/15"
          >
            <option value="gram">Gramos (g)</option>
            <option value="ml">Mililitros (ml)</option>
            <option value="piece">Pieza</option>
          </select>
        </div>
        <button
          type="submit"
          className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background"
        >
          Agregar ingrediente
        </button>
      </form>

      <ul className="flex flex-col divide-y divide-black/10 rounded-xl border border-black/10 dark:divide-white/10 dark:border-white/10">
        {ingredients.length === 0 && (
          <li className="p-6 text-sm opacity-70">
            Todavía no tienes ingredientes. Agrega el primero arriba.
          </li>
        )}
        {ingredients.map((ingredient) => (
          <li key={ingredient.id} className="flex items-center justify-between gap-4 p-4">
            <div>
              <Link
                href={`/ingredientes/${ingredient.id}`}
                className="font-medium hover:underline"
              >
                {ingredient.name}
              </Link>
              <p className="text-xs opacity-60">
                por {unitLabels[ingredient.unit]}
                {ingredient.purchaseCount > 0
                  ? ` · ${ingredient.purchaseCount} compra(s) registrada(s)`
                  : " · sin compras registradas"}
              </p>
            </div>
            <div className="text-right">
              {ingredient.latestUnitPrice !== null ? (
                <p className="font-medium">
                  {formatMXN(ingredient.latestUnitPrice)}{" "}
                  <span className="text-xs opacity-60">/ {unitLabels[ingredient.unit]}</span>
                </p>
              ) : (
                <p className="text-xs opacity-60">Sin precio</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
