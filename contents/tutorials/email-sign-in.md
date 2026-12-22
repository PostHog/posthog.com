---
title: How to set up email sign-in with PostHog
date: 2026-12-20
author:
  - ian-vanagas
sidebar: Docs
showTitle: true
hideAnchor: true
tags:
  - workflows
  - product analytics
seo:
  metaTitle: How to set up email sign-in with PostHog
  metaDescription: Add magic link sign-in to a Next.js app with Better Auth, send the sign-in emails with PostHog Workflows, and link each email to the person who signs in.
---

Email sign-in, where users get a link in their inbox instead of typing a password, is one of the most common ways to handle auth. It needs two things: an auth library to create the links and an email provider to send them.

PostHog can be that email provider 😉. [Workflows](/docs/workflows) sends [transactional emails](/docs/workflows/transactional) from your server with one call. You can then see who asked for a link, whether it was delivered, and what they did after signing in, all in one place.

In this tutorial, we build a Next.js app with email sign-in using Better Auth and its [magic link plugin](https://www.better-auth.com/docs/plugins/magic-link), send the sign-in emails with PostHog, and link each email to the person who signs in.

> **Using Supabase Auth?** You don't need any of this code. PostHog can [send your Supabase auth emails](/docs/workflows/transactional/supabase) for you.

## Create a Next.js app and install packages

First, create a new Next.js app. Choose the defaults when asked:

```bash
npx create-next-app@latest email-sign-in
cd email-sign-in
```

Next, install the packages we need:

- `better-auth` for the sign-in links and sessions
- `better-sqlite3` for a local database to store users and sessions
- `posthog-node` to send emails from the server
- `posthog-js` to capture events and identify users in the browser

```bash
npm install better-auth better-sqlite3 posthog-node posthog-js
npm install -D @types/better-sqlite3
```

## Create a project secret API key

Your server sends emails with a project secret API key. Unlike your project token, this key is (shockingly) secret so keep it on your server and never send it to the browser.

1. Go to [**Project secret API keys**](https://app.posthog.com/settings/project-secret-api-keys) in your project settings and click **Create project secret API key**.
2. Set **Transactional email** to **Write**.
3. Copy the key. It starts with `phs_` and you only see it once.

Now, create a `.env.local` file in the root of your app. Add your secret key, your project token and host from [your project settings](https://app.posthog.com/settings/project), and two values for Better Auth:

```bash file=.env.local
NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN=<ph_project_token>
NEXT_PUBLIC_POSTHOG_HOST=<ph_client_api_host>
POSTHOG_PROJECT_SECRET_API_KEY=phs_...
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
```

For `BETTER_AUTH_SECRET`, generate a random value with `openssl rand -base64 32`.

## Set up the PostHog clients

We use one PostHog client on the server to send emails and another in the browser to capture events and identify users.

For the server, create a `lib` folder and add a `posthog-server.ts` file to it. It creates a `posthog-node` client with your secret key:

```ts file=lib/posthog-server.ts
import { PostHog } from "posthog-node"

export const posthog = new PostHog(process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN!, {
  host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
  // The project secret API key sends email. Keep it on the server.
  secretKey: process.env.POSTHOG_PROJECT_SECRET_API_KEY,
  // This client doesn't evaluate feature flags locally, so it doesn't need to poll for them
  enableLocalEvaluation: false,
})
```

For the browser, create an `instrumentation-client.ts` file in the root of your app. Next.js runs it before your app loads:

```ts file=instrumentation-client.ts
import posthog from "posthog-js"

posthog.init(process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN!, {
  api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
  defaults: "<ph_posthog_js_defaults>",
})
```

## Write the sign-in email

The email lives in your code so you can edit, version, and review it like the rest of your app. Create an `emails` folder in `lib` with a `sign-in.ts` file that returns the subject and HTML:

```ts file=lib/emails/sign-in.ts
export function signInEmail(url: string) {
  return {
    subject: "Your sign-in link",
    html: `
      <p>Click the link below to sign in. It expires in 5 minutes.</p>
      <p><a href="${url}" data-ph-no-track>Sign in</a></p>
      <p>If you didn't ask for this email, you can ignore it.</p>
    `,
  }
}
```

The `data-ph-no-track` attribute tells PostHog to leave the link as it is so the sign-in token never goes through a tracking redirect.

## Set up Better Auth and send the email with PostHog

Better Auth's magic link plugin creates the sign-in link then calls a `sendMagicLink` function you write to send it. This is where PostHog comes in.

Create a `lib/auth.ts` file:

```ts file=lib/auth.ts
import { betterAuth } from "better-auth"
import { magicLink } from "better-auth/plugins"
import { createHash } from "node:crypto"
import Database from "better-sqlite3"
import { posthog } from "./posthog-server"
import { signInEmail } from "./emails/sign-in"

export const auth = betterAuth({
  database: new Database("./sqlite.db"),
  plugins: [
    magicLink({
      sendMagicLink: async ({ email, url, token, metadata }, ctx) => {
        // Use the user's ID if they already have an account, or the anonymous
        // ID from the browser if this is their first sign-in
        const existing = await ctx?.context.internalAdapter.findUserByEmail(email)
        const distinctId = existing?.user.id ?? metadata?.distinctId

        const { subject, html } = signInEmail(url)

        const { data, error } = await posthog.emails.send({
          to: email,
          templateKey: "sign-in-link",
          subject,
          html,
          distinctId,
          // PostHog keeps no copy of the email and doesn't rewrite its links
          sensitive: true,
          // One key per link, so a retry never sends the same link twice
          idempotencyKey: `sign-in-link-${createHash("sha256").update(token).digest("hex")}`,
        })

        if (error) {
          console.error("Sign-in email failed:", error.code)
          throw error
        }
        for (const warning of data.warnings) {
          console.warn("Sign-in email warning:", warning.message)
        }
      },
    }),
  ],
})
```

A few things are happening in the `posthog.emails.send()` call:

- **`templateKey`** names the email. PostHog groups every send with the same key so you can see all your sign-in emails and their metrics together.

- **`distinctId`** links the email to a person in PostHog. Returning users get their user ID. New users don't have one yet so we use the anonymous ID that `posthog-js` gave them. When they sign in and we [identify](/docs/product-analytics/identify) them, PostHog merges the two so the email and their sign-up end up on the same person.

- **`sensitive: true`** tells PostHog the email contains a secret which means it doesn't store the content and turns off click tracking. See [sensitive data and tracking](/docs/workflows/transactional/sensitive-data).

- **`idempotencyKey`** stops a retry from sending the same email twice. We hash the token so each link gets its own key without sending the token itself as the key.

`send()` doesn't throw an error when it fails, it returns `{ data, error }` instead. We throw the error so Better Auth returns it to the sign-in form and log any warnings, such as the one PostHog sends while you're on the [test sender](#test-your-sign-in).

Next, create the tables Better Auth needs in your SQLite database. Confirm when it asks:

```bash
npx auth@latest migrate
```

Then create a route that handles Better Auth's requests, including the sign-in link. Create `app/api/auth/[...all]/route.ts`:

```ts file=app/api/auth/[...all]/route.ts
import { auth } from "@/lib/auth"
import { toNextJsHandler } from "better-auth/next-js"

export const { POST, GET } = toNextJsHandler(auth)
```

Finally, create the Better Auth client the browser uses in `lib/auth-client.ts`:

```ts file=lib/auth-client.ts
import { createAuthClient } from "better-auth/react"
import { magicLinkClient } from "better-auth/client/plugins"

export const authClient = createAuthClient({
  plugins: [magicLinkClient()],
})
```

## Add the sign-in page

The sign-in page is a form that asks for an email and calls `authClient.signIn.magicLink()`. We also pass the user's anonymous PostHog ID in two places: as `metadata`, which Better Auth forwards to `sendMagicLink`, and in the `callbackURL` so the dashboard can still link it if the user opens the email in another browser.

Create `app/sign-in/page.tsx`:

```tsx file=app/sign-in/page.tsx
"use client"

import { useState } from "react"
import posthog from "posthog-js"
import { authClient } from "@/lib/auth-client"

export default function SignIn() {
  const [email, setEmail] = useState("")
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus("sending")
    const distinctId = posthog.get_distinct_id()
    const { error } = await authClient.signIn.magicLink({
      email,
      // Lets the dashboard link this visitor, even from another browser
      callbackURL: `/dashboard?requested_by=${encodeURIComponent(distinctId)}`,
      // Lets the server link the email to this visitor in PostHog
      metadata: { distinctId },
    })
    setStatus(error ? "error" : "sent")
  }

  if (status === "sent") {
    return <main className="p-8">Check your email for a sign-in link.</main>
  }

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold mb-4">Sign in</h1>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="border rounded px-3 py-2"
        />
        <button type="submit" disabled={status === "sending"} className="bg-black text-white rounded px-4 py-2">
          {status === "sending" ? "Sending…" : "Email me a link"}
        </button>
      </form>
      {status === "error" && <p className="text-red-600 mt-2">Something went wrong. Try again.</p>}
    </main>
  )
}
```

## Add a dashboard and identify the user

When the user clicks the link, Better Auth checks it, creates a session, and sends them to the `callbackURL`, which is `/dashboard`.

The dashboard needs three files. First, a client component that identifies the user in PostHog with their user ID. This is the ID we pass as `distinctId` the next time they sign in.

If the user requested the link in one browser and opened it in another, `identify()` only merges the browser that opened it. The component then uses [`alias()`](/docs/product-analytics/identify#alias-assigning-multiple-distinct-ids-to-the-same-user) to also link the browser that requested it, which is the ID their first email went to. Create `app/dashboard/identify.tsx`:

```tsx file=app/dashboard/identify.tsx
"use client"

import { useEffect } from "react"
import { useSearchParams } from "next/navigation"
import posthog from "posthog-js"

export function Identify({ id, email }: { id: string; email: string }) {
  const requestedBy = useSearchParams().get("requested_by")

  useEffect(() => {
    const browserId = posthog.get_distinct_id()
    posthog.identify(id, { email })
    // The link was requested in another browser, so link that visitor too
    if (requestedBy && requestedBy !== browserId && requestedBy !== id) {
      posthog.alias(requestedBy, id)
    }
  }, [id, email, requestedBy])
  return null
}
```

Second, a sign-out button that ends the session and [resets](/docs/libraries/js/usage#resetting-a-user) PostHog so the next person on this browser isn't linked to this user. If sign-out fails, it shows an error and keeps the user signed in to PostHog too. Create `app/dashboard/sign-out.tsx`:

```tsx file=app/dashboard/sign-out.tsx
"use client"

import { useState } from "react"
import posthog from "posthog-js"
import { useRouter } from "next/navigation"
import { authClient } from "@/lib/auth-client"

export function SignOut() {
  const router = useRouter()
  const [failed, setFailed] = useState(false)

  async function handleSignOut() {
    const { error } = await authClient.signOut()
    if (error) {
      setFailed(true)
      return
    }
    posthog.reset()
    router.push("/sign-in")
  }

  return (
    <>
      <button onClick={handleSignOut} className="border rounded px-4 py-2">
        Sign out
      </button>
      {failed && <p className="text-red-600 mt-2">Couldn't sign out. Try again.</p>}
    </>
  )
}
```

Third, the page itself. It reads the session on the server and sends anyone without one back to the sign-in page. Next.js 16 needs the session read inside `<Suspense>` because it depends on the request's cookies. Create `app/dashboard/page.tsx`:

```tsx file=app/dashboard/page.tsx
import { Suspense } from "react"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { Identify } from "./identify"
import { SignOut } from "./sign-out"

export default function Dashboard() {
  return (
    <main className="p-8">
      <Suspense fallback={<p>Loading…</p>}>
        <Account />
      </Suspense>
    </main>
  )
}

async function Account() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect("/sign-in")

  return (
    <>
      <Identify id={session.user.id} email={session.user.email} />
      <h1 className="text-2xl font-bold mb-4">Signed in as {session.user.email}</h1>
      <SignOut />
    </>
  )
}
```

## Test your sign-in

Run your app:

```bash
npm run dev
```

Go to `http://localhost:3000/sign-in` and enter the email you use to log in to PostHog.

![The sign-in page with an email field and an Email me a link button](https://res.cloudinary.com/dmukukwp6/image/upload/email_sign_in_form_7f090ae931.png)

Until you [verify your domain](#send-to-your-users), PostHog sends from the [test sender](/docs/workflows/email/test-sender). It only emails members of your PostHog organization so you can't email a real user by mistake. Your server logs a warning with each send.

The email comes from "your organization name via PostHog". If it isn't in your inbox, check your spam folder.

![The sign-in email sent by the PostHog test sender, with a Sign in link](https://res.cloudinary.com/dmukukwp6/image/upload/email_sign_in_test_email_dc6be04816.png)

Click the **Sign in** link in the email and you land on your dashboard, signed in.

![The dashboard after signing in, showing the signed-in email and a Sign out button](https://res.cloudinary.com/dmukukwp6/image/upload/email_sign_in_dashboard_6583a52e3d.png)

## See your sign-in emails in PostHog

In PostHog, go to [**Transactional**](https://app.posthog.com/transactional). Your `sign-in-link` email shows up after its first send.

![The Transactional emails tab in PostHog, showing the sign-in-link email marked Code and Sensitive](https://res.cloudinary.com/dmukukwp6/image/upload/email_sign_in_transactional_list_6aaaa90157.png)

Open the **Log** tab to see each send, its status, and why a send failed. For example, filter by **Failed** to find sends to people outside your organization, which have the reason **Not a verified member**. Because the email is sensitive, PostHog shows its timeline but not its content.

![The Log tab in PostHog, listing sign-in-link sends with Sent and Failed statuses](https://res.cloudinary.com/dmukukwp6/image/upload/email_sign_in_log_8f15cdcb8e.png)

Once you send from your own domain, open a send to see the person it went to and what they did before and after it. With [engagement events](/docs/workflows/email/engagement-events) on, each send also captures events like `$workflows_email_sent` and `$workflows_email_delivered` on the person, next to their `$pageview` events. That means you can build a [funnel](/docs/product-analytics/funnels) from `$workflows_email_delivered` to a `$pageview` of `/dashboard` to see how many people who get a link actually sign in.

## Send to your users

The test sender only reaches your team. To send sign-in emails to your users:

1. Go to [**Messaging** > **Channels**](https://app.posthog.com/workflows/channels), click **New channel**, and select **Email**.
2. Enter your domain, sender name, and address, such as `login@example.com`.
3. Add the DNS records PostHog shows you and wait for the sender to show as **Verified**.

See [set up your domain](/docs/workflows/domain) for the details. Your code doesn't change: once the domain is verified, sign-in emails come from your address instead of the test one.

## Further reading

- [Send emails from code](/docs/workflows/transactional/send-from-code)
- [Transactional email examples](/docs/workflows/transactional/examples), including sign-in codes and email checks
- [How to set up Next.js analytics, feature flags, and more](/tutorials/nextjs-analytics)
