import { notFound } from "next/navigation";
import { requireUserId } from "@/lib/session";
import { getIngredientDetail } from "@/lib/queries";
import { formatMXN, unitLabels } from "@/lib/format";
import { deleteIngredient, deletePurchase, logPurchase } from "@/lib/actions";

export default async function IngredientDetailPage({
  params,
}: {
  params: Promise<{ ingredientId: string }>;
}) {
  const { ingredientId } = await params;
  const userId = await requireUserId();
  const detail = await getIngredientDetail(userId, ingredientId);
  if (!detail) notFound();

  const { ingredient, history } = detail;
  const unitLabel = unitLabels[ingredient.unit];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{ingredient.name}</h1>
          <p className="mt-1 text-sm opacity-70">Se compra por {unitLabel}</p>
        </div>
        <form action={deleteIngredient}>
          <input type="hidden" name="id" value={ingredient.id} />
          <button type="submit" className="text-sm text-red-600 hover:underline">
            Eliminar ingrediente
          </button>
        </form>
      </div>

      <form
        action={logPurchase}
        className="flex flex-wrap items-end gap-3 rounded-xl border border-black/10 p-4 dark:border-white/10"
      >
        <input type="hidden" name="ingredientId" value={ingredient.id} />
        <div className="flex flex-col gap-1">
          <label className="text-xs opacity-70" htmlFor="purchasedAt">
            Fecha
          </label>
          <input
            id="purchasedAt"
            name="purchasedAt"
            type="date"
            required
            defaultValue={new Date().toISOString().slice(0, 10)}
            className="rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm dark:border-white/15"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs opacity-70" htmlFor="quantity">
            Cantidad comprada ({unitLabel})
          </label>
          <input
            id="quantity"
            name="quantity"
            type="number"
            step="0.01"
            min="0.01"
            required
            placeholder="1000"
            className="w-32 rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm dark:border-white/15"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs opacity-70" htmlFor="totalCost">
            Costo total (MXN)
          </label>
          <input
            id="totalCost"
            name="totalCost"
            type="number"
            step="0.01"
            min="0"
            required
            placeholder="85.00"
            className="w-32 rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm dark:border-white/15"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs opacity-70" htmlFor="store">
            Tienda (opcional)
          </label>
          <input
            id="store"
            name="store"
            placeholder="Walmart"
            className="w-40 rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm dark:border-white/15"
          />
        </div>
        <button
          type="submit"
          className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background"
        >
          Registrar compra
        </button>
      </form>

      <div>
        <h2 className="mb-3 text-lg font-medium">Historial de compras</h2>
        <ul className="flex flex-col divide-y divide-black/10 rounded-xl border border-black/10 dark:divide-white/10 dark:border-white/10">
          {history.length === 0 && (
            <li className="p-6 text-sm opacity-70">Sin compras registradas todavía.</li>
          )}
          {history.map((purchase) => {
            const unitPrice = Number(purchase.totalCost) / Number(purchase.quantity);
            return (
              <li key={purchase.id} className="flex items-center justify-between gap-4 p-4">
                <div>
                  <p className="font-medium">
                    {purchase.quantity} {unitLabel} · {formatMXN(Number(purchase.totalCost))}
                  </p>
                  <p className="text-xs opacity-60">
                    {new Date(purchase.purchasedAt + "T00:00:00").toLocaleDateString("es-MX", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                    {purchase.store ? ` · ${purchase.store}` : ""} ·{" "}
                    {formatMXN(unitPrice)}/{unitLabel}
                  </p>
                </div>
                <form action={deletePurchase}>
                  <input type="hidden" name="id" value={purchase.id} />
                  <button type="submit" className="text-xs text-red-600 hover:underline">
                    Eliminar
                  </button>
                </form>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
