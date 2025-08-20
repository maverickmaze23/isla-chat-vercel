
# Isla Chat (Vercel-friendly)

This project deploys to **Vercel** as:
- **/api/chat** — Node.js Serverless Function that streams responses from OpenAI (SSE).
- **/public/widget.js** — Static widget script you can load on Squarespace.

## Quick Deploy (GitHub Import)
1) Create a new repo on GitHub and upload these files (drag & drop in the web UI).
2) In Vercel dashboard: **Add New → Project → Import Git Repository**.
3) Framework Preset: **Other** (defaults work).
4) Environment Variables: add
   - `OPENAI_API_KEY` = your API key
   - `VECTOR_STORE_ID` = your OpenAI Vector Store ID (vs_...)
5) Deploy. Your widget URL will be: `https://YOUR_PROJECT.vercel.app/widget.js`

## Health check
Open `https://YOUR_PROJECT.vercel.app/api/health` → should return `{ ok: true }`.
