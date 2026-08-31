import { requireUserId } from "@/lib/session";
import { getPlatesWithCost, getWeekMenu, type PlateWithCost } from "@/lib/queries";
import { dayOfWeekLabels, formatMXN, mealCategoryLabels, mealCategoryOrder } from "@/lib/format";
import { setMenuSlot } from "@/lib/actions";
import { AutoSubmitSelect } from "@/components/auto-submit-select";

export default async function MenuPage() {
  const userId = await requireUserId();
  const [{ days, weekTotal, weekHasMissingPrice }, allPlates] = await Promise.all([
    getWeekMenu(userId),
    getPlatesWithCost(userId),
  ]);

  const platesByCategory = new Map<string, PlateWithCost[]>(
    mealCategoryOrder.map((category) => [
      category,
      allPlates.filter((p) => p.mealCategory === category),
    ]),
  );

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Menú semanal</h1>
        <p className="mt-1 text-sm opacity-70">
          Asigna un plato a cada comida del día. El costo se calcula solo con lo que
          asignes aquí.
        </p>
      </div>

      <div className="rounded-xl border border-black/10 p-4 dark:border-white/10">
        <p className="text-sm opacity-70">Costo total de la semana</p>
        <p className="text-3xl font-semibold">
          {weekTotal !== null ? formatMXN(weekTotal) : "—"}
        </p>
        {weekHasMissingPrice && (
          <p className="mt-1 text-xs text-amber-600">
            Algún plato del menú tiene un ingrediente sin precio — su costo no se
            está sumando.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-6">
        {days.map((day) => (
          <div
            key={day.dayOfWeek}
            className="rounded-xl border border-black/10 p-4 dark:border-white/10"
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-medium">{dayOfWeekLabels[day.dayOfWeek]}</h2>
              <span className="font-medium">
                {day.dayTotal !== null ? formatMXN(day.dayTotal) : "—"}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {day.slots.map((slot) => {
                const options = platesByCategory.get(slot.mealCategory) ?? [];
                return (
                  <form
                    key={slot.mealCategory}
                    action={setMenuSlot}
                    className="flex flex-col gap-1"
                  >
                    <input type="hidden" name="dayOfWeek" value={day.dayOfWeek} />
                    <input type="hidden" name="mealCategory" value={slot.mealCategory} />
                    <label className="text-xs opacity-70">
                      {mealCategoryLabels[slot.mealCategory]}
                    </label>
                    <AutoSubmitSelect
                      name="plateId"
                      defaultValue={slot.plate?.id ?? ""}
                      className="rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm dark:border-white/15"
                    >
                      <option value="">Sin asignar</option>
                      {options.map((plate) => (
                        <option key={plate.id} value={plate.id}>
                          {plate.code ? `${plate.code} — ${plate.name}` : plate.name}
                        </option>
                      ))}
                    </AutoSubmitSelect>
                    <span className="text-xs opacity-60">
                      {slot.plate
                        ? slot.plate.totalCost !== null
                          ? formatMXN(slot.plate.totalCost)
                          : "sin precio"
                        : ""}
                    </span>
                  </form>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
