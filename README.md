# Developer Portfolio

Personal portfolio for **Sohaib Zahid** — iPhone & Android App Developer, founder of iDevZone.
Built with Next.js 16 (App Router), TypeScript and Tailwind CSS v4.

## Features

- **Single-page layout** — apps, reviews, how it works, about and contact
- **3D phone** — turns between real apps as you scroll and reacts to a tap; a flat phone shows where 3D cannot run
- **Accessible by default** — skip link, live regions, honours `prefers-reduced-motion` throughout
- **SEO-ready** — Open Graph image, JSON-LD Person schema, sitemap and robots routes
- **Contact chat** — five questions, a summary, then send or continue on WhatsApp; a plain form is one tap away. Validated, rate-limited API route that delivers via Resend
- **Fully responsive** — mobile-first, with touch-reachable controls

## Sections

Opening with the 3D phone · Apps · Reviews · How it works · About · Contact

## Tech Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 (CSS-first `@theme`, no `tailwind.config`) |
| 3D | three.js |
| Animation | CSS scroll-driven animation |
| Icons | Lucide React |
| Email | Resend REST API (no SDK dependency) |
| Deployment | Vercel-ready |

## Getting Started

Requires Node.js 18+.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

The contact form needs these to deliver mail. Copy `.env.example` to `.env.local` and fill it in.

| Variable | Required | Purpose |
| --- | --- | --- |
| `RESEND_API_KEY` | yes | Resend API key. Without it the form returns a clear 503 and points visitors at the email address instead of failing silently. |
| `CONTACT_TO_EMAIL` | no | Destination address. Defaults to the address in `src/lib/site-config.ts`. |
| `CONTACT_FROM_EMAIL` | no | Verified sender. Defaults to Resend's onboarding sender. |

## Project Structure

```
src/
├── app/
│   ├── api/contact/route.ts   # Validated, rate-limited contact endpoint
│   ├── globals.css            # Theme tokens + keyframes (Tailwind v4 @theme)
│   ├── layout.tsx             # Metadata, JSON-LD, skip link
│   ├── icon.svg, favicon.ico, apple-icon.png
│   ├── not-found.tsx
│   ├── opengraph-image.jpg    # 1200x630 picture shown when the link is shared
│   ├── robots.ts
│   ├── sitemap.ts
│   └── page.tsx
├── components/
│   ├── sections/              # The page sections
│   └── *.tsx                  # Navbar, Footer, store links, the 3D phone
├── lib/
│   ├── data.ts                # Projects + skills
│   └── site-config.ts         # Single source of truth for identity
└── types/
```

## Customising

Almost everything lives in two files:

- **`src/lib/site-config.ts`** — name, role, email, phone, location, social links, headline stats, tagline
- **`src/lib/data.ts`** — projects and skills

Work history and education are inline in `src/components/sections/AboutSection.tsx`.

### Before deploying

- [ ] Set `RESEND_API_KEY` so the contact form can deliver

## Scripts

```bash
npm run dev      # development server
npm run build    # production build
npm run start    # serve the production build
npm run lint     # eslint
```

## License

MIT
