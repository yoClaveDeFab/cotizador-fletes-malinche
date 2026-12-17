import { formatMXN, formatNumber, type QuoteBreakdown, type Route, type Unit } from "@/lib/cotizador"

interface MessageInput {
  client: string
  route: Route
  unit: Unit
  weightKg: number
  loading: boolean
  urgent: boolean
  breakdown: QuoteBreakdown
}

export function buildWhatsAppMessage({ client, route, unit, weightKg, loading, urgent, breakdown }: MessageInput) {
  const name = client.trim()
  const priceLabel =
    breakdown.discountPct > 0 ? `Precio (con ${formatNumber(breakdown.discountPct, 2)}% de descuento)` : "Precio"

  return [
    name ? `¡Hola, ${name}!` : "¡Hola!",
    "Gracias por considerar a *Fletes Malinche*. Te comparto la cotización de tu flete:",
    "",
    `*Ruta:* Puebla → ${route.name}`,
    `*Unidad:* ${unit.name}`,
    `*Peso:* ${formatNumber(weightKg)} kg`,
    `*Maniobras de carga y descarga:* ${loading ? "Incluidas" : "No incluidas"}`,
    ...(urgent ? ["*Servicio urgente:* sale hoy"] : []),
    "",
    `${priceLabel}: ${formatMXN(breakdown.discountedPrice)}`,
    `IVA (16%): ${formatMXN(breakdown.iva)}`,
    `*Total: ${formatMXN(breakdown.total)}*`,
    "",
    "Cotización válida por 3 días.",
    "Quedo atento para agendar tu servicio. ¡Saludos!",
  ].join("\n")
}
