---
locale: en
translations:
  zh-CN: README.zh-CN.md
---
# Querit

Search the web, then fetch selected pages for verification. Both endpoints return JSON synchronously.

## Channel setup

Use a Task Plugin channel (type 61). Bind `querit`, enter a raw [Querit API key](https://www.querit.ai/) without a Bearer prefix, and keep the base URL at `https://api.querit.ai`. Only that origin is supported. Add the models below, allow the relevant groups and set a separate unit price for each. Clients use a gateway token.

## Endpoints

| Gateway POST path | Model | Input |
| --- | --- | --- |
| `/querit/v1/search` | `querit-search` | Nonblank query, optional count (1–20), chunksPerDoc (1–3), filters, rank, sort, highlights, needContent, needMarkdown and contentMaxChars |
| `/querit/v1/contents` | `querit-contents` | 1–10 HTTP(S) URLs, optional format (markdown, text or html), extrasMeta, crawlTimeout (1–60 seconds), highlights and contentMaxChars |

Omit model or use the exact name above. Choose URLs from `results.result` and inspect `statuses` for individual page failures. See [Search](https://www.querit.ai/en/docs/reference/post) and [Contents](https://www.querit.ai/en/docs/reference/contents) for field combinations and plan limits.

## Billing

Configure usage pricing on `units`. Search reserves one unit and settles one per successful request, even for zero matches. The flat rate includes optional body text. Account for possible extra upstream charges in your price. Contents reserves one unit per submitted URL and settles only successful statuses, including zero for an entirely failed batch returned with valid statuses. A fixed per-call fee would be additional. The gateway hides upstream cost and uses its own prices independently of credits or discounts.

## Examples

```bash
curl https://gateway.example.com/querit/v1/search \
  -H "Authorization: Bearer $GATEWAY_TOKEN" -H "Content-Type: application/json" \
  -d '{"query":"New API plugin installation","count":3,"filters":{"languages":{"include":["en"]}}}'
curl https://gateway.example.com/querit/v1/contents \
  -H "Authorization: Bearer $GATEWAY_TOKEN" -H "Content-Type: application/json" \
  -d '{"urls":["https://www.querit.ai/en/docs/reference/post"],"format":"markdown","extrasMeta":true}'
```

## Limits

Use a gateway supporting native synchronous task routes with retainResult false and usage settlement on completion. Results cannot be queried later. The channel shares rate limits and allowance. Only direct vendor channels are supported. Scheduled monitors and streaming are outside this version.
