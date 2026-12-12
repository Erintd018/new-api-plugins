---
locale: zh-CN
---
# Querit for New API

Querit 是专为 AI Agent 打造的实时搜索 API。通过 New API，可根据任务选择以下接口。

- **Search · 搜看一体** — 输入问题，一次请求即可搜索网页并获取相关原文片段。开通正文权限后，还可在同一次请求中获取网页正文。
- **Contents · 读取指定网页** — 已有网址时，直接传入一个或多个 URL，批量提取网页正文，无需先搜索。

## 为什么选择 Querit？

- **全球信源覆盖与实时性** — Querit 的实时索引覆盖 50+ 个国家和地区、20+ 种语言及数千亿网页，并结合垂类专库提供专业领域的信息。
- **面向 Agent 的高效上下文** — 过滤广告和网页排版干扰，按问题提取相关原文片段，按需限制正文长度。智能体可以保留来源链接，减少无关内容占用的 Token。
- **精准可控，独立于模型** — 按站点、时间、语言和地区筛选网页，调整信源权重与排序偏好。更换大模型或扩展到多智能体协作时，可以复用同一套检索流程。

## 支持的接口

| 接口 | 模型名 | 网关路径 |
| --- | --- | --- |
| [Search](https://www.querit.ai/en/docs/reference/post) | `querit-search` | `POST /querit/v1/search` |
| [Contents](https://www.querit.ai/en/docs/reference/contents) | `querit-contents` | `POST /querit/v1/contents` |

## 配置网关

已有 New API 令牌的开发者可直接跳到「快速调用」。管理员需要使用支持同步任务和完成后结算的 New API 网关。

1. 安装并启用插件，在「渠道」中新建「任务插件」渠道，选择 Querit。
2. 当前版本仅支持直连 Querit。保留默认地址 `https://api.querit.ai`，填入 [Querit API Key](https://www.querit.ai/en/dashboard/api-keys)，无需加 `Bearer` 前缀。
3. 添加上表中的两个模型，选择可用分组并保存。分别配置两个模型的 `units` 单价，再向开发者提供网关地址和 New API 令牌。

## 快速调用

在 Bash 中把示例地址换成网关根地址，末尾不加 `/v1`。按提示输入 **New API 令牌**，然后在同一终端运行示例。

```bash
export GATEWAY_URL="https://gateway.example.com"
read -rsp "New API token: " GATEWAY_TOKEN
echo
```

### Search · AI Agent 如何分工做调研？

只传入问题 `query`，即可搜索全网并查看相关原文片段。

```bash
curl -sS "$GATEWAY_URL/querit/v1/search" \
  -H "Authorization: Bearer $GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "How do AI agents divide research tasks?"
  }'
```

### Contents · 批量读取两篇原文

将已知的网页地址直接填入 `urls`，可独立运行此示例。下面以两篇文章为例，每页最多返回 4,000 个字符的 Markdown 正文。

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

## 网关计费

管理员为两个模型分别设置 `units` 单价。如配置了固定调用费，网关会另行收取。

- **Search** 每次成功请求计 1 个单位，即使没有匹配结果。开启 `needContent` 后仍计 1 个单位，但 Querit 可能额外收取正文提取费用，定价时请考虑这部分成本。
- **Contents** 按提交的网址数预扣，按成功提取的页数结算。例如提交 5 个网址，成功 3 个，结算 3 个单位。

## 使用限制

- 通过 Search 获取网页正文（`needContent: true`）需单独申请开通。上方 Search 示例无需此权限。
- Search 每次最多返回 20 条结果。Contents 每次接受 1–10 个网址。
- 两个接口均同步返回结果，不支持流式输出或事后查询。需要保留结果时，请在客户端保存。
- 同一渠道的用户共享 Querit 账户的额度和速率限制。

## 文档与支持

[Querit 官网](https://www.querit.ai/) · [开发文档](https://www.querit.ai/en/docs/overview/about) · [定价](https://www.querit.ai/en/pricing) · [控制台](https://www.querit.ai/en/dashboard/api-keys)

如需技术支持或申请开通 Search 正文获取权限，请发送邮件至 [support@querit.ai](mailto:support@querit.ai)。
