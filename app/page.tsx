import Image from "next/image"
import { Cotizador } from "@/components/cotizador"

export default function Page() {
  return (
    <div className="min-h-dvh">
      <header className="relative isolate overflow-hidden bg-ink text-ink-foreground">
        <Image
          src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/images/malinche-carretera.png`}
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover object-[70%_60%]"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-ink via-ink/85 to-ink/30" aria-hidden="true" />

        <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 pt-5 pb-24 sm:px-6 lg:pb-28">
          <nav className="flex items-center justify-between gap-4" aria-label="Fletes Malinche">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex size-10 items-center justify-center rounded-lg bg-primary font-mono text-sm font-bold text-primary-foreground"
              >
                FM
              </span>
              <div className="flex flex-col">
                <span className="text-base font-semibold leading-tight">Fletes Malinche</span>
                <span className="text-xs text-ink-muted">Transporte de carga · Puebla</span>
              </div>
            </div>
            <span className="hidden rounded-full border border-ink-foreground/20 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-foreground/80 sm:block">
              Uso interno · Ventas
            </span>
          </nav>

          <div className="flex max-w-xl flex-col gap-3">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">Cotizador de fletes</p>
            <h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              Cotiza un viaje desde Puebla en segundos.
            </h1>
            <p className="text-pretty leading-relaxed text-ink-foreground/80">
              Elige destino, unidad y peso. El desglose y el total se actualizan al instante.
            </p>
          </div>
        </div>
      </header>

      <main className="relative mx-auto -mt-16 flex max-w-6xl flex-col gap-8 px-4 pb-16 sm:px-6 lg:-mt-20">
        <Cotizador />
      </main>
    </div>
  )
}
