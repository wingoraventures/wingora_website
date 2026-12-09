# Wingora Ventures

The Wingora Ventures website is a React application built with Vite. It includes a marketing homepage, project pages, a private leads page for the team, and contact and newsletter forms backed by Supabase.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Getting started

```sh
npm install
```

Create a `.env.local` file in the project root and set the variables needed by the features you plan to use:

```dotenv
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

The contact and newsletter forms and the leads page use `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.

Start the local development server:

```sh
npm run dev
```

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

## Features and routes

- `/` — marketing homepage
- `/projects` — project listings
- `/projects/:id` — project details
- `/about` — company and team
- `/faq` — frequently asked questions
- `/leads` (also `/lead-management`) — private lead manager for the team

The contact and newsletter forms write to `contact_submissions` and `subscribed_users`.

## Leads page

`/leads` signs team members in with Supabase Auth and stores leads in the `leads` table, so every teammate sees the same list on any device. Row-level security lets only signed-in users read or change leads; the public site cannot.

To set it up in the Supabase project set by `VITE_SUPABASE_URL`:

1. Open SQL Editor, paste `supabase/migrations/20261126000000_create_leads.sql`, and run it.
2. Under Authentication > Users, add a user for each team member with "Add user" and a strong password.
3. Under Authentication > Sign In / Providers, turn off "Allow new users to sign up" so nobody else can create an account.

Leads saved by the earlier browser-only version of the page are found automatically the next time that browser signs in, with a button to move them into the shared list.

## Where contact leads are saved

Every contact form submission is inserted into the `contact_submissions` table of the Supabase project set by `VITE_SUPABASE_URL`, with the columns `name`, `email`, `phone`, `business_type`, `message`, and `submitted_at`. View leads in the Supabase dashboard under Table Editor, `contact_submissions`.

If `VITE_SUPABASE_URL` or `VITE_SUPABASE_ANON_KEY` is missing at build time, nothing is saved and visitors are asked to email instead. Set both variables in the Vercel project for every environment that serves the site, then redeploy. The table needs a row-level security policy that allows the `anon` role to insert.

## Email functions

Contact and newsletter confirmations invoke the Supabase Edge Functions `send-contact-email` and `send-subscription-email`. Deploy these functions to your Supabase project and configure the `SENDGRID_API_KEY` secret for them to send email through SendGrid.

## Deployment

Build with `npm run build` and deploy the contents of `dist/` to a static hosting provider. Configure the environment variables in your hosting provider as well. The included `vercel.json` rewrites requests to the app entry point for client-side routing.

## Security note

Vite exposes `VITE_*` variables in the browser bundle. Do not put private keys or secrets in them. Never put passwords in the code; private pages must sign in through Supabase Auth and rely on row-level security, not on checks in the browser.
