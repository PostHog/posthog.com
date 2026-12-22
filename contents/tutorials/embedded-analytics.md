---
title: How to set up embedded analytics
date: 2026-12-18
seo:
  metaTitle: How to build embedded analytics in Next.js with PostHog
  metaDescription: Build customer-facing analytics in Next.js. Capture events with PostHog, query them per customer with endpoints, and chart the results with Recharts.
author:
 - ian-vanagas
tags:
  - insights
  - product analytics
  - sql
---

If you're building a B2B2C product, *your users* might want analytics about *their users*. You can provide this with embedded analytics (AKA customer-facing analytics), events you capture and then display for them.

This tutorial shows you how to set up embedded analytics by creating a basic Next.js app with PostHog, querying analytics data with PostHog [Endpoints](/docs/endpoints), and then displaying it with Recharts. It uses one PostHog project and filters data by customer. To decide whether this setup is right for your use case, read [Project setup for embedded analytics](/docs/data/embedded-analytics-projects).

> **Note:** Endpoints turn a SQL query into a named API route. They are PostHog's recommended way to build customer-facing analytics. Compared to the [query API](/docs/api/queries), they give you variables, caching, materialization, and usage logs for each endpoint. See [Endpoints vs the query API](/docs/endpoints/endpoints-vs-query-api) for more.

## Creating a Next.js app

