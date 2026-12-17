import { AlertTriangle, CheckCircle2, Truck } from "lucide-react"
import { formatMXN, formatNumber, type QuoteResult, type Route, type Unit } from "@/lib/cotizador"
import { cn } from "@/lib/utils"

interface QuoteSummaryProps {
  result: QuoteResult
  client: string
  route: Route
  unit: Unit
  urgent: boolean
}

export function QuoteSummary({ result, client, route, unit, urgent }: QuoteSummaryProps) {
  return (
    <section
      aria-labelledby="quote-title"
      aria-live="polite"
      className="flex flex-col rounded-2xl bg-ink text-ink-foreground shadow-2xl shadow-ink/25"
    >
      <header className="flex flex-col gap-5 px-6 pt-6 pb-5">
        <div className="flex items-center justify-between gap-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-muted">Cotización de flete</p>
          {urgent ? (
            <span className="rounded-sm bg-primary px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-primary-foreground">
              Urgente
            </span>
          ) : null}
        </div>
        <h2 id="quote-title" className="truncate text-xl font-semibold">
          {client.trim() || "Cliente sin nombre"}
        </h2>
        <RouteLine destination={route.name} km={route.km} unit={unit.name} />
      </header>

      {result.status === "missing-weight" && (
        <div className="flex flex-col items-center gap-2 border-t border-ink-border px-6 py-12 text-center">
          <p className="text-sm font-medium">Falta el peso de la carga</p>
          <p className="text-pretty text-sm leading-relaxed text-ink-muted">Captúralo para ver el desglose y el total.</p>
        </div>
      )}

      {result.status === "overweight" && (
        <div className="border-t border-ink-border p-6">
          <div role="alert" className="flex gap-3 rounded-lg border border-destructive bg-destructive/15 p-4">
            <AlertTriangle aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-destructive" />
            <div className="flex flex-col gap-1 text-sm leading-relaxed">
              <p className="font-semibold text-destructive">
                La carga excede la capacidad de {result.unit.name} ({formatNumber(result.unit.maxKg)} kg).
              </p>
              <p className="text-ink-foreground">
                {result.suggestion
                  ? `Usa ${result.suggestion.name}, que carga hasta ${formatNumber(result.suggestion.maxKg)} kg.`
                  : "Ninguna unidad disponible soporta ese peso (máximo 15,000 kg). Divide la carga en varios viajes."}
              </p>
            </div>
          </div>
        </div>
      )}

      {result.status === "ok" && (
        <>
          <dl className="flex flex-col gap-3 border-t border-ink-border px-6 py-5 text-sm">
            <Row
              label="Diésel"
              detail={`${formatNumber(result.breakdown.roundTripKm)} km ÷ ${unit.kmPerLiter} km/l · ${formatNumber(result.breakdown.liters, 1)} l × $25`}
              value={result.breakdown.diesel}
            />
            <Row label="Casetas" detail="Ida y vuelta" value={result.breakdown.tolls} />
            <Row
              label="Chofer"
              detail={`${result.breakdown.driverDays} ${result.breakdown.driverDays === 1 ? "día" : "días"} × $1,200`}
              value={result.breakdown.driver}
            />
            <Row
              label="Maniobras"
              detail={result.breakdown.loading ? "Carga y descarga" : "No solicitadas"}
              value={result.breakdown.loading}
              muted={!result.breakdown.loading}
            />
            <div className="border-t border-dashed border-ink-border pt-3">
              <Row label="Costo" value={result.breakdown.cost} strong />
            </div>
            <Row
              label="Precio"
              detail={urgent ? "Costo ÷ 0.75 × 1.15, a la centena" : "Costo ÷ 0.75, a la centena"}
              value={result.breakdown.price}
              strong
            />
            {result.breakdown.discountPct > 0 && (
              <>
                <Row
                  label={`Descuento ${formatNumber(result.breakdown.discountPct, 2)}%`}
                  value={-result.breakdown.discountAmount}
                  accent
                />
                <Row label="Precio con descuento" value={result.breakdown.discountedPrice} strong />
              </>
            )}
            <Row label="IVA 16%" value={result.breakdown.iva} />
          </dl>

          <MarginStatus margin={result.breakdown.margin} withinPolicy={result.breakdown.withinPolicy} />

          <Perforation />

          <div className="flex flex-col gap-1 rounded-b-2xl bg-primary px-6 pt-5 pb-6 text-primary-foreground">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-sm font-semibold">Total con IVA</p>
              <p className="font-mono text-[11px] uppercase tracking-wider opacity-75">MXN · viaje redondo</p>
            </div>
            <p className="font-mono text-4xl font-semibold tracking-tighter tabular-nums sm:text-5xl">
              {formatMXN(result.breakdown.total)}
            </p>
          </div>
        </>
      )}
    </section>
  )
}

