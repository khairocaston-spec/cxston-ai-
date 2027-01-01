# CXSTON AI

A Next.js multi-model AI chat starter. It includes a responsive chat interface, model picker, streaming answers, and a two-model comparison mode. The server calls OpenRouter so your API key is never sent to the browser.

## 1. What you need

- A GitHub account
- A Vercel account (sign in with GitHub)
- An OpenRouter account and API key: https://openrouter.ai/keys
- A computer with Node.js 20.9+ for local testing. You can deploy from GitHub without running it locally.

## 2. Run on your computer (optional)

1. Download and extract the project.
2. Open the project folder in VS Code or a terminal.
3. Run `npm install`.
4. Copy `.env.example` to a new file named `.env.local`.
5. Put your real OpenRouter key after `OPENROUTER_API_KEY=` in `.env.local`. Do not share this key or commit it to GitHub.
6. Run `npm run dev`.
7. Open http://localhost:3000.

## 3. Upload to GitHub

1. Sign in at https://github.com and create a new repository named `cxston-ai`.
2. Keep it Public or Private; either works with Vercel.
3. Upload the extracted project files to the repository root (the `app` folder, `lib` folder, `package.json`, and the other project files must be at the top level).
4. Make sure `.env.local` is NOT uploaded. `.gitignore` excludes it automatically when using Git.

## 4. Deploy with Vercel

1. Sign in at https://vercel.com using GitHub.
2. Choose **Add New → Project** and import `cxston-ai`.
3. Vercel should detect Next.js automatically. Leave the build settings at their defaults.
4. Before deploying, open **Environment Variables** and add:
   - Name: `OPENROUTER_API_KEY`
   - Value: your real OpenRouter API key
   - Environment: Production, Preview, and Development
5. Add `NEXT_PUBLIC_SITE_URL` with your Vercel website URL if known (for example `https://cxston-ai.vercel.app`). This is optional.
6. Click **Deploy**. When it finishes, open the Vercel URL.

If you add or change environment variables later, redeploy the project.

## 5. How to use

- Select a model from the model menu.
- Type a prompt and press Send.
- Turn on **Compare two models** to request the same prompt from two models.
- Open **New chat** to clear the current conversation.

## Important notes before public launch

This is a working starter MVP, not yet a full commercial platform. It does not currently include user accounts, persistent chat storage, payments, credit accounting, image/video generation, admin dashboard, or production-grade rate limiting. Do not advertise paid credits or expose it publicly at scale until you add authentication, database-backed usage limits, abuse protection, and billing/webhook verification. OpenRouter model availability and prices can change; check the provider dashboard before use. API usage can cost money.

The included model IDs are examples and may be renamed or unavailable in your provider account. If a model returns an error, update its ID in `lib/models.ts` to one currently available on OpenRouter.
