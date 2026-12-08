// La dirección de la API sin tocar app.json: ACCUMEDICAL_API_URL al arrancar
// (p. ej. https://concurrencia.pymes.ec para probar en un teléfono por internet).
// Sin la variable, manda el `extra.apiUrl` de app.json, como siempre.
//
// La versión WEB (8/12/2026) se compila con ACCUMEDICAL_WEB_BASE=/auditor:
// vive en concurrencia.<dominio>/auditor/, junto a la API (misma cookie, mismo
// origen). La web ignora `apiUrl`: usa rutas relativas (src/api/cliente.ts).
module.exports = ({ config }) => ({
  ...config,
  ...(process.env.ACCUMEDICAL_WEB_BASE
    ? { experiments: { ...config.experiments, baseUrl: process.env.ACCUMEDICAL_WEB_BASE } }
    : {}),
  extra: {
    ...config.extra,
    ...(process.env.ACCUMEDICAL_API_URL ? { apiUrl: process.env.ACCUMEDICAL_API_URL } : {}),
  },
})
