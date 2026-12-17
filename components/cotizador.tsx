"use client"

import { useState, useSyncExternalStore } from "react"
import { ROUTES, UNITS, calculateQuote } from "@/lib/cotizador"
import { addEntry, getServerSnapshot, getTodaySnapshot, subscribe } from "@/lib/historial"
import { buildWhatsAppMessage } from "@/lib/mensaje"
import { QuoteForm, type QuoteFormValues } from "@/components/quote-form"
import { QuoteSummary } from "@/components/quote-summary"
import { QuoteActions } from "@/components/quote-actions"
import { QuoteHistory } from "@/components/quote-history"

const INITIAL_VALUES: QuoteFormValues = {
  client: "",
  destination: "cdmx",
  unit: "camioneta",
  weight: "",
  discount: "0",
  loading: false,
  urgent: false,
}

export function Cotizador() {
  const [values, setValues] = useState<QuoteFormValues>(INITIAL_VALUES)
  const history = useSyncExternalStore(subscribe, getTodaySnapshot, getServerSnapshot)

  const weightKg = values.weight.trim() === "" ? null : Number(values.weight)
  const result = calculateQuote({
    destination: values.destination,
    unit: values.unit,
    weightKg,
    loading: values.loading,
    urgent: values.urgent,
    discountPct: Number(values.discount) || 0,
  })
  const route = ROUTES.find((r) => r.id === values.destination)!
  const unit = UNITS.find((u) => u.id === values.unit)!

  const breakdown = result.status === "ok" ? result.breakdown : null
  const message =
    breakdown && weightKg !== null
      ? buildWhatsAppMessage({
          client: values.client,
          route,
          unit,
          weightKg,
          loading: values.loading,
          urgent: values.urgent,
          breakdown,
        })
      : null

  const saveToHistory = () => {
    if (!breakdown) return false
    return addEntry({
      client: values.client.trim(),
      destination: route.name,
      unit: unit.name,
      total: breakdown.total,
      margin: breakdown.margin === null ? null : Math.round(breakdown.margin * 10) / 10,
    })
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-12">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xl shadow-ink/5 sm:p-8">
          <QuoteForm values={values} onChange={setValues} />
        </div>
        <div className="flex flex-col gap-4 lg:sticky lg:top-8">
          <QuoteSummary result={result} client={values.client} route={route} unit={unit} urgent={values.urgent} />
          <QuoteActions
            message={message}
            needsAuthorization={breakdown !== null && !breakdown.withinPolicy}
            onSave={saveToHistory}
          />
        </div>
      </div>
      <QuoteHistory entries={history} />
    </div>
  )
}
