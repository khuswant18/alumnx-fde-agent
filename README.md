# Alumnx FDE Agent

WhatsApp-style chat agent for the Alumnx FDE Talent Hunt (participant-reported spec — confirm against the official problem statement).

## Features
- **KB-grounded chat**: answers only from `lib/kb.json` (seed Alumnx KB), TF-IDF retrieval, **declines if unknown** instead of hallucinating. Sources + scores shown per answer.
- **Optional Gemini**: set `GEMINI_API_KEY` for grounded LLM generation with real `usageMetadata` token counts. Without a key, extractive local retrieval answers — demo works offline/free.
- **Token/cost tracking** per question and per stage (router / retrieval / generation; parse / jobs_search / ranking), shown on each bubble and aggregated in analytics.
- **Resume upload** (PDF text or .txt): parsed in memory, never stored. Skills + years extracted, matched via a **read-only Jobs MCP adapter** (`lib/jobs.js`, mock catalogue until `JOBS_MCP_URL` is set; `post_job` is never called or exposed). Ranked with explainable score: 70% skill overlap, 20% experience, 10% location, with matched/missing skills.
- **Feedback** per answer: 😊 Happy / 😐 Neutral / 🙁 Not happy.
- **Analytics dashboard**: conversations, tokens, cost, question types, human feedback vs AI-detected sentiment (separate), tokens by stage, recent conversations.

## Run locally
```bash
npm install
cp .env.example .env.local   # optional, add GEMINI_API_KEY
npm run dev                  # http://localhost:3000
```

## Deploy (Vercel)
1. Push this folder to GitHub.
2. vercel.com → Add New Project → import repo (framework auto-detected: Next.js, no build settings needed).
3. Settings → Environment Variables: add `GEMINI_API_KEY` (and `JOBS_MCP_URL`/`JOBS_MCP_TOKEN` when provided).
4. Deploy → use the production URL as the submission's deployed URL.
CLI alternative: `npx vercel --prod`.

## API
- `POST /api/chat {message}` → `{answer, declined, sources, stages, cost, mode}`
- `POST /api/resume` multipart `resume` file (or `text`) → `{skills, years, jobs[], stages, cost}`
- `POST /api/feedback {id, feedback}`
- `GET /api/analytics`, `GET /api/health`

## Notes / next steps
- Replace `lib/kb.json` with the official Alumnx Knowledge Base when received.
- Analytics store is in-memory (`lib/store.js`) with labelled demo-seed rows; swap for Postgres/Supabase for persistence across instances.
- PDF parsing handles text-based PDFs; scanned PDFs need OCR (e.g. PaddleOCR) — paste-text fallback is supported by the API.
