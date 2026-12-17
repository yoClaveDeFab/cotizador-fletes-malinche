"use client"

import { Download, Trash2 } from "lucide-react"
import { formatMXN, formatNumber, MIN_MARGIN_PCT } from "@/lib/cotizador"
import { clearHistory, formatTime, historyToCsv, todayKey, type HistoryEntry } from "@/lib/historial"

export function QuoteHistory({ entries }: { entries: HistoryEntry[] }) {
  const handleDownload = () => {
    const blob = new Blob([historyToCsv(entries)], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `cotizaciones-${todayKey()}.csv`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  const handleClear = () => {
    if (window.confirm("¿Borrar todas las cotizaciones de hoy?")) clearHistory()
  }

  const ordered = [...entries].reverse()

  return (
    <section aria-labelledby="history-title" className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 shadow-xl shadow-ink/5 sm:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h2 id="history-title" className="text-lg font-semibold">
            Cotizaciones de hoy
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {entries.length === 0
              ? "Se guardan en este navegador al copiar el mensaje o al presionar Guardar."
              : `${entries.length} ${entries.length === 1 ? "cotización" : "cotizaciones"} · guardadas en este navegador`}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleClear}
            disabled={entries.length === 0}
            className="flex h-10 items-center gap-2 rounded-lg border border-input px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash2 aria-hidden="true" className="size-4" />
            Borrar
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={entries.length === 0}
            className="flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download aria-hidden="true" className="size-4" />
            Descargar CSV
          </button>
        </div>
      </div>

      {entries.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-xl text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
                <th scope="col" className="py-2 pr-4 font-medium">Hora</th>
                <th scope="col" className="py-2 pr-4 font-medium">Cliente</th>
                <th scope="col" className="py-2 pr-4 font-medium">Destino</th>
                <th scope="col" className="py-2 pr-4 font-medium">Unidad</th>
                <th scope="col" className="py-2 pr-4 text-right font-medium">Total</th>
                <th scope="col" className="py-2 text-right font-medium">Margen</th>
              </tr>
            </thead>
            <tbody>
              {ordered.map((e) => {
                const low = e.margin === null || e.margin < MIN_MARGIN_PCT
                return (
                  <tr key={e.id} className="border-b border-border last:border-0">
                    <td className="py-3 pr-4 font-mono tabular-nums text-muted-foreground">{formatTime(e.createdAt)}</td>
                    <td className="py-3 pr-4 font-medium">{e.client || "Sin nombre"}</td>
                    <td className="py-3 pr-4">{e.destination}</td>
                    <td className="py-3 pr-4">{e.unit}</td>
                    <td className="py-3 pr-4 text-right font-mono tabular-nums">{formatMXN(e.total)}</td>
                    <td className={`py-3 text-right font-mono font-semibold tabular-nums ${low ? "text-destructive-strong" : "text-success-strong"}`}>
                      {e.margin === null ? "—" : `${formatNumber(e.margin, 1)}%`}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
