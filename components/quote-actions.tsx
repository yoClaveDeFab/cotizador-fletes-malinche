"use client"

import { useState } from "react"
import { Check, Lock, MessageCircle, Save } from "lucide-react"
import { cn } from "@/lib/utils"

interface QuoteActionsProps {
  message: string | null
  needsAuthorization: boolean
  onSave: () => boolean
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const area = document.createElement("textarea")
    area.value = text
    area.setAttribute("readonly", "")
    area.style.position = "fixed"
    area.style.opacity = "0"
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand("copy")
    area.remove()
    return ok
  }
}

export function QuoteActions({ message, needsAuthorization, onSave }: QuoteActionsProps) {
  const [feedback, setFeedback] = useState<string | null>(null)

  const flash = (text: string) => {
    setFeedback(text)
    window.setTimeout(() => setFeedback(null), 2200)
  }

  const handleCopy = async () => {
    if (!message || needsAuthorization) return
    const copied = await copyText(message)
    if (!copied) {
      flash("No se pudo copiar. Intenta de nuevo.")
      return
    }
    onSave()
    flash("Mensaje copiado y guardado en el historial")
  }

  const handleSave = () => {
    flash(onSave() ? "Guardada en el historial" : "Esta cotización ya está en el historial")
  }

  const disabled = !message || needsAuthorization

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={handleCopy}
        disabled={disabled}
        className={cn(
          "flex h-12 w-full items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/40",
          needsAuthorization
            ? "cursor-not-allowed border border-destructive bg-destructive/10 text-destructive-strong disabled:opacity-100"
            : "bg-ink text-ink-foreground hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-50",
        )}
      >
        {needsAuthorization ? (
          <>
            <Lock aria-hidden="true" className="size-4" />
            Pide autorización antes de enviar
          </>
        ) : (
          <>
            <MessageCircle aria-hidden="true" className="size-4 text-primary" />
            Copiar mensaje para WhatsApp
          </>
        )}
      </button>
      <button
        type="button"
        onClick={handleSave}
        disabled={!message}
        className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-input bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Save aria-hidden="true" className="size-4" />
        Guardar en historial
      </button>
      <p role="status" aria-live="polite" className="flex min-h-5 items-center justify-center gap-1.5 text-xs text-muted-foreground">
        {feedback ? (
          <>
            <Check aria-hidden="true" className="size-3.5" />
            {feedback}
          </>
        ) : null}
      </p>
    </div>
  )
}
