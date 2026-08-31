import { createPlate } from "@/lib/actions";

export default function NuevoPlatoPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold tracking-tight">Nuevo plato</h1>
      <form action={createPlate} className="flex max-w-md flex-col gap-4">
        <div className="flex flex-col gap-1">
          <label className="text-xs opacity-70" htmlFor="name">
            Nombre
          </label>
          <input
            id="name"
            name="name"
            required
            placeholder="Pollo clásico"
            className="rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm dark:border-white/15"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs opacity-70" htmlFor="code">
            Código (opcional, ej. C1)
          </label>
          <input
            id="code"
            name="code"
            placeholder="C1"
            className="rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm dark:border-white/15"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs opacity-70" htmlFor="mealCategory">
            Categoría
          </label>
          <select
            id="mealCategory"
            name="mealCategory"
            className="rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm dark:border-white/15"
          >
            <option value="breakfast">Desayuno</option>
            <option value="lunch">Comida</option>
            <option value="snack">Snack</option>
            <option value="dinner">Cena</option>
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs opacity-70" htmlFor="notes">
            Notas (opcional)
          </label>
          <textarea
            id="notes"
            name="notes"
            rows={3}
            className="rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm dark:border-white/15"
          />
        </div>
        <button
          type="submit"
          className="self-start rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background"
        >
          Crear plato
        </button>
      </form>
    </div>
  );
}
