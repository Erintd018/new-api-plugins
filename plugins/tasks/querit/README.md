---
locale: en
translations:
  zh-CN: README.zh-CN.md
---
# Querit for New API

Querit is a real-time search API for AI agents. Choose an endpoint based on what you already have.

- **Search · Search and read in one request** — Start with a question to find web pages and read relevant passages. With full-text access enabled, you can also request page text in the same call.
- **Contents · Read specific pages** — Already have the URLs? Pass one or more directly to Contents to extract page text without a search.

## Why Querit?

- **Global Coverage & Freshness** — Querit combines a real-time index of hundreds of billions of web pages across 50+ countries and regions and 20+ languages with specialized databases for domain-specific research.
- **Agent-Ready, Token Efficiency** — Keep ads and page layout out of the model’s context. Extract passages that match the question, limit the length of each page, and retain source links for verification.
- **Steerable, Model-Agnostic Search** — Filter by domain, date, language, and region. Adjust source weights and ranking preferences, then reuse the same retrieval workflow across models and multi-agent systems.

## Supported APIs

| API | Model | Gateway endpoint |
| --- | --- | --- |
| [Search](https://www.querit.ai/en/docs/reference/post) | `querit-search` | `POST /querit/v1/search` |
| [Contents](https://www.querit.ai/en/docs/reference/contents) | `querit-contents` | `POST /querit/v1/contents` |

## Gateway configuration

If you have a New API token, skip to Quick start. Administrators need a New API gateway that supports synchronous tasks and usage settlement on completion.

1. Install and enable the plugin. Under Channels, add a Task Plugin channel and select Querit.
2. This version connects directly to Querit only. Keep the default base URL `https://api.querit.ai`. Enter your [Querit API key](https://www.querit.ai/en/dashboard/api-keys) without the `Bearer` prefix.
3. Add both models above, select the groups that can use them, and save. Set a price for `units` for each model. Give developers the gateway URL and a New API token.

## Quick start

In Bash, replace the example URL with your gateway root, omitting the trailing `/v1`. Enter your **New API token** when prompted. Run the examples in the same terminal.

```bash
export GATEWAY_URL="https://gateway.example.com"
read -rsp "New API token: " GATEWAY_TOKEN
echo
```

### Search · How do AI agents divide research tasks?

Send just the `query` to search the web and read relevant passages.

```bash
curl -sS "$GATEWAY_URL/querit/v1/search" \
  -H "Authorization: Bearer $GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "How do AI agents divide research tasks?"
  }'
```

### Contents · Read two articles in one request

Pass known page addresses directly in `urls`. You can run this example on its own. This example retrieves two articles as Markdown, capped at 4,000 characters per page.

```bash
curl -sS "$GATEWAY_URL/querit/v1/contents" \
  -H "Authorization: Bearer $GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "urls": [
      "https://www.anthropic.com/research/building-effective-agents",
      "https://www.anthropic.com/research/multi-agent-research-system"
    ],
    "format": "markdown",
    "contentMaxChars": 4000
  }'
```

## Gateway billing

Set a separate price for `units` on each model. Any configured fixed fee applies in addition to usage charges.

- **Search** counts one unit per successful request, even with zero matches. Enabling `needContent` still counts as one gateway unit, but Querit may charge separately for page extraction. Factor this cost into your search price.
- **Contents** reserves one unit per submitted URL and settles one unit per successfully fetched page. If three of five pages succeed, the gateway bills three units.

## Limitations

- Full-text retrieval through Search (`needContent: true`) requires separate approval. The Search example above works without this permission.
- Search returns up to 20 results per request. Contents accepts 1–10 URLs per request.
- Both endpoints return results synchronously. Streaming and later retrieval are unavailable. Save results in your client if you need them again.
- Users on the same channel share the Querit account’s quota and rate limits.

## Resources & Support

[Querit](https://www.querit.ai/) · [Documentation](https://www.querit.ai/en/docs/overview/about) · [Pricing](https://www.querit.ai/en/pricing) · [Dashboard](https://www.querit.ai/en/dashboard/api-keys)

For technical support or to request full-text access for Search, please email [support@querit.ai](mailto:support@querit.ai).