First, ensure [Node.js is installed](https://nodejs.org/en/download/) (version 20.9 or newer) then run the following to create a new Next.js app. The `--yes` flag uses the recommended defaults: TypeScript, Tailwind, ESLint, and the App Router.

```bash
npx create-next-app@latest embedded-analytics --yes
cd embedded-analytics
```

We’ll then update `page.tsx` to an input to select between two “teams” and a button. We’ll use this to capture data later. 

```ts
// app/page.tsx
'use client'
import { useState } from 'react'

export default function Home() {
  const [team, setTeam] = useState('blue')

  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <h1 className="text-4xl font-bold">Welcome to the app</h1>
      <select 
        value={team}
        onChange={(e) => setTeam(e.target.value)}
        className="mb-4 p-2 border rounded-md"
      >
        <option value="blue">Blue Team</option>
        <option value="red">Red Team</option>
      </select>
      <button className="bg-blue-500 text-white p-2 rounded-md hover:bg-blue-600" onClick={() => {
        console.log("clicked");
      }}>Click me</button>
      
    </div>
  );
}
```

## Setting up PostHog

To capture analytics for our app, start by installing `posthog-js`:

```bash
npm i posthog-js@1
```

Next, create a `.env.local` file at the base of your project and add your project token and host from [your project settings](https://app.posthog.com/settings/project):

```bash
# .env.local
NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN=<ph_project_token>
NEXT_PUBLIC_POSTHOG_HOST=<ph_client_api_host>
```

Afterwards, create an `instrumentation-client.ts` file at the base of your project and set up a PostHog initialization in it:

```ts
// instrumentation-client.ts
import posthog from 'posthog-js'

posthog.init(process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN!, {
  api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
  defaults: '<ph_posthog_js_defaults>',
});
```

To use it, import PostHog in `page.tsx` and capture a `home_button_clicked` event like this:

```ts
// app/page.tsx
'use client'
import { useState } from 'react'
import posthog from 'posthog-js'

export default function Home() {
  const [team, setTeam] = useState('blue')

  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <h1 className="text-4xl font-bold">Welcome to the app</h1>
      <select 
        value={team}
        onChange={(e) => setTeam(e.target.value)}
        className="mb-4 p-2 border rounded-md"
      >
        <option value="blue">Blue Team</option>
        <option value="red">Red Team</option>
      </select>
      <button className="bg-blue-500 text-white p-2 rounded-md hover:bg-blue-600" onClick={() => {
        posthog.capture('home_button_clicked', {
          team: team,
        })
      }}>Click me</button>
    </div>
  );
}
```

You can then run `npm run dev` to see the app in action. PostHog will autocapture events and clicking the button will capture a `home_button_clicked` event with a team property.

<ProductScreenshot
  imageLight="https://res.cloudinary.com/dmukukwp6/image/upload/embedded_analytics_activity_1d1a15cc2f.png"
  imageDark="https://res.cloudinary.com/dmukukwp6/image/upload/embedded_analytics_activity_1d1a15cc2f.png"
  alt="PostHog activity view with home_button_clicked events and their team property"
  classes="rounded"
/>

## Creating endpoints for our embedded analytics

Now that we have data being captured, we can set up our queries to get this data from PostHog. We’ll create two [endpoints](/docs/endpoints):

1. A trend of pageviews
2. A count of button clicks that depends on each team

An endpoint saves a SQL query in PostHog and gives it an API route your app can call.

### Creating the pageviews endpoint

Go to the [SQL editor](https://app.posthog.com/sql) in PostHog and enter a query to get pageviews for the last 7 days:

```sql
SELECT
    toDate(timestamp) AS date,
    count() AS pageviews
FROM events
WHERE
    event = '$pageview'
    AND timestamp >= now() - INTERVAL 7 DAY
GROUP BY date
ORDER BY date
```

Run it to check it returns data, then click **Save as** in the top right and choose **Endpoint**. Name it `embedded_pageviews` and click **Submit**.

### Creating the button clicks endpoint

The button clicks query is similar, but it filters by team. Instead of adding the team to the SQL string yourself, use a [variable](/docs/endpoints/variables). PostHog passes the value in safely, so a team value can't change the query.

Create a new query in the SQL editor:

```sql
SELECT count() AS clicks
FROM events
WHERE
    event = 'home_button_clicked'
    AND properties.team = {variables.team}
    AND toDate(timestamp) = today()
```

Click **Variables** above the query, then **New variable** > **String**. Name it `team` and save it. Set its value to `blue` and run the query to check it. Then click **Save as** > **Endpoint**, name it `embedded_button_clicks`, and click **Submit**.

![SQL editor Save as menu with Endpoint highlighted, for the button clicks query with the team variable](https://res.cloudinary.com/dmukukwp6/image/upload/embedded_analytics_endpoint_88f1c3f46c.png)

### Calling the endpoints from API routes

Your endpoints need an API key, so call them from your server, never from the browser. Go to [project secret API keys](https://app.posthog.com/settings/project-secret-api-keys) in your project settings, and click **Create project secret API key**. Give it a label, set **Endpoint** to **Read** (the `endpoint:read` scope), and click **Create key**. Copy the key right away, because you can't see it again. Add it to `.env.local` with your project ID and app host. You can find your project ID in the URL of your PostHog instance.

> Project secret API keys are rolling out gradually. If your project doesn't have them yet, use a [personal API key](https://app.posthog.com/settings/user-api-keys) with **Endpoint** set to **Read**, limited to this project. You can also use a [service account](/docs/api/service-accounts/overview) API key. Service accounts belong to your organization, not a person, and an organization admin or owner creates them.

```bash
# .env.local
NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN=<ph_project_token>
NEXT_PUBLIC_POSTHOG_HOST=<ph_client_api_host>
POSTHOG_PROJECT_SECRET_API_KEY=phs_your_project_secret_api_key
POSTHOG_PROJECT_ID=your_project_id
POSTHOG_APP_HOST=https://us.posthog.com
```

> If your project is in the EU, set `POSTHOG_APP_HOST` to `https://eu.posthog.com`.

These variables don't start with `NEXT_PUBLIC_`, so Next.js keeps them on the server. When you deploy, add them to your hosting provider too.

Next, we create API routes in our app to call both endpoints. In our `app` folder, we’ll create a new `api` folder, then create `pageviews` and `button-clicks` folders inside that, and then a `route.ts` file inside each of those.

In `app/api/pageviews/route.ts`, we make a request to run the `embedded_pageviews` endpoint and return its results:

```ts
// app/api/pageviews/route.ts
import { NextResponse } from 'next/server';

export async function POST() {
  const url = `${process.env.POSTHOG_APP_HOST}/api/projects/${process.env.POSTHOG_PROJECT_ID}/endpoints/embedded_pageviews/run`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.POSTHOG_PROJECT_SECRET_API_KEY}`
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        { error: `PostHog API error: ${errorText}` },
        { status: response.status }
      );
    }

    const data = await response.json();

    return NextResponse.json(data.results);
    
  } catch (error) {
    console.error('Error processing pageviews request:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

In `app/api/button-clicks/route.ts`, we’ll add a similar request to run the `embedded_button_clicks` endpoint. The difference is that it passes the team as a variable, so it gets the button clicks for that specific team.

```ts
// app/api/button-clicks/route.ts
import { NextRequest, NextResponse } from 'next/server';

const teams = ['blue', 'red'];

export async function POST(request: NextRequest) {
  const url = `${process.env.POSTHOG_APP_HOST}/api/projects/${process.env.POSTHOG_PROJECT_ID}/endpoints/embedded_button_clicks/run`;

  try {
    const { team } = await request.json();
    // In a real app, get the customer from the user's session, not the request body
    if (!teams.includes(team)) {
      return NextResponse.json({ error: 'Unknown team' }, { status: 400 });
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.POSTHOG_PROJECT_SECRET_API_KEY}`
      },
      body: JSON.stringify({
        variables: { team: team }
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        { error: `PostHog API error: ${errorText}` },
        { status: response.status }
      );
    }

    const data = await response.json();

    return NextResponse.json(data.results[0][0]);
    
  } catch (error) {
    console.error('Error processing button clicks request:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

### Triggering analytics queries

The last piece here is triggering these queries and showing the data to the frontend. 

To do this, we will create a new `analytics` folder inside the `app` directory. In it, we’ll create a `page.tsx` file. This page makes requests to both the `/api/pageviews` and `/api/button-clicks` routes and displays the returned data. 

It also formats the pageview data for use in a trend and lets people choose between `red` and `blue` team button click stats. Altogether, this looks like this:

```ts
// app/analytics/page.tsx
'use client'
import React, { useState, useEffect } from 'react';

const getPageviews = async () => {
  try {
    const res = await fetch('/api/pageviews', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      }
    })
    const response = await res.json();
    return response.map(([date, views]: [string, number]) => ({
      date,
      views
    }));
  } catch (error) {
    console.error('Error fetching pageviews:', error);
    return [];
  }
};

const getButtonClicks = async (team: string) => {
  try {
    const res = await fetch('/api/button-clicks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ team: team }),
    })
    const response = await res.json();

    return res.ok ? String(response) : response.error;
  } catch (error) {
    return String(error);
  }
};

export default function AnalyticsPage() {
  const [pageviews, setPageviews] = useState<Array<{date: string, views: number}>>([]);
  const [buttonClicks, setButtonClicks] = useState('Getting button clicks...');
  const [team, setTeam] = useState('blue');

  const changeTeam = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setTeam(e.target.value);
    setButtonClicks('Getting button clicks...');
    getButtonClicks(e.target.value).then(setButtonClicks);
  }

  useEffect(() => {
    getPageviews().then(setPageviews);
    getButtonClicks('blue').then(setButtonClicks);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-5">
      <label>Pageviews:</label>
      <div className="space-y-2">
        {Array.isArray(pageviews) ? (
          pageviews.map((day) => (
            <div key={day.date} className="flex gap-4">
              <span>{day.date}:</span>
              <span>{day.views} views</span>
            </div>
          ))
        ) : (<div>Loading...</div>)
      }
      </div>

      <select 
        value={team}
        onChange={(e) => changeTeam(e)}
        className="mb-4 p-2 border rounded-md"
      >
        <option value="blue">Blue Team</option>
        <option value="red">Red Team</option>
      </select>

      <label>Button {team} team clicks:</label>
      <label>{buttonClicks}</label>

    </div>
  );
};
```

When we run `npm run dev` again and go to `http://localhost:3000/analytics`, we’ll see our pageview and button click data from PostHog.

> Endpoints cache their results, so new events can take a while to show up. See [caching](/docs/endpoints/caching) to control how fresh the data is.

![Analytics page listing pageviews by date and the blue team's button clicks](https://res.cloudinary.com/dmukukwp6/image/upload/embedded_analytics_analytics_page_9c7a317f66.png)

Toggling between the two team’s button clicks gives you an idea of how you can segment embedded analytics for multiple teams or users. The pageviews endpoint covers your whole app. To show each customer only their own pageviews, add a customer property to every event and filter on it with a variable, like the button clicks endpoint does.

The next problem we need to solve: making the pageview data look better. We’ll set up better visuals in the next step with Recharts.

## Setting up Recharts to visualize PostHog data

The simplest way to visualize our data is with Recharts, but you could also use a library like shadcn or Tremor. To start with Recharts, install it:

```bash
npm i recharts
```

Next, in `app/analytics/page.tsx`, we’ll import the components needed for a line chart and set it up with our formatted pageview data like this:

```ts
// app/analytics/page.tsx
'use client'
import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts';

// ... existing code

export default function AnalyticsPage() {
  // ... existing code
  
  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-5">
      <label>Pageviews:</label>
      {pageviews.length > 0 && (
        <LineChart width={800} height={400} data={pageviews}>
          <Line type="monotone" dataKey="views" stroke="#8884d8" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
        </LineChart>
      )}
      {/* ... existing code */}
    </div>
  );
};
```

This creates a simple (and much nicer looking) final visualization for our pageview data.

![Recharts line chart of pageviews by date above the team selector and click count](https://res.cloudinary.com/dmukukwp6/image/upload/embedded_analytics_recharts_afb142e8b9.png)

## Materializing an endpoint to improve performance

Although these queries are simple and fast, more complex queries you add later may be slower. To improve performance and keep queries as fast as possible, you can [materialize](/docs/endpoints/materialization) an endpoint. PostHog then runs the query on a schedule and stores the results, so each request reads the stored results instead of scanning events.

We can show this off by materializing our pageviews endpoint. To do this, go to the [endpoints page](https://app.posthog.com/endpoints) in PostHog, open `embedded_pageviews`, go to the **Configuration** tab, turn on **Enable materialization**, and click **Save changes**.

![Endpoint Configuration tab with Materialization enabled turned on and a Completed status](https://res.cloudinary.com/dmukukwp6/image/upload/embedded_analytics_materialize_1f1419100f.png)

PostHog runs the first materialization right away. After that, it reruns the query on the schedule set by **Data freshness**, once a day by default.

You don't need to change your API route. It calls the same endpoint and gets the same response, but faster, which helps provide a better experience for your users. The trade-off is freshness: the results are only as new as the last materialization run.

## Further reading

- [Project setup for embedded analytics](/docs/data/embedded-analytics-projects)
- [Build customer-facing analytics with endpoints](/docs/endpoints/customer-facing-analytics)
- [How to use Recharts to visualize analytics data (with examples)](/tutorials/recharts)
- [How to use React Charts to visualize analytics data (with examples)](/tutorials/react-charts)
- [The basics of SQL for analytics](/product-engineers/sql-for-analytics)
