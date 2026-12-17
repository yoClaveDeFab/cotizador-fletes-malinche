"use client"

import { Clock, PackageOpen } from "lucide-react"
import { ROUTES, UNITS, formatNumber, type DestinationId, type UnitId } from "@/lib/cotizador"
import { cn } from "@/lib/utils"

export interface QuoteFormValues {
  client: string
  destination: DestinationId
  unit: UnitId
  weight: string
  discount: string
  loading: boolean
  urgent: boolean
}

interface QuoteFormProps {
  values: QuoteFormValues
  onChange: (values: QuoteFormValues) => void
}

const fieldClass =
  "h-12 w-full rounded-lg border border-input bg-card px-4 text-base text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 hover:border-foreground/30 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15"

const choiceClass =
  "relative flex cursor-pointer flex-col rounded-lg border border-input bg-card text-left transition-all hover:border-foreground/30 has-checked:border-primary has-checked:bg-primary/[0.06] has-checked:shadow-[inset_0_0_0_1px_var(--primary)] has-focus-visible:ring-4 has-focus-visible:ring-primary/20"

export function QuoteForm({ values, onChange }: QuoteFormProps) {
  const update = <K extends keyof QuoteFormValues>(key: K, value: QuoteFormValues[K]) =>
    onChange({ ...values, [key]: value })

  const weightKg = Number(values.weight)
  const hasWeight = values.weight.trim() !== "" && Number.isFinite(weightKg) && weightKg > 0
  const selectedUnit = UNITS.find((u) => u.id === values.unit)!
  const usage = hasWeight ? weightKg / selectedUnit.maxKg : 0
  const overweight = usage > 1

  return (
    <form className="flex flex-col" onSubmit={(e) => e.preventDefault()} aria-label="Datos del flete">
      <Section title="Cliente">
        <label htmlFor="client" className="sr-only">
          Nombre del cliente
        </label>
        <input
          id="client"
          type="text"
          autoComplete="organization"
          placeholder="Nombre del cliente o empresa"
          className={fieldClass}
          value={values.client}
          onChange={(e) => update("client", e.target.value)}
        />
      </Section>

      <Section title="Destino" aside="Salida desde Puebla">
        <fieldset>
          <legend className="sr-only">Destino</legend>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {ROUTES.map((r) => (
              <label key={r.id} className={cn(choiceClass, "gap-0.5 px-3 py-3")}>
                <input
                  type="radio"
                  name="destination"
                  value={r.id}
                  className="sr-only"
                  checked={values.destination === r.id}
                  onChange={() => update("destination", r.id)}
                />
                <span className="text-sm font-semibold text-foreground">{r.name}</span>
                <span className="font-mono text-xs text-muted-foreground">{r.km} km</span>
              </label>
            ))}
          </div>
        </fieldset>
      </Section>

      <Section title="Unidad">
        <fieldset>
          <legend className="sr-only">Unidad</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {UNITS.map((u) => {
              const fits = !hasWeight || weightKg <= u.maxKg
              return (
                <label key={u.id} className={cn(choiceClass, "gap-3 p-4", !fits && "opacity-60")}>
                  <input
                    type="radio"
                    name="unit"
                    value={u.id}
                    className="sr-only"
                    checked={values.unit === u.id}
                    onChange={() => update("unit", u.id)}
                  />
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-semibold text-foreground">{u.name}</span>
                    {!fits ? (
                      <span className="rounded-sm bg-destructive/10 px-1.5 py-0.5 text-[11px] font-semibold text-destructive-strong">
                        No cabe
                      </span>
                    ) : null}
                  </div>
                  <dl className="flex items-center justify-between gap-2 font-mono text-xs text-muted-foreground">
                    <div className="flex flex-col">
                      <dt className="sr-only">Capacidad</dt>
                      <dd className="text-foreground">{formatNumber(u.maxKg)} kg</dd>
                    </div>
                    <div className="flex flex-col text-right">
                      <dt className="sr-only">Rendimiento</dt>
                      <dd>{u.kmPerLiter} km/l</dd>
                    </div>
                  </dl>
                </label>
              )
            })}
          </div>
        </fieldset>
      </Section>

      <Section title="Carga y descuento">
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div className="flex flex-col gap-2">
            <label htmlFor="weight" className="text-sm font-medium text-foreground">
              Peso de la carga
            </label>
            <div className="relative">
              <input
                id="weight"
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                placeholder="0"
                aria-describedby="weight-meter"
                className={cn(fieldClass, "pr-12 font-mono", overweight && "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/15")}
                value={values.weight}
                onChange={(e) => update("weight", e.target.value)}
              />
              <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-muted-foreground">
                kg
              </span>
            </div>
            <div id="weight-meter" className="flex flex-col gap-1.5">
              <div
                className="h-1.5 overflow-hidden rounded-full bg-muted"
                role="meter"
                aria-label={`Ocupación de ${selectedUnit.name}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(Math.min(usage, 1) * 100)}
              >
                <div
                  className={cn("h-full rounded-full transition-all duration-300", overweight ? "bg-destructive" : "bg-primary")}
                  style={{ width: `${Math.min(usage, 1) * 100}%` }}
                />
              </div>
              <p className={cn("text-xs", overweight ? "font-medium text-destructive-strong" : "text-muted-foreground")}>
                {hasWeight
                  ? `${formatNumber(usage * 100)}% de la capacidad de ${selectedUnit.name}`
                  : `Capacidad: ${formatNumber(selectedUnit.maxKg)} kg`}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="discount" className="text-sm font-medium text-foreground">
              Descuento
            </label>
            <div className="relative">
              <input
                id="discount"
                type="number"
                inputMode="decimal"
                min={0}
                max={100}
                step={0.5}
                aria-describedby="discount-hint"
                className={cn(fieldClass, "pr-12 font-mono")}
                value={values.discount}
                onChange={(e) => update("discount", e.target.value)}
              />
              <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-muted-foreground">
                %
              </span>
            </div>
            <p id="discount-hint" className="text-xs text-muted-foreground">
              Sobre el precio, antes de IVA
            </p>
          </div>
        </div>
      </Section>

      <Section title="Servicio" last>
        <div className="grid gap-2 sm:grid-cols-2">
          <ToggleCard
            icon={<PackageOpen aria-hidden="true" className="size-5" />}
            label="Maniobras de carga y descarga"
            detail="+ $600"
            checked={values.loading}
            onChange={(v) => update("loading", v)}
          />
          <ToggleCard
            icon={<Clock aria-hidden="true" className="size-5" />}
            label="Urgente, sale hoy"
            detail="+ 15% al precio"
            checked={values.urgent}
            onChange={(v) => update("urgent", v)}
          />
        </div>
      </Section>
    </form>
  )
}

function Section({
  title,
  aside,
  last,
  children,
}: {
  title: string
  aside?: string
  last?: boolean
  children: React.ReactNode
}) {
  return (
    <section className={cn("flex flex-col gap-3 py-6 first:pt-0", !last && "border-b border-border", last && "pb-0")}>
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">{title}</h3>
        {aside ? <span className="text-xs text-muted-foreground">{aside}</span> : null}
      </div>
      {children}
    </section>
  )
}

function ToggleCard({
  icon,
  label,
  detail,
  checked,
  onChange,
}: {
  icon: React.ReactNode
  label: string
  detail: string
  checked: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <label className={cn(choiceClass, "flex-row items-center gap-3 p-4")}>
      <input
        type="checkbox"
        role="switch"
        aria-checked={checked}
        className="peer sr-only"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-md transition-colors",
          checked ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
        )}
      >
        {icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-sm font-semibold leading-snug text-foreground">{label}</span>
        <span className="font-mono text-xs text-muted-foreground">{detail}</span>
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "relative h-6 w-10 shrink-0 rounded-full transition-colors",
          checked ? "bg-primary" : "bg-input",
        )}
      >
        <span
          className={cn(
            "absolute top-1 left-1 size-4 rounded-full bg-card shadow-sm transition-transform",
            checked && "translate-x-4",
          )}
        />
      </span>
      <span className="sr-only">{checked ? "Sí" : "No"}</span>
    </label>
  )
}
