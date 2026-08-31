import { notFound } from "next/navigation";
import { requireUserId } from "@/lib/session";
import { getIngredientsWithLatestPrice, getPlateWithCost } from "@/lib/queries";
import { formatMXN, mealCategoryLabels, unitLabels } from "@/lib/format";
import { addPlateIngredient, deletePlate, removePlateIngredient } from "@/lib/actions";

export default async function PlateDetailPage({
  params,
}: {
  params: Promise<{ plateId: string }>;
}) {
  const { plateId } = await params;
  const userId = await requireUserId();
  const plate = await getPlateWithCost(userId, plateId);
  if (!plate) notFound();

  const allIngredients = await getIngredientsWithLatestPrice(userId);
  const usedIds = new Set(plate.lines.map((l) => l.ingredientId));
  const available = allIngredients.filter((i) => !usedIds.has(i.id));

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wide opacity-60">
            {mealCategoryLabels[plate.mealCategory]}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">
            {plate.code ? `${plate.code} — ${plate.name}` : plate.name}
          </h1>
          {plate.notes && <p className="mt-1 text-sm opacity-70">{plate.notes}</p>}
        </div>
        <form action={deletePlate}>
          <input type="hidden" name="id" value={plate.id} />
          <button type="submit" className="text-sm text-red-600 hover:underline">
            Eliminar plato
          </button>
        </form>
      </div>

      <div className="rounded-xl border border-black/10 p-4 dark:border-white/10">
        <p className="text-sm opacity-70">Costo total del plato</p>
        <p className="text-3xl font-semibold">
          {plate.totalCost !== null ? formatMXN(plate.totalCost) : "—"}
        </p>
        {plate.hasMissingPrice && (
          <p className="mt-1 text-xs text-amber-600">
            Falta el precio de al menos un ingrediente — registra una compra para verlo
            reflejado aquí.
          </p>
        )}
      </div>

      <div>
        <h2 className="mb-3 text-lg font-medium">Ingredientes</h2>
        <ul className="flex flex-col divide-y divide-black/10 rounded-xl border border-black/10 dark:divide-white/10 dark:border-white/10">
          {plate.lines.length === 0 && (
            <li className="p-6 text-sm opacity-70">Agrega ingredientes abajo.</li>
          )}
          {plate.lines.map((line) => (
            <li key={line.id} className="flex items-center justify-between gap-4 p-4">
              <div>
                <p className="font-medium">{line.ingredientName}</p>
                <p className="text-xs opacity-60">
                  {line.quantity} {unitLabels[line.unit]}
                  {line.unitPrice !== null
                    ? ` · ${formatMXN(line.unitPrice)}/${unitLabels[line.unit]}`
                    : " · sin precio"}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-medium">
                  {line.lineCost !== null ? formatMXN(line.lineCost) : "—"}
                </span>
                <form action={removePlateIngredient}>
                  <input type="hidden" name="id" value={line.id} />
                  <input type="hidden" name="plateId" value={plate.id} />
                  <button type="submit" className="text-xs text-red-600 hover:underline">
                    Quitar
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {available.length > 0 && (
        <form
          action={addPlateIngredient}
          className="flex flex-wrap items-end gap-3 rounded-xl border border-black/10 p-4 dark:border-white/10"
        >
          <input type="hidden" name="plateId" value={plate.id} />
          <div className="flex flex-col gap-1">
            <label className="text-xs opacity-70" htmlFor="ingredientId">
              Ingrediente
            </label>
            <select
              id="ingredientId"
              name="ingredientId"
              className="min-w-48 rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm dark:border-white/15"
            >
              {available.map((ingredient) => (
                <option key={ingredient.id} value={ingredient.id}>
                  {ingredient.name} ({unitLabels[ingredient.unit]})
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs opacity-70" htmlFor="quantity">
              Cantidad
            </label>
            <input
              id="quantity"
              name="quantity"
              type="number"
              step="0.01"
              min="0.01"
              required
              placeholder="200"
              className="w-28 rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm dark:border-white/15"
            />
          </div>
          <button
            type="submit"
            className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background"
          >
            Agregar
          </button>
        </form>
      )}
    </div>
  );
}
