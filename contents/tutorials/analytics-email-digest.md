---
title: How to send a weekly analytics digest email
date: 2026-12-22
author:
  - ian-vanagas
sidebar: Docs
showTitle: true
hideAnchor: true
tags:
  - workflows
  - product analytics
  - sql
seo:
  metaTitle: How to send a weekly analytics digest email with PostHog
  metaDescription: Send each customer a weekly email with their own stats. Query per-customer numbers with a PostHog endpoint and send the email on a schedule with Workflows.
---

If you run a B2B2C company, it's not just you who wants to know how your product performs, it's your customers. They want to know how their forms, pages, links, and stores are doing.

A weekly digest email with their numbers is one of the simplest ways to do this, and it brings them back to your product. 

PostHog provides all three things you need to send one:

1. Capture and query customer's data.
2. Run and format that query for a specific customer weekly.
3. Send an email that shows this data. 

This is done with [endpoints](/docs/endpoints) that turn a SQL query into an API that takes the customer's ID as a variable and [workflows](/docs/workflows/automations) that run every week for each customer, calls the endpoint, and sends the results in an email.

In this tutorial, we use a form builder as the example. Each customer gets an email with last week's form views, submissions, the change from the week before, and their most viewed forms.

![The weekly stats email in an inbox showing views, submissions, the change from last week, and the top 3 forms](https://res.cloudinary.com/dmukukwp6/image/upload/analytics_email_digest_email_334a0c7b8f.png)

## Capture events with the customer's ID

The endpoint finds each customer's numbers with a property on their events so every event needs a customer ID which we call `account_id`.

In our form builder, a visitor viewing or submitting a form captures an event with the form owner's account ID:

```js
posthog.capture('form_viewed', {
  account_id: form.accountId,
  form_id: form.id,
  form_name: form.name,
})

posthog.capture('form_submitted', {
  account_id: form.accountId,
  form_id: form.id,
  form_name: form.name,
})
```

The workflow also needs to know which person to email and which account is theirs. [Identify](/docs/product-analytics/identify) your customer when they log in to your app and set `account_id` and `email` as person properties:

```js
posthog.identify(user.id, {
  email: user.email,
  name: user.name,
  account_id: user.accountId,
})
```

Use your own event and property names in the rest of this tutorial if you already capture events like these.

## Create an endpoint for one customer's stats

Next, write the query that returns one customer's numbers for the last week. Go to the [SQL editor](https://app.posthog.com/sql) and paste this query:

```sql
SELECT
    countIf(event = 'form_viewed' AND timestamp > now() - INTERVAL 7 DAY) AS views,
    countIf(event = 'form_submitted' AND timestamp > now() - INTERVAL 7 DAY) AS submissions,
    countIf(event = 'form_viewed' AND timestamp <= now() - INTERVAL 7 DAY) AS views_last_week,
    topKIf(3)(properties.form_name, event = 'form_viewed' AND timestamp > now() - INTERVAL 7 DAY) AS top_forms
FROM events
WHERE event IN ('form_viewed', 'form_submitted')
    AND properties.account_id = {variables.account_id}
    AND timestamp > now() - INTERVAL 14 DAY
```

This returns one row with four columns:

- `views` and `submissions` for the last 7 days.
- `views_last_week` for the 7 days before that so the email can show the change.
- `top_forms` for the customer's 3 most viewed forms this week.

`{variables.account_id}` is a [variable](/docs/endpoints/variables). Add it before you run the query: open **Variables**, create a variable named `account_id` with the type **String**, and give it the ID of a customer with data as its default value. Then click **Run** to check the results.

Once it looks right, click **Save as endpoint** and name it `weekly_form_stats`.

![The weekly_form_stats endpoint in PostHog showing its SQL query and one row of results](https://res.cloudinary.com/dmukukwp6/image/upload/analytics_email_digest_endpoint_3be9358795.png)

### Materialize the endpoint

Turn on **Materialization** in the endpoint's **Configuration** tab. Leave **Data freshness** at 1 day.

A materialized endpoint runs the query once a day for every account, caches the results, and responds using this cache. This matters because the workflow calls the endpoint once for every customer at about the same time, and a materialized endpoint can take 1,200 requests a minute compared to the 240 a minute or 2,400 an hour of a [standard endpoint](/docs/endpoints/rate-limits).

Materialization only works when the variable is in the query's top-level `WHERE` clause (not the subquery).

Two things change once the endpoint is materialized:

1. **The numbers can be up to a day old.** The query runs when PostHog materializes it, not when the email sends. This is fine for a weekly email.
2. **A customer with no events in the last 14 days gets no row at all** instead of a row of zeros. We use this to skip the email for quiet customers.

## Create a project secret API key

The workflow needs a key to call your endpoint.

1. Go to [**Project secret API keys**](https://app.posthog.com/settings/project-secret-api-keys) in your project settings and click **Create project secret API key**.
2. Give it the `endpoint:read` scope only.
3. Copy the key. It starts with `phs_`, and you only see it once.

A project secret API key belongs to the project rather than to you, so the workflow keeps working if you leave the team. See [project secret API keys](/docs/api/project-secret-api-keys).

## Create the workflow

Go to [Workflows](https://app.posthog.com/workflows), create a new workflow, and name it "Weekly form stats".

### Run it for every customer every week

Click the trigger step and set **Trigger type** to **Batch**. A batch trigger runs the workflow once for each person in an audience.

Click **Add condition** under **This batch will include** and pick the `account_id` person property with **is set**. Then, pick a start date and time under **Schedule** (such as next Monday at 9am) and set it to repeat every week.

![A workflow with a batch trigger whose audience is everyone with an account_id](https://res.cloudinary.com/dmukukwp6/image/upload/analytics_email_digest_batch_trigger_8545462541.png)

### Get the customer's stats

Add a **Webhook** step after the trigger and name it "Get weekly stats". Set it up like this:

- **Webhook URL:** your endpoint's run URL. Copy the **Endpoint URL** from the endpoint's page and put your PostHog host in front of it. For example: `https://us.posthog.com/api/projects/12345/endpoints/weekly_form_stats/run`.
- **Method:** `POST`.
- **JSON Body:** the account ID of the person the workflow is running for:

  ```json
  {
    "variables": {
      "account_id": "{person.properties.account_id}"
    }
  }
  ```

- **Secret headers:** add an `Authorization` header with your project secret API key as the value: `Bearer phs_...`. Secret headers are encrypted, hidden after you save, and kept out of the logs.

![The Get weekly stats webhook step calling the endpoint with the person's account_id and a secret Authorization header](https://res.cloudinary.com/dmukukwp6/image/upload/analytics_email_digest_webhook_step_749aab8a1c.png)

The endpoint answers with JSON like this:

```json
{
  "columns": ["views", "submissions", "views_last_week", "top_forms"],
  "results": [[238, 42, 175, ["Contact us", "Launch party RSVP", "Job application"]]]
}
```

Save these numbers as [variables](/docs/workflows/automations/steps#use-results-in-later-steps) to use them in the email. Open **Output variables** on the webhook step and add one mapping for each column:

| Variable | Type | Result path |
| --- | --- | --- |
| `views` | Number | `body.results[0][0]` |
| `submissions` | Number | `body.results[0][1]` |
| `views_last_week` | Number | `body.results[0][2]` |
| `top_forms` | JSON | `body.results[0][3]` |

`results[0]` is the first row, and the second number is the column. `top_forms` is saved as a list.

![Output variables on the webhook step saving views from body.results[0][0]](https://res.cloudinary.com/dmukukwp6/image/upload/analytics_email_digest_output_variables_77476a07cb.png)

### Send the email

Add an **Email** step after the webhook step and name it "Weekly stats email".

First, open **Conditions** on the step and add a condition that the `views` variable is set. The endpoint returns no row for a customer with no events in the last 14 days. This means `views` isn't set and the workflow skips the email.

Next, set who the email goes to and who it's from:

- **To:** `{{ person.properties.email }}` (the default).
- **From:** your own sender. Pick **PostHog test sender** if you haven't [set up your domain](/docs/workflows/domain) yet. It only sends to members of your PostHog organization, so it's enough to test with. See [test sender](/docs/workflows/email/test-sender).
- **Message category:** a weekly stats email is marketing, so people need to be able to unsubscribe. Create a marketing category called "Weekly stats" in [**Opt-outs**](https://app.posthog.com/workflows/opt-outs) and pick it here. See [opt-outs and categories](/docs/workflows/email/opt-outs).

Set the subject to:

```liquid
Your forms got {{ variables.views }} views this week
```

Then write the email. Variables from earlier steps use [Liquid](/docs/workflows/email/liquid) like `{{ variables.views }}`. Add a **Custom HTML** block with this:

```html
<p>Hi {{ person.properties.name | default: 'there' }},</p>
<p>Here's how your forms did in the last 7 days.</p>
<table role="presentation" cellpadding="8" style="border-collapse: collapse;">
  <tr>
    <td>Views</td>
    <td align="right"><strong>{{ variables.views }}</strong></td>
  </tr>
  <tr>
    <td>Submissions</td>
    <td align="right"><strong>{{ variables.submissions }}</strong></td>
  </tr>
</table>
{% if variables.views_last_week > 0 %}
  {% assign change = variables.views | minus: variables.views_last_week | times: 100 | divided_by: variables.views_last_week | round %}
  {% if change >= 0 %}
    <p>That's {{ change }}% more views than the week before.</p>
  {% else %}
    <p>That's {{ change | abs }}% fewer views than the week before.</p>
  {% endif %}
{% endif %}
<p>Your most viewed forms:</p>
<ol>
  {% for form in variables.top_forms %}
    <li>{{ form }}</li>
  {% endfor %}
</ol>
<p><a href="https://app.example.com/analytics">See all your stats</a></p>
<p style="font-size: 12px; color: #6b7280;"><a href="{{ unsubscribe_url }}">Unsubscribe from weekly stats</a></p>
```

A few notes on this email:

- The change from last week is worked out in Liquid. `round` turns it into a whole number because `divided_by` can return a long decimal like 35.42857142857143. It's skipped when there were no views the week before, so it never divides by zero.
- `{% for %}` loops through `top_forms` and handles customers with fewer than 3 forms.
- `{{ unsubscribe_url }}` links to the customer's [preferences page](/docs/workflows/email/unsubscribes) where they can turn off weekly stats and keep your other email.

Change `https://app.example.com/analytics` to the page in your app where customers see their stats.

## Test the workflow

Test each step on a real customer before you turn it on:

1. Click **Test** and pick a person who has an `account_id` with recent events.
2. Run the webhook step. The logs show the numbers it saved for each variable, such as 238 for `views` and 42 for `submissions`.
3. Run the email step to send the email. If you're using the test sender, pick a person whose email belongs to a member of your organization.

Also test a person whose account has no recent events. The webhook step stores no values, and the email step logs `Skipped due to filter conditions`.

Turn on **Log responses** on the webhook step to see what the endpoint sent back if it fails. A `401` or `403` means the key is wrong or doesn't have the `endpoint:read` scope. Turn **Log responses** off again once it works.

If you tested with **PostHog test sender**, switch **From** to your own domain first. Then click **Enable** when you're happy with it. The workflow runs on the schedule you set. Click **Trigger** to send it to everyone right away.

## Send to a large audience

The batch starts a run for every customer at once, and each run calls the endpoint. A materialized endpoint takes up to 1,200 requests a minute, 12,000 an hour, and 10 at the same time. Over these limits, the endpoint answers `429`.

PostHog retries a `429` up to 3 times and waits as long as the endpoint's `Retry-After` header asks. If every retry fails, the step logs `Webhook failed with status 429`. `views` isn't set and that customer doesn't get an email that week.

New projects can only send 100 emails a day, and emails over your [sending limit](/docs/workflows/reference/limits) wait in the queue.

Up to about 1,000 customers fit in one run. For more, split them into groups:

1. Give each customer a `digest_group` person property, such as a number from 1 to 5, when you identify them.
2. Add a `digest_group` condition to the audience, so each workflow reaches one group.
3. Make one workflow for each group. Schedule them at least 10 minutes apart.

To find customers who missed their email, search the workflow's **Invocations** tab for `Webhook failed`. They get next week's email as normal. To send this week's now, change the audience to their `account_id` values and click **Trigger**. Changing the audience pauses the schedule, so set the schedule again afterward.

## Further reading

- [How to set up email sign-in with PostHog](/tutorials/email-sign-in)
- [Build customer-facing analytics with endpoints](/docs/endpoints/customer-facing-analytics)
- [Show personal stats in an email](/docs/workflows/email/liquid#show-personal-stats)
