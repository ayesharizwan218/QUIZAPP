# Project conventions

- Keep this as a Next.js App Router application that deploys on Vercel.
- Never expose `OPENROUTER_API_KEY` to client components or commit secrets.
- Keep quiz attempts in browser session storage; do not introduce a database unless requirements change.
- Treat browser integrity controls as deterrents, not as proof that cheating is impossible.