function RouteLine({ destination, km, unit }: { destination: string; km: number; unit: string }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <span className="size-2.5 shrink-0 rounded-full bg-ink-foreground" aria-hidden="true" />
        <div className="relative flex flex-1 items-center" aria-hidden="true">
          <span className="h-px flex-1 border-t-2 border-dashed border-primary/70" />
          <span className="absolute left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-ink px-2 font-mono text-[11px] text-ink-muted">
            <Truck className="size-3.5 text-primary" />
            {km} km
          </span>
        </div>
        <span className="size-2.5 shrink-0 rounded-full bg-primary ring-4 ring-primary/25" aria-hidden="true" />
      </div>
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="font-medium">Puebla</span>
        <span className="sr-only">a</span>
        <span className="font-semibold text-primary">{destination}</span>
      </div>
      <p className="text-xs text-ink-muted">{unit}</p>
    </div>
  )
}

function Perforation() {
  return (
    <div className="relative h-0" aria-hidden="true">
      <span className="absolute top-0 -left-3 size-6 -translate-y-1/2 rounded-full bg-background" />
      <span className="absolute top-0 -right-3 size-6 -translate-y-1/2 rounded-full bg-background" />
    </div>
  )
}

function MarginStatus({ margin, withinPolicy }: { margin: number | null; withinPolicy: boolean }) {
  const Icon = withinPolicy ? CheckCircle2 : AlertTriangle
  const tone = withinPolicy ? "text-success" : "text-destructive"
  return (
    <div
      className={cn(
        "mx-6 mb-6 flex items-center justify-between gap-4 rounded-lg border px-4 py-3",
        withinPolicy ? "border-success/50 bg-success/10" : "border-destructive/60 bg-destructive/15",
      )}
    >
      <p className={cn("flex items-center gap-2 text-sm font-semibold", tone)}>
        <Icon aria-hidden="true" className="size-4 shrink-0" />
        {withinPolicy ? "Dentro de política" : "Requiere autorización de Gerencia"}
      </p>
      <p className="flex flex-col items-end">
        <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">Margen</span>
        <span className={cn("font-mono text-lg font-semibold tabular-nums", tone)}>
          {margin === null ? "—" : `${formatNumber(margin, 1)}%`}
        </span>
      </p>
    </div>
  )
}

function Row({
  label,
  detail,
  value,
  strong,
  muted,
  accent,
}: {
  label: string
  detail?: string
  value: number
  strong?: boolean
  muted?: boolean
  accent?: boolean
}) {
  return (
    <div className={cn("flex items-start justify-between gap-4", muted && "opacity-50")}>
      <dt className="flex flex-col">
        <span className={cn(strong && "font-semibold", accent && "text-primary")}>{label}</span>
        {detail ? <span className="text-xs text-ink-muted">{detail}</span> : null}
      </dt>
      <dd className={cn("font-mono tabular-nums", strong && "font-semibold", accent && "text-primary")}>
        {formatMXN(value)}
      </dd>
    </div>
  )
}
