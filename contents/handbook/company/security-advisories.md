---
title: Security advisories
sidebar: Handbook
showTitle: true
---

This page contains security advisories and Common Vulnerabilities and Exposures (CVEs) related to PostHog. We maintain this page to ensure transparency and help our users stay informed about any security issues that may impact them. In the event that a security incident leads to a confirmed exposure or requires action from users we will always contact users proactively. 

For coverage of other, [non-security incidents](/handbook/engineering/operations/incidents), please check [our status page](https://status.posthog.com/). 

## Our approach to security advisories

At PostHog, we take security seriously. We don't treat it as a checkbox, but rather as a core part of our decision making. We have a robust security program that includes:

- Regular security audits, architecture reviews, and penetration testing
- Automated code and infrastructure as code (IaC) linting
- Responsible disclosure program
- Proactive vulnerability monitoring
- Transparent communication with our community

For more information about our security practices, see our [main security page](/handbook/company/security).

## Reporting security issues

Security vulnerabilities and other security related findings can be reported via our [vulnerability disclosure program](https://bugcrowd.com/engagements/posthog-vdp-pro) or by emailing [security-reports@posthog.com](mailto:security-reports@posthog.com). Valid findings will be rewarded with PostHog swag.

## Updating this page

PRs to this page which update advisories or CVEs should only occur as part of an incident and should follow all [our usual processes for an incident](/handbook/engineering/operations/incidents). If you need to issue an advisory or CVE and an incident is _not_ declared, you should declare one. 

Declaring an incident will ensure that there is good internal visibility and that members of relevant teams, including our <SmallTeam slug="support">Support team</SmallTeam>, are aware. Once an advisory is posted to this page, you should also update other teams by posting in the <PrivateLink url="https://posthog.slack.com/archives/C0351B1DMUY">#tell-posthog-anything</PrivateLink> Slack channel.

## Security best practices

Security is everyone's responsibility, so we encourage all our users and staff to follow some basic best practices within their own organizations.

- **Use PostHog Cloud** - [We sunset K8s deployments long ago](/blog/sunsetting-helm-support-posthog) and our OSS version isn't suitable for use at scale. Use PostHog Cloud to ensure you benefit from the latest security updates.
- **Use strong authentication** - Always enable multi-factor authentication, strong passwords, and SSO where available. PostHog supports all of these. 
- **Monitor access** - Regularly review who has access to your PostHog data and follow the principle of least privilege by only giving access to things people _actually_ need. 

We will always proactively reach out to affected users in the event of an advisory requiring attention or action. However, if you'd like to stay updated about future incidents or advisories, please [subscribe to our status page](https://status.posthog.com/). If you want to drink updates from the firehose, you can also follow our [GitHub repos](https://github.com/PostHog/posthog) for real-time updates about everything we do, as we're committed to working in the open wherever possible. 

## Current advisories

<details id="PSA-2026-00003" open>
  <summary>December 11, 2026 / PSA-2026-00003 <AdvisoryAnchor id="PSA-2026-00003" /></summary>

  <p><strong>Date:</strong> December 11, 2026<br />
  <strong>Advisory:</strong> PSA-2026-00003<br />
  <strong>Severity:</strong> Critical<br />
  <strong>Status:</strong> Fixed</p>

  <p><strong>We emailed every affected user directly. If we emailed you, follow the steps in that email. Read <a href="/blog/posthog-attack-dec-2026">the full write-up</a></strong> for more information.</p>

  <h4>Description</h4>
  <p>Between December 6 and December 8, 2026, an attacker chained several vulnerabilities in PostHog, starting with a bug in our MCP server, to get into our internal systems. They searched those systems for secrets, mostly third-party AI provider keys that were sent to PostHog in plain text, such as in LLM traces, AI chats, and SQL queries.</p>

  <h4>Affected users</h4>
  <ul>
    <li>The attacker took <strong>329 third-party AI provider keys</strong> from plain-text data. We worked with each provider to revoke them.</li>
    <li>The attacker viewed <strong>names and email addresses for 321 customers</strong> with elevated account access.</li>
    <li>In total, this affected fewer than 0.5% of organizations that use PostHog.</li>
    <li>We have no evidence that the attacker downloaded any customer's analytics events, session recordings, or other product data.</li>
  </ul>

  <h4>Resolution</h4>
  <ul>
    <li>We fixed every bug we know the attacker used, signed everyone out of PostHog in the US and the EU, revoked connected app tokens, and rotated our internal secrets.</li>
    <li>We emailed everyone who must take action, including owners and admins of organizations that saved AI provider keys in AI Observability settings. We can't revoke these keys ourselves.</li>
    <li>Everyone should examine their personal API keys, organization members, and connected services, and never put a secret in a prompt, an event, or a trace. See <a href="/blog/posthog-attack-dec-2026#what-you-should-do">what you should do</a> for details.</li>
  </ul>

  <h4>Timeline</h4>
  <ul>
    <li><strong>First successful request by the attacker:</strong> December 6, 2026, 19:35 UTC</li>
    <li><strong>Last successful request by the attacker:</strong> December 8, 2026, 05:56 UTC</li>
    <li><strong>Attack routes closed and all users signed out:</strong> December 8, 2026</li>
    <li><strong>Disclosed:</strong> December 11, 2026</li>
  </ul>

  <p>The <a href="/blog/posthog-attack-dec-2026">blog post</a> has the full timeline, what data was exposed, and what we're changing next.</p>

</details>

## Past advisories

<details id="PSA-2026-00002">
  <summary>August 21, 2026 / PSA-2026-00002 <AdvisoryAnchor id="PSA-2026-00002" /></summary>

  <p><strong>Date:</strong> August 21, 2026<br />
  <strong>Advisory:</strong> PSA-2026-00002<br />
  <strong>Severity:</strong> High<br />
  <strong>Status:</strong> Fixed</p>

  <p><strong>6 customers were affected and we contacted them directly. If you run a self-hosted <code>nginx</code> (or <code>nginx</code>-family) reverse proxy in front of PostHog, update its configuration as described under Resolution.</strong></p>

  <p>A security researcher found that some customer-hosted reverse proxies were sending PostHog traffic to IP addresses that PostHog no longer used. As some proxies didn't verify the upstream server TLS certificate, whoever hosted an HTTPs server on released IP addresses could read the traffic. The researcher was able to hold a few of those IPs, recorded the traffic that arrived, and reported it to us. We identified 6 affected customers from the recorded data and contacted them. To prevent such cases, we hardened our load balancers with a fixed IP address range, and we updated our reverse proxy documentation to have more secure configurations.</p>

  <h4>Description</h4>
  <p>Some customers send events to PostHog through a reverse proxy that runs on their own domain. A common setup is an <code>nginx</code> (or <code>nginx</code>-family) server with a <code>proxy_pass</code> directive that points to <code>us.i.posthog.com</code> or <code>eu.i.posthog.com</code>.</p>
  <p>Events ingestion hosts (<code>us.i.posthog.com</code> and <code>eu.i.posthog.com</code>) resolve to AWS Application Load Balancers (ALBs), which use public IPv4 addresses from a pool that AWS shares between all its customers. As ALB nodes rotate over time, AWS returns its IP address to the shared pool, and another AWS customer can receive it (using an EC2 for example).</p>
  <p>Two default behaviors of <code>nginx</code> turned this normal rotation into a security problem:</p>
  <ol>
    <li>When <code>proxy_pass</code> contains a hostname, <code>nginx</code> resolves that hostname once, at startup and it keeps using the same IP address until it restarts or reloads. A proxy that ran for a long time could send traffic to an IP address that PostHog had released.</li>
    <li><code>nginx</code> does not verify the upstream TLS certificate by default (<code>proxy_ssl_verify off</code>).</li>
  </ol>
  <p>An attacker can launch EC2 instances in the same AWS region until they receive a former ALB address, serve HTTPS on port 443 with a self-signed certificate, and log every request that arrives. If stale proxies keep sending events to that server, the attacker can read the traffic.</p>
  <p>The researcher did this a few times between July 11 and August 4, 2026, with released EU ALBs addresses, for about one hour each time. They forwarded each request to PostHog and returned our real response, so neither the customer nor PostHog saw anything unusual.</p>


  <h4>Affected users</h4>
  <ul>
    <li>We identified <strong>6 affected customers</strong> from the traffic the researcher recorded and shared with us. All 6 are on <strong>EU Cloud</strong>. We contacted them directly.</li>
    <li>Only customers who run a self-hosted reverse proxy that both caches DNS and does not verify the upstream TLS certificate are exposed. This is the default for <code>nginx</code>, ingress-nginx, and tools built on them, including our Railway template.</li>
    <li>Customers who send traffic to PostHog directly from our SDKs are not affected. Browsers and our SDKs re-resolve DNS and verify TLS certificates.</li>
    <li>Customers using our <a href="/docs/advanced/proxy#set-up-managed-reverse-proxy">managed reverse proxy</a> were not affected by this.</li>
  </ul>

  <h4>Resolution</h4>
  <ul>
    <li>We moved the load balancers behind event ingestion hosts to a fixed IP address pool. Addresses we release return to our pool, not to the shared AWS pool, so no other AWS customer can receive them. This removes the attack vector for every proxy, including ones that are never updated.</li>
    <li><strong>Your proxy will stop working if it cached an old address.</strong> As load balancer addresses have changed, a proxy that resolved our hostname at startup will get connection errors until you reload or restart it. This is the safe failure mode. Reload or restart your proxy if you see errors, and apply the configuration below so that it does not happen again.</li>
    <li>We updated our <a href="/docs/advanced/proxy/nginx">nginx</a> and <a href="/docs/advanced/proxy/kubernetes-ingress-controller">Kubernetes</a> reverse proxy guides and our <a href="/docs/advanced/proxy/railway">Railway</a> template. The new default configuration verifies the upstream TLS certificate and re-resolves our hostname on a short schedule.</li>
    <li><strong>If you run an <code>nginx</code>-family reverse proxy, update it now.</strong> At minimum:
      <ul>
        <li>Enable upstream certificate verification (<code>proxy_ssl_verify on</code>, <code>proxy_ssl_server_name on</code>, and a <code>proxy_ssl_trusted_certificate</code>).</li>
        <li>Use a <code>resolver</code> with a short <code>valid</code> time, and put the upstream hostname in a variable so <code>nginx</code> re-resolves it instead of caching it at startup.</li>
      </ul>
      See the updated guides for a complete configuration.
    </li>
  </ul>

  <h4>What we learned</h4>
  <ul>
    <li>Configuration snippets that we provide customers must have secure defaults, and we should better understand security aspects that are involved - along with reviewing them regularly. This research had put multiple pieces together, but we should have figured that out before someone pointed it out to us.</li>
    <li>We should avoid using AWS shared IP pool for highly-important workloads such as event ingestion. TLS verification will prevent most attack vectors on released IPs, but we should have accounted for traffic that would not verify it.</li>
    <li>The report waited too long in bug bounty triage before it reached our team. We'll improve this.</li>
  </ul>

  <h4>Timeline</h4>
  <ul>
    <li><strong>First capture by the researcher, and report submitted to our bug bounty program:</strong> July 11, 2026</li>
    <li><strong>Further captures by the researcher:</strong> July 17, July 22 and August 4, 2026</li>
    <li><strong>Report forwarded to PostHog:</strong> August 18, 2026</li>
    <li><strong>Root cause confirmed and fix agreed:</strong> August 18, 2026</li>
    <li><strong>Reverse proxy documentation published:</strong> August 18, 2026</li>
    <li><strong>EU load balancers moved to a PostHog-owned IP pool:</strong> August 19, 2026</li>
    <li><strong>US load balancers moved to a PostHog-owned IP pool:</strong> August 20, 2026</li>
    <li><strong>Affected customers contacted:</strong> August 20, 2026</li>
    <li><strong>Disclosed:</strong> August 21, 2026</li>
  </ul>

</details>

<details id="PSA-2026-00001">
  <summary>June 2, 2026 / PSA-2026-00001 <AdvisoryAnchor id="PSA-2026-00001" /></summary>

  <p><strong>Date:</strong> June 2, 2026<br />
  <strong>Advisory:</strong> PSA-2026-00001<br />
  <strong>Severity:</strong> Critical<br />
  <strong>Status:</strong> Resolved</p>

  <p><strong>No customer data was accessed and no action is required.</strong> Our investigation using AWS CloudTrail and Wiz, together with the researchers' confirmation, found that no customer data was viewed, accessed, or modified, and no customer accounts were affected. The incident exposed our internal production credentials, not customer data, to security researchers and we have rotated those credentials as a precaution.</p>

  <h4>Description</h4>
  <p>A security researcher exploited a known vulnerability (<a href="https://www.cve.org/CVERecord?id=CVE-2026-7899">CVE-2026-7899</a>) in an outdated version of Chromium that we ran via Playwright to generate heatmaps. This Chromium instance ran without a sandbox, which was a legacy configuration we had planned to change but had not yet enabled. The combination of the outdated version and the missing sandbox allowed the researcher to gain a shell on the Kubernetes pod and read credentials stored in the pod's environment variables.</p>
  <p>We were alerted when one of the researchers stored the extracted secrets in a private GitHub gist, triggering GitHub's secret-scanning notifications to the affected providers, including AWS. Based on the researchers' confirmation and our own investigation via AWS CloudTrail and Wiz, no customer data was accessed and the vulnerability was not exploited by anyone other than the researchers. The researchers confirmed that their last access to our environment occurred before we began rotating credentials.</p>

  <h4>Affected users</h4>
  <ul>
    <li><strong>No customer data was affected.</strong> No customer data was accessed, viewed, or modified, and no customer accounts were compromised. This was confirmed by our investigation using AWS CloudTrail and Wiz, and by the researchers.</li>
    <li><strong>No customer action is required.</strong> We rotated the most critical credentials immediately, and are completing rotation of the remainder as a precaution.</li>
    <li>This affected our <strong>US Cloud</strong> environment only. EU Cloud was not affected.</li>
    <li>The exposure was platform-wide in scope (credentials available to the affected workload), not limited to a specific product.</li>
  </ul>

  <h4>Resolution</h4>
  <ul>
    <li>We immediately began rotating production credentials, starting with the most critical (including AWS).</li>
    <li>We updated Playwright and Chromium to the latest version.</li>
    <li>We have begun moving heatmap generation and other uses of Chromium to an external service so that we no longer run Chromium in our own containers.</li>
    <li>We are exploring additional container hardening, including removing the shell from these containers entirely.</li>
  </ul>

  <h4>What we learned</h4>
  <ul>
    <li>A sandbox would have contained the exploit to the browser process rather than letting it reach the pod and its secrets. We should have closed that known gap sooner.</li>
    <li>Our initial status update was slower than it should have been because the incident began on a Friday evening, when fewer responders were immediately available. We also lacked a playbook for this specific incident type.</li>
    <li>Reducing the number of static, long-lived secrets limits the impact of any future exposure. We already use short-lived, automatically-rotated credentials (such as OIDC and IRSA) wherever we can, but many third-party services still only support static API keys. We'd like to see the industry move further toward short-lived credentials.</li>
    <li>Rotating our secrets is slower and more manual than it should be. We need better documentation of where each secret originates and who is able to rotate it.</li>
    <li>We need better tooling to propagate rotated secrets into running workloads and trigger a redeploy independently of a normal release, so rotation isn't gated on the deploy process.</li>
    <li>Automated secret-scanning notifications from our cloud providers were an effective backstop that alerted us quickly.</li>
  </ul>

  <h4>Timeline</h4>
  <ul>
    <li><strong>Secret-scanning alert received:</strong> May 29, 2026, 23:55 UTC</li>
    <li><strong>Incident declared:</strong> May 30, 2026, 00:08 UTC</li>
    <li><strong>Outreach to researcher:</strong> May 30, 2026, 00:16 UTC</li>
    <li><strong>Began rotating credentials:</strong> May 30, 2026, 00:24 UTC</li>
    <li><strong>Initial status page update published:</strong> May 30, 2026, 01:04 UTC</li>
    <li><strong>Researcher confirmed exploit path:</strong> May 30, 2026, 01:37 UTC</li>
    <li><strong>Initial fix deployed (Chromium/Playwright update):</strong> May 30, 2026, 02:40 UTC</li>
  </ul>

</details>

<details id="PSA-2025-00002">
  <summary>November 26, 2025 / PSA-2025-00002 <AdvisoryAnchor id="PSA-2025-00002" /></summary>

  <p><strong>Date:</strong> November 26, 2025<br />
  <strong>Advisory:</strong> PSA-2025-00002<br />
  <strong>Severity:</strong> Critical<br />
  <strong>Status:</strong> Resolved</p>

  <p><strong>If you installed one of the affected npm package versions, follow the steps in <a href="/blog/nov-24-shai-hulud-attack-post-mortem#what-should-you-do">what should you do</a>. Read <a href="/blog/nov-24-shai-hulud-attack-post-mortem">the full post-mortem</a></strong> for more information.</p>

  <h4>Description</h4>
  <p>On November 24, 2025, an attacker used a stolen PostHog npm token to publish malicious versions of some of our JavaScript SDKs and packages. These versions contained the <a href="https://www.wiz.io/blog/shai-hulud-2-0-ongoing-supply-chain-attack">Shai-Hulud 2.0</a> self-replicating worm. Its <code>preinstall</code> script searched the install environment for credentials, published them to a new public GitHub repository, and used any npm credentials it found to publish more malicious packages.</p>
  <p>The attacker got the npm token through a GitHub Actions workflow that used the <code>pull_request_target</code> trigger and ran a script from the pull request head. A pull request from a fork changed this script to send the workflow secrets to the attacker, which included a bot GitHub Personal Access Token with broad write access. The attacker then used this token to run a modified workflow that sent all our GitHub Actions secrets to them, including the npm token.</p>

  <h4>Affected users</h4>
  <ul>
    <li>Users who installed an affected npm package version were affected. The most used affected versions are:
      <ul>
        <li><code>posthog-node</code> 4.18.1, 5.11.3, and 5.13.3</li>
        <li><code>posthog-js</code> 1.297.3</li>
        <li><code>posthog-react-native</code> 4.11.1 and 4.12.5</li>
        <li><code>@posthog/core</code> 1.5.6</li>
        <li><code>@posthog/nextjs-config</code> 1.5.1</li>
        <li><code>@posthog/nuxt</code> 1.2.9</li>
        <li><code>@posthog/nextjs</code> 0.0.3</li>
        <li><code>@posthog/wizard</code> 1.18.1</li>
        <li><code>posthog-docusaurus</code> 2.0.6</li>
        <li><code>posthog-react-native-session-replay</code> 1.2.2</li>
        <li><code>@posthog/agent</code> 1.24.1</li>
        <li><code>@posthog/ai</code> 7.1.2</li>
        <li><code>@posthog/cli</code> 0.5.15</li>
      </ul>
    </li>
    <li>This list is not complete. The attacker also published malicious versions of other, less used packages in the <code>@posthog</code> npm scope and of <code>posthog-plugin-hello-world</code>.</li>
    <li>The malicious code ran on the machines that installed these packages, such as development machines, CI runners, and build servers. It did not run in the browsers of your users.</li>
    <li>Users who load PostHog with the <code>script</code> snippet were not affected.</li>
    <li>SDKs that we do not publish to npm were not affected.</li>
  </ul>

  <h4>Resolution</h4>
  <ul>
    <li>We deleted the malicious package versions from npm, revoked the tokens the attacker used, and rotated all credentials that could have been exposed.</li>
    <li>The latest versions of all our packages, published after we found the attack, are known-good.</li>
    <li>If you installed an affected version, look for the malicious files, check your npm logs, delete cached dependencies, pin to a known-good version, and rotate any credentials on the affected machines. See <a href="/blog/nov-24-shai-hulud-attack-post-mortem#what-should-you-do">what should you do</a> for the commands.</li>
    <li>We moved our package releases to the npm trusted publisher model and changed to pnpm 10 to disable install scripts and use <code>minimumReleaseAge</code>.</li>
    <li>Changes to workflow files now need a review from a member of our <SmallTeam slug="security">security team</SmallTeam>.</li>
  </ul>

  <h4>What we learned</h4>
  <ul>
    <li><code>pull_request_target</code> only makes sure the workflow definition comes from the target branch. The checkout step controls which code runs. A workflow that checks out the pull request head and runs code from it lets the pull request author run code with the workflow secrets.</li>
    <li>A static analysis tool flagged this workflow change before we merged it, but we dismissed the alert because we thought our usage was safe. Alerts about workflow security need review by the security team.</li>
    <li>Long-lived tokens with broad permissions increase the impact of a leak. We now use trusted publishing for releases and reworked how we manage GitHub secrets so that we can rotate them faster.</li>
    <li>Setting <code>minimumReleaseAge</code> in your package manager gives researchers and maintainers time to remove malicious packages before you install them.</li>
  </ul>

  <h4>Timeline</h4>
  <ul>
    <li><strong>Vulnerable workflow change merged:</strong> September 11, 2025</li>
    <li><strong>Attacker pull request stole the bot token:</strong> November 18, 2025</li>
    <li><strong>Attacker workflow run stole the GitHub Actions secrets:</strong> November 23, 2025, 15:45 UTC</li>
    <li><strong>Malicious packages published to npm:</strong> November 24, 2025, 04:11 UTC</li>
    <li><strong>Malicious packages deleted and tokens revoked:</strong> November 24, 2025, 09:30 UTC</li>
    <li><strong>Disclosed:</strong> November 26, 2025</li>
  </ul>

</details>

<details id="PSA-2025-00001">
  <summary>August 15, 2025 / PSA-2025-00001 <AdvisoryAnchor id="PSA-2025-00001" /></summary>

  <p><strong>Date:</strong> August 15, 2025<br />
  <strong>Advisory:</strong> PSA-2025-00001<br />
  <strong>Severity:</strong> Medium<br />
  <strong>Status:</strong> Resolved</p>

  <h4>Description</h4>
  <p>An overly permissive table was available in the SQL editor that allowed users to see queries performed by other users in unrelated teams. The results of those queries were <em>not</em> accessible, but the queries themselves were visible.</p>

  <h4>Affected users</h4>
  <ul>
    <li>Our logs confirm that this feature was never used in our EU cloud.</li>
    <li>Our historical query log for the US cloud only contains data going back to July 3, 2025, and we can confirm the feature was not used during that period.</li>
    <li>We do not have query logs between December 12, 2024, and July 2, 2025. While we cannot fully confirm usage during this window, we believe it is very unlikely the feature was used in our US cloud, as it was never advertised.</li>
  </ul>

  <h4>Resolution</h4>
  <p>Once discovered, we immediately removed the ability to query this table. We then reintroduced the feature with queries properly scoped to each user’s team.</p>

  <h4>What we learned</h4>
  <ul>
    <li>We have a logic guard to ensure that all queries contain a properly authorized <code>team_id</code> when the queried table includes a <code>team_id</code> field.</li>
    <li>This logic did not help in this case because the query log table did not contain a <code>team_id</code> field.</li>
    <li>We have since added a <code>team_id</code> field to this table and audited all other tables to verify that they contain a <code>team_id</code> field where appropriate.</li>
    <li>Going forward, we will introduce automated tests to ensure that all new tables also include a <code>team_id</code> field.</li>
    <li>Our historical query log contains a longer dataset in the EU cloud simply because it was deployed there first. Going forward, our US cloud logs will continue to accumulate historical data for future incident response.</li>
  </ul>

  <h4>Timeline</h4>
  <ul>
    <li><strong>Vulnerable code shipped:</strong> December 12, 2024, 14:45 UTC</li>
    <li><strong>Discovered:</strong> August 13, 2025, 11:32 UTC</li>
    <li><strong>Reported:</strong> August 13, 2025, 11:39 UTC</li>
    <li><strong>Fixed:</strong> August 13, 2025, 12:33 UTC</li>
    <li><strong>Disclosed:</strong> August 15, 2025, 09:00 UTC</li>
  </ul>

</details>

### Advisory template

Use the advisory code as the `<details>` `id` (and the matching `<AdvisoryAnchor>` `id`) so it can be linked directly. Linking to the anchor (e.g. `/handbook/company/security-advisories#PSA-2025-XXXXX`) auto-expands the advisory.

```
<details id="PSA-2025-XXXXX">
  <summary>August 15, 2025 / PSA-2025-XXXXX <AdvisoryAnchor id="PSA-2025-XXXXX" /></summary>

  <p><strong>Date:</strong> August 15, 2025<br />
  <strong>Advisory:</strong> PSA-2025-XXXXX<br />
  <strong>Severity:</strong> Low / Medium / Critical<br />
  <strong>Status:</strong>Reported / Fixed / Resolved</p>

  <h4>Description</h4>
  <p>Brief description of the vulnerability and its potential impact.</p>

  <h4>Affected users</h4>
  <ul>
    <li>Confirm if the advisory is limited to specific products.</li>
    <li>Confirm if the advisory is limited to either US or EU customers, or both</li>
  </ul>

  <h4>Resolution</h4>
  <p>Where possible, add a link to a PR. Be clear on any next steps.</p>

  <h4>What we learned</h4>
    <p>If there's a lesson we took to prevent this happening again, document it briefly.</p>

  <h4>Timeline</h4>
  <ul>
    <li><strong>Vulnerable code shipped:</strong> January 10, 2024, 00:00 UTC</li>
    <li><strong>Discovered:</strong> January 10, 2024, 00:00 UTC</li>
    <li><strong>Reported:</strong> January 10, 2024, 00:00 UTC</li>
    <li><strong>Fixed:</strong> January 10, 2024, 00:00 UTC</li>
    <li><strong>Disclosed:</strong> January 10, 2024, 00:00 UTC</li>
  </ul>

</details>
```



