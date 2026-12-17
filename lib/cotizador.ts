export type UnitId = "camioneta" | "rabon" | "torton"
export type DestinationId = "cdmx" | "xalapa" | "veracruz" | "oaxaca" | "queretaro"

export interface Unit {
  id: UnitId
  name: string
  maxKg: number
  kmPerLiter: number
}

export interface Route {
  id: DestinationId
  name: string
  km: number
  tolls: Record<UnitId, number>
}

export const UNITS: Unit[] = [
  { id: "camioneta", name: "Camioneta 3.5 t", maxKg: 3500, kmPerLiter: 6 },
  { id: "rabon", name: "Rabón", maxKg: 8000, kmPerLiter: 4 },
  { id: "torton", name: "Tórton", maxKg: 15000, kmPerLiter: 3 },
]

export const ROUTES: Route[] = [
  { id: "cdmx", name: "CDMX", km: 135, tolls: { camioneta: 420, rabon: 610, torton: 780 } },
  { id: "xalapa", name: "Xalapa", km: 190, tolls: { camioneta: 380, rabon: 560, torton: 730 } },
  { id: "veracruz", name: "Veracruz", km: 290, tolls: { camioneta: 690, rabon: 1020, torton: 1350 } },
  { id: "oaxaca", name: "Oaxaca", km: 340, tolls: { camioneta: 560, rabon: 830, torton: 1090 } },
  { id: "queretaro", name: "Querétaro", km: 345, tolls: { camioneta: 760, rabon: 1120, torton: 1480 } },
]

const DIESEL_PRICE = 25
const DRIVER_PER_DAY = 1200
const ONE_DAY_MAX_KM = 300
const LOADING_FEE = 600
const MARGIN_DIVISOR = 0.75
const URGENT_FACTOR = 1.15
const IVA_RATE = 0.16
export const MIN_MARGIN_PCT = 18

export interface QuoteInput {
  destination: DestinationId
  unit: UnitId
  weightKg: number | null
  loading: boolean
  urgent: boolean
  discountPct: number
}

export interface QuoteBreakdown {
  diesel: number
  tolls: number
  driver: number
  driverDays: number
  loading: number
  cost: number
  price: number
  discountPct: number
  discountAmount: number
  discountedPrice: number
  margin: number | null
  withinPolicy: boolean
  iva: number
  total: number
  liters: number
  roundTripKm: number
}

export type QuoteResult =
  | { status: "missing-weight" }
  | { status: "overweight"; unit: Unit; suggestion: Unit | null }
  | { status: "ok"; breakdown: QuoteBreakdown }

const roundCents = (value: number) => Math.round(value * 100) / 100

export function calculateQuote(input: QuoteInput): QuoteResult {
  const unit = UNITS.find((u) => u.id === input.unit)!
  const route = ROUTES.find((r) => r.id === input.destination)!

  if (input.weightKg === null || !Number.isFinite(input.weightKg) || input.weightKg <= 0) {
    return { status: "missing-weight" }
  }

  if (input.weightKg > unit.maxKg) {
    const suggestion = UNITS.find((u) => u.maxKg >= input.weightKg!) ?? null
    return { status: "overweight", unit, suggestion }
  }

  const roundTripKm = route.km * 2
  const liters = roundTripKm / unit.kmPerLiter
  const diesel = roundCents(liters * DIESEL_PRICE)
  const tolls = route.tolls[unit.id] * 2
  const driverDays = route.km <= ONE_DAY_MAX_KM ? 1 : 2
  const driver = driverDays * DRIVER_PER_DAY
  const loading = input.loading ? LOADING_FEE : 0
  const cost = roundCents(diesel + tolls + driver + loading)

  let rawPrice = cost / MARGIN_DIVISOR
  if (input.urgent) rawPrice *= URGENT_FACTOR
  const price = Math.ceil(roundCents(rawPrice) / 100) * 100

  const discountPct = Math.min(Math.max(input.discountPct, 0), 100)
  const discountAmount = roundCents(price * (discountPct / 100))
  const discountedPrice = roundCents(price - discountAmount)
  const margin = discountedPrice > 0 ? ((discountedPrice - cost) / discountedPrice) * 100 : null
  const withinPolicy = margin !== null && roundCents(margin) >= MIN_MARGIN_PCT

  const iva = roundCents(discountedPrice * IVA_RATE)
  const total = roundCents(discountedPrice + iva)

  return {
    status: "ok",
    breakdown: {
      diesel,
      tolls,
      driver,
      driverDays,
      loading,
      cost,
      price,
      discountPct,
      discountAmount,
      discountedPrice,
      margin,
      withinPolicy,
      iva,
      total,
      liters,
      roundTripKm,
    },
  }
}

const currency = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export const formatMXN = (value: number) => currency.format(value)

export const formatNumber = (value: number, digits = 0) =>
  new Intl.NumberFormat("es-MX", { maximumFractionDigits: digits }).format(value)
