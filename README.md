# Think / AI

A no-database AI literacy quiz with a post-quiz tutor powered by OpenRouter. The OpenRouter key is read only by the Next.js API route and must never be added to client code or committed to GitHub.

## Local setup

Requirements: Node.js 20.9 or newer and npm.

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and add your OpenRouter key. Keep `.env.local` out of Git.
3. Run `npm run dev`, then open `http://localhost:3000`.

The tutor uses `OPENROUTER_MODEL` if set, otherwise `openai/gpt-4o-mini`. Choose a model enabled for your OpenRouter account. `NEXT_PUBLIC_SITE_URL` is used as the OpenRouter attribution URL; set it to your deployed site URL in production.

## GitHub and Vercel

1. Create a **private** GitHub repository and push this project. The answer bank is kept out of the browser bundle, but it is present in repository source; a public repository would expose it. The `.gitignore` excludes local environment files and build output.
2. Import the GitHub repository into Vercel and keep the detected Next.js settings.
3. In Vercel project settings, add `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`, and `NEXT_PUBLIC_SITE_URL` for the Production environment (and Preview if desired). Redeploy after changing environment variables.
4. Never commit a real API key. Rotate it immediately if it is exposed.

No database or student account is used. An active attempt is kept in `sessionStorage` and cleared on submission; chat text is held in page memory. Chat messages and quiz-review context are sent to OpenRouter when the student asks the tutor, so avoid entering personal or sensitive information. Review OpenRouter's current data and retention terms before using this with students.

## Integrity and privacy limits

The quiz randomizes question and answer order, requires fullscreen, blocks common clipboard and browser shortcuts, counts tab visibility/fullscreen exits, and submits after three integrity flags. The timer runs while the page is open. These are deterrents, not a guarantee: a browser cannot reliably prevent use of another device, screenshots, browser extensions, operating-system tools, or a modified client. Do not use this as the sole basis for high-stakes grading. The app does not access a camera or microphone and does not collect identity.

The included per-process API rate limit is best-effort and may reset across Vercel serverless instances. For a public deployment, configure Vercel's available firewall/rate controls and OpenRouter spending limits; strong global rate limiting requires a shared service, which this no-database project intentionally does not add.

## Checks

- `npm run lint`
- `npm run typecheck`
- `npm run build`