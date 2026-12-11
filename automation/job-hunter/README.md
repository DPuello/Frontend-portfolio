# Radar Laboral IA 24/7 + Postulación con 1 Toque (PC Apagado)

Sistema en la nube (GitHub Actions + Vercel + Telegram Bot + Gemini/OpenAI) que busca todos los días las mejores vacantes remotas alineadas con los reportes de crecimiento por IA y >= **8.000.000 COP/mes (~$2.100+ USD/mes)**, y te envía la mejor opción al teléfono con un botón de confirmación de **1 toque**.

## Cómo funciona con el PC apagado

1. **Todos los días a las 8:00 AM (Bogotá / 13:00 UTC)**: `.github/workflows/daily-job-hunter.yml` se ejecuta en la nube de GitHub.
2. **Recolección multi-fuente (`sources.mjs`)**: Consulta Remotive, Himalayas, Jobicy, Arbeitnow, RemoteOK y tableros públicos de Greenhouse.
3. **Filtro salarial + crecimiento IA (`scorer.mjs` + `ai.mjs`)**:
   - Descarta vacantes presenciales, restringidas a EE. UU. o por debajo de 8M COP/mes.
   - Penaliza roles comoditizados/en declive según WEF y prioriza roles en auge: *Product Engineer, AI Interface Engineer, React Native + Skia, Next.js + AI Workflows*.
   - Redacta un pitch personalizado referenciando tus proyectos reales (Axxus, SIGAPP, Rab2b + Figma MCP/Claude Code, CintIA).
4. **Confirmación de 1 toque en tu teléfono (`telegram.mjs`)**: Te llega la mejor oferta del día por Telegram con botones:
   - `✅ Sí, postularme ahora`
   - `⏭️ Ver opción #2`
   - `❌ Descartar`
5. **Postulación automática (`app/api/jobs/telegram-webhook/route.ts` + `apply.mjs`)**:
   - Al tocar `✅`, Vercel recibe el callback de Telegram y dispara `.github/workflows/auto-apply.yml`.
   - Si la vacante acepta **email directo** o **API pública de Greenhouse** (sin CAPTCHA/preguntas bloqueantes), envía tu carta personalizada + PDF (`juan-daniel-castaneda-en.pdf` o `-es.pdf`) automáticamente.
   - Si el portal externo exige login o CAPTCHA, nunca intenta evadir bloqueos: te envía en segundos por Telegram tu carta lista para copiar, el enlace directo y el PDF adjunto para completar el envío en 20 segundos desde el celular.

## Configuración única (5 minutos)

### 1. Crear tu Bot de Telegram
1. Abre `@BotFather` en Telegram y envía `/newbot` -> guarda el `TELEGRAM_BOT_TOKEN`.
2. Envía un mensaje a `@userinfobot` para obtener tu `TELEGRAM_CHAT_ID` numérico.

### 2. Secrets en GitHub (`Settings -> Secrets and variables -> Actions`)
- `TELEGRAM_BOT_TOKEN`: Token del bot
- `TELEGRAM_CHAT_ID`: Tu ID numérico de Telegram
- `GEMINI_API_KEY`: Clave gratuita de Google AI Studio (o `OPENAI_API_KEY`)
- `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_SECURE`, `EMAIL_USER`, `EMAIL_PASS`: Tu SMTP (ej. Gmail App Password) para envíos automáticos con CV adjunto

### 3. Variables en Vercel (tu despliegue de portafolio)
- `TELEGRAM_BOT_TOKEN`: Mismo token del bot
- `TELEGRAM_CHAT_ID`: Tu ID numérico de Telegram
- `TELEGRAM_WEBHOOK_SECRET`: Una clave aleatoria larga (ej. 32 caracteres)
- `GITHUB_DISPATCH_TOKEN`: Personal Access Token (Fine-grained) con permiso `Actions: Read and write` sobre `DPuello/Frontend-portfolio`
- `GITHUB_REPO`: `DPuello/Frontend-portfolio`

### 4. Registrar el webhook (una sola vez tras hacer push y deploy en Vercel)
```bash
TELEGRAM_BOT_TOKEN=xxx TELEGRAM_WEBHOOK_SECRET=yyy node automation/job-hunter/setup-webhook.mjs
```

### 5. Comandos útiles
- Prueba local sin enviar mensajes ni modificar estado:
  ```bash
  node automation/job-hunter/run-daily.mjs --dry-run
  ```
- Pruebas unitarias del motor:
  ```bash
  node --test automation/job-hunter/job-hunter.test.mjs
  ```
- En Telegram desde tu teléfono: escribe `/buscar` en cualquier momento para correr el radar de inmediato.
