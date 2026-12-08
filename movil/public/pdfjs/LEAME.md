# pdf.js para la versión web del app del auditor

Copia local de **pdf.js 3.11.174** (Mozilla, licencia Apache-2.0, aviso dentro de
cada archivo). La usa `src/pantallas/VisorPdf.web.tsx` para mostrar el informe sin
descargarlo. Se sirve desde el propio dominio para que la CSP se quede en `'self'`.

Bajada de `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/` el 8/12/2026 y
comprobada contra las mismas huellas SRI que usa el teléfono (`VisorPdf.tsx`):

| Archivo | SRI (sha384) |
|---|---|
| `pdf.min.js` | `sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e` |
| `pdf.worker.min.js` | `sha384-SnzOobpRMLXZ52iJvZm/C0fYw0OQemTXzTjIsdsfMcrCtCEe9qgzxTd3RSklO5x2` |

Si se cambia la versión: cambiarla también en `VisorPdf.tsx`, recalcular las dos
huellas (`openssl dgst -sha384 -binary ARCHIVO | openssl base64 -A`) y mantener
`isEvalSupported: false`.
