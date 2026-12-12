---
locale: zh-CN
---
# Querit

先搜索，再选择网页读取正文并核验。两个接口均在同一次请求中返回 JSON。

## 渠道设置

创建任务插件渠道（类型 61），绑定 `querit`。填入不含 Bearer 前缀的 [Querit API 密钥](https://www.querit.ai/)。仅支持默认地址 `https://api.querit.ai`。添加下表中的模型，开放对应分组并分别设置单价。客户端使用网关令牌。

## 接口

| 网关 POST 路径 | 模型 | 输入 |
| --- | --- | --- |
| `/querit/v1/search` | `querit-search` | query 必须非空，可选 count（1–20）、chunksPerDoc（1–3）、filters、rank、sort、highlights、needContent、needMarkdown、contentMaxChars |
| `/querit/v1/contents` | `querit-contents` | 1–10 个 HTTP(S) 网址，可选 format（markdown、text 或 html）、extrasMeta、crawlTimeout（1–60 秒）、highlights、contentMaxChars |

可省略 model，填写时必须与上表一致。从 `results.result` 挑选链接，再检查 `statuses` 中每页的状态。参数组合与套餐限制见 [Search](https://www.querit.ai/en/docs/reference/post) 和 [Contents](https://www.querit.ai/en/docs/reference/contents)。

## 计费

按 `units` 设置用量单价。Search 预留一个单位，成功一次收一个单位，零匹配也计一次。附带正文包含在网关单价内，定价时请考虑上游可能另收的正文费用。Contents 按请求网址数量预留，仅按成功页数结算。返回有效状态且全部失败时用量为零。另设固定调用费会叠加收费。网关隐藏上游成本，独立定价，不随上游优惠或赠送额度变化。

## 示例

```bash
curl https://gateway.example.com/querit/v1/search \
  -H "Authorization: Bearer $GATEWAY_TOKEN" -H "Content-Type: application/json" \
  -d '{"query":"New API plugin installation","count":3,"filters":{"languages":{"include":["en"]}}}'
curl https://gateway.example.com/querit/v1/contents \
  -H "Authorization: Bearer $GATEWAY_TOKEN" -H "Content-Type: application/json" \
  -d '{"urls":["https://www.querit.ai/en/docs/reference/post"],"format":"markdown","extrasMeta":true}'
```

## 限制

网关需支持原生同步任务路由、retainResult 为 false 及完成时结算。结果无法事后查询。渠道用户共享速率限制及额度。仅支持直连 Querit，当前版本不含定时监控和流式输出。
