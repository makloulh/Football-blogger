# Football Auto-Blogger (n8n)

An n8n-based pipeline that turns trending football topics and live data into
WordPress drafts. Three workflows, all sharing the same WordPress "Create Post"
node config, varying only by category/content source.

| Workflow | Trigger | Source | Publishes |
|---|---|---|---|
| Trending editorial | Daily | RSS / news API → LLM (`prompts/system-prompt.md`) | 1 article (draft) |
| Standings | Daily | API-Football → `n8n/code-nodes/standings-table.js` | Table per league |
| Results roundup | After matchdays | API-Football → `n8n/code-nodes/results-roundup.js` | Roundup post |

## Layout

- `prompts/system-prompt.md` — system prompt for the LLM node that selects a
  trending topic and writes an original SEO-ready article as JSON.
- `prompts/recap-prompt.md` — optional system prompt for adding LLM narrative
  around deterministically-built standings/results data (never lets the model
  invent scores).
- `n8n/code-nodes/parse-llm-output.js` — Code node placed right after the LLM
  node; safely parses the JSON output, strips stray code fences, and handles
  the `skip` case.
- `n8n/code-nodes/standings-table.js` — Code node that builds a WordPress-ready
  standings table directly from API-Football data, no LLM involved.
- `n8n/code-nodes/results-roundup.js` — Code node that builds a results
  roundup grouped by league, no LLM involved.

## Design principle

Never ask the LLM for scores, standings, or stats — pull those from a football
data API (e.g. [API-Football](https://www.api-football.com/) or
[football-data.org](https://www.football-data.org/)) and render them
deterministically. The model is only used for narrative/editorial writing, and
only ever sees data it's told not to alter.

## Wiring it up in n8n

1. **Trigger** — Schedule node (e.g. daily 08:00).
2. **Fetch trending** — RSS Read / HTTP Request / news API node → produces the
   candidate list.
3. **Aggregate** — combine items into the `trending_items` array.
4. **LLM node** — paste `prompts/system-prompt.md`; map the array into the
   variable.
5. **Code node** — `n8n/code-nodes/parse-llm-output.js` to safely parse the
   LLM's JSON output.
6. **(Optional) Featured image** — use `featured_image.search_query` to pull
   an image (Pexels/Unsplash API), upload via the WordPress media endpoint,
   capture the media ID.
7. **WordPress node — Create Post** — map `title`, `content`, `excerpt`,
   `slug`, `categories`, `tags`, `status`, and the featured media ID.

For standings/results workflows, swap steps 4–5 for the relevant Code node in
`n8n/code-nodes/` and feed it directly into the WordPress node.

> Tip: keep a small store (Google Sheet / DB) of already-published slugs and
> pass recent ones into the prompt so the model avoids repeating topics.

> Mind the free-tier API request cap: fetch standings once a day, results once
> or twice a day, and loop leagues inside one workflow rather than running one
> workflow per league.
