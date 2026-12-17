export interface HistoryEntry {
  id: string
  createdAt: string
  client: string
  destination: string
  unit: string
  total: number
  margin: number | null
}

const STORAGE_KEY = "fletes-malinche:historial"
const EMPTY: HistoryEntry[] = []
const listeners = new Set<() => void>()

let cachedRaw: string | null = null
let cachedEntries: HistoryEntry[] = EMPTY

const localDayKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`

export const todayKey = () => localDayKey(new Date())

function isEntry(value: unknown): value is HistoryEntry {
  if (!value || typeof value !== "object") return false
  const v = value as Record<string, unknown>
  return (
    typeof v.id === "string" &&
    typeof v.createdAt === "string" &&
    typeof v.client === "string" &&
    typeof v.destination === "string" &&
    typeof v.unit === "string" &&
    typeof v.total === "number" &&
    (typeof v.margin === "number" || v.margin === null)
  )
}

function readAll(): HistoryEntry[] {
  let raw: string | null = null
  try {
    raw = window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return EMPTY
  }
  if (raw === cachedRaw) return cachedEntries
  cachedRaw = raw
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : []
    cachedEntries = Array.isArray(parsed) ? parsed.filter(isEntry) : EMPTY
  } catch {
    cachedEntries = EMPTY
  }
  return cachedEntries
}

function writeAll(entries: HistoryEntry[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  } catch {
    return
  }
  listeners.forEach((l) => l())
}

let todayCache: { day: string; source: HistoryEntry[]; result: HistoryEntry[] } | null = null

export function getTodaySnapshot(): HistoryEntry[] {
  const all = readAll()
  const day = todayKey()
  if (todayCache && todayCache.day === day && todayCache.source === all) return todayCache.result
  const result = all.filter((e) => localDayKey(new Date(e.createdAt)) === day)
  todayCache = { day, source: all, result }
  return result
}

export const getServerSnapshot = () => EMPTY

export function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener()
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}

type NewEntry = Omit<HistoryEntry, "id" | "createdAt">

const sameQuote = (a: NewEntry, b: NewEntry) =>
  a.client === b.client &&
  a.destination === b.destination &&
  a.unit === b.unit &&
  a.total === b.total &&
  a.margin === b.margin

/** Saves only today's entries, so previous days are pruned automatically. Returns false when it duplicates the latest entry. */
export function addEntry(entry: NewEntry): boolean {
  const today = getTodaySnapshot()
  const last = today[today.length - 1]
  if (last && sameQuote(last, entry)) return false
  const next: HistoryEntry = {
    ...entry,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  }
  writeAll([...today, next])
  return true
}

export function clearHistory() {
  writeAll([])
}

const csvCell = (value: string) => {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return `"${safe.replace(/"/g, '""')}"`
}

export function historyToCsv(entries: HistoryEntry[]) {
  const header = ["Hora", "Cliente", "Destino", "Unidad", "Total (MXN)", "Margen (%)"]
  const rows = entries.map((e) => [
    formatTime(e.createdAt),
    e.client,
    e.destination,
    e.unit,
    e.total.toFixed(2),
    e.margin === null ? "" : e.margin.toFixed(1),
  ])
  return "\uFEFF" + [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n")
}

export const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })
