# Cotizador de Fletes Malinche

**Úsala aquí:** https://yoclavedefab.github.io/cotizador-fletes-malinche/

App web de una sola pantalla para cotizar fletes desde Puebla. Es el Caso 3 de la Sesión 24 del Diplomado Liderazgo Estratégico con IA y Ciencia de Datos (UDLAP), hecha con v0 sin programar. Empresa y datos ficticios.

## Qué hace

- El vendedor elige destino, unidad, peso, maniobras y si es urgente, y ve el precio desglosado al momento.
- Calcula diésel, casetas, chofer, maniobras, costo, precio con margen de 25%, recargo de 15% si es urgente, IVA y total.
- Si el peso no cabe en la unidad, no cotiza y sugiere la unidad más chica en la que sí cabe.
- Con descuento, muestra el margen. Si queda debajo de 18%, avisa "Requiere autorización de Gerencia" y bloquea el envío.
- Copia un mensaje listo para WhatsApp y guarda un historial del día en el navegador, descargable en CSV.

## Pruebas de la clave

| Prueba | Resultado |
|---|---|
| CDMX, Camioneta 3.5 t, 2,000 kg | Costo $3,165, precio $4,300, total $4,988 |
| Veracruz, Tórton, 12,000 kg, maniobras, urgente | Costo $9,333, precio $14,400, total $16,704 |
| Querétaro, Rabón, 9,500 kg | No cabe, sugiere Tórton |
| Querétaro, Tórton, 9,500 kg, 10% de descuento | $14,900 a $13,410, margen 17.2%, requiere autorización |

## Correrla en tu computadora

```bash
pnpm install
pnpm dev
```

Las reglas del negocio (rutas, casetas, precio del diésel, márgenes) viven en `lib/cotizador.ts`.

## Publicarla en GitHub Pages

La app se exporta como sitio estático. Las fuentes IBM Plex se sirven desde el propio sitio.

```bash
PAGES_BASE_PATH=/cotizador-fletes-malinche pnpm build
```

El resultado queda en `out/` y se publica en la rama `gh-pages`.
