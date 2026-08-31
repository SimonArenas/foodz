import Link from "next/link";
import { requireUserId } from "@/lib/session";
import { getPlatesWithCost } from "@/lib/queries";
import { formatMXN, mealCategoryLabels, mealCategoryOrder } from "@/lib/format";

export default async function PlatosPage() {
  const userId = await requireUserId();
  const plates = await getPlatesWithCost(userId);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Platos</h1>
          <p className="mt-1 text-sm opacity-70">
            Costo de cada plato basado en tus precios más recientes.
          </p>
        </div>
        <Link
          href="/platos/nuevo"
          className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background"
        >
          Nuevo plato
        </Link>
      </div>

      {mealCategoryOrder.map((category) => {
        const inCategory = plates.filter((p) => p.mealCategory === category);
        if (inCategory.length === 0) return null;
        return (
          <div key={category}>
            <h2 className="mb-3 text-lg font-medium">{mealCategoryLabels[category]}</h2>
            <ul className="flex flex-col divide-y divide-black/10 rounded-xl border border-black/10 dark:divide-white/10 dark:border-white/10">
              {inCategory.map((plate) => (
                <li key={plate.id}>
                  <Link
                    href={`/platos/${plate.id}`}
                    className="flex items-center justify-between gap-4 p-4 hover:bg-black/[.02] dark:hover:bg-white/[.03]"
                  >
                    <div>
                      <p className="font-medium">
                        {plate.code ? `${plate.code} — ${plate.name}` : plate.name}
                      </p>
                      <p className="text-xs opacity-60">
                        {plate.lines.length} ingrediente(s)
                        {plate.hasMissingPrice ? " · falta precio de algún ingrediente" : ""}
                      </p>
                    </div>
                    <div className="text-right font-medium">
                      {plate.totalCost !== null ? formatMXN(plate.totalCost) : "—"}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        );
      })}

      {plates.length === 0 && (
        <p className="text-sm opacity-70">
          Todavía no tienes platos. Crea el primero con &quot;Nuevo plato&quot;.
        </p>
      )}
    </div>
  );
}
