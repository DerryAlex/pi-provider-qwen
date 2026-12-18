# pi-provider-qwen

面向 Pi 的 OpenAI 兼容 Qwen 系列文本模型服务商。

本扩展通过 Pi 内置的 `openai-completions` 适配器调用 DashScope 的 OpenAI 兼容 Chat Completions 接口。模型列表包含 QwenCloud 当前在售的 Qwen4、Qwen3.8 和 Qwen3.7 文本模型，并按美元/百万 Token 写入标准原价成本信息。

## 安装

通过 Pi 的包管理器从 npm 安装：

```bash
pi install npm:@derryalex/pi-provider-qwen
```

安装指定版本：

```bash
pi install npm:@derryalex/pi-provider-qwen@0.1.0
```

从 GitHub 安装：

```bash
pi install git:github.com/DerryAlex/pi-provider-qwen
```

本地调试：

```bash
pi -e ./pi-provider-qwen/src/index.ts
```

## 认证

启动 Pi 前设置 DashScope API Key：

```bash
export DASHSCOPE_API_KEY="sk-..."
pi
```

也可以通过 Pi 保存 Key：

```text
/login qwen
```

服务商 ID 为 `qwen`，模型会显示为 `qwen/qwen4-max`、`qwen/qwen3.8-flash` 等。

## API 端点

DashScope 正在从统一端点迁移到工作空间端点，两者目前都可用，本扩展同时支持：

- **统一端点（默认）**：`https://dashscope.aliyuncs.com/compatible-mode/v1`
- **工作空间端点**：`https://{WorkspaceID}.{region}.maas.aliyuncs.com/compatible-mode/v1`

实际请求路径为 `{baseUrl}/chat/completions`。

启用工作空间端点：

```bash
export DASHSCOPE_WORKSPACE_ID="your-workspace-id"
export DASHSCOPE_REGION="cn-beijing"   # 默认值；DASHSCOPE_LOCATION 为兼容别名
```

端点选择优先级：

1. `DASHSCOPE_BASE_URL`：完整基础 URL 覆盖
2. `DASHSCOPE_WORKSPACE_ID` + `DASHSCOPE_REGION`（兼容别名：`DASHSCOPE_LOCATION`）：工作空间端点
3. 统一 DashScope 端点

如果需要固定使用统一端点，或使用其他地域，可显式指定：

```bash
export DASHSCOPE_BASE_URL="https://dashscope.aliyuncs.com/compatible-mode/v1"
```

`~/.pi/agent/models.json` 也可以覆盖 `qwen` 服务商的 `baseUrl` 和 `apiKey`；Pi 会按正常服务商组合规则覆盖本扩展的默认值。

## 模型与价格

下表对应 QwenCloud 文本生成价格表中的 Qwen 分组；第三方文本模型、未列出的快照以及图像/视频/音频/向量模型均不纳入。价格单位均为 **美元/百万 Token**，取自 2026-12-18 的 QwenCloud API 价格页（北京地域）和阿里云百炼模型价格页，使用标准原价，**不包含限时优惠**（例如 `qwen3.7-plus` 的限时 8 折不参与计算）。

所有模型的上下文窗口均为 1,000,000 Token；本扩展统一采用 131,072 Token 的保守输出上限。

| 模型 | 输入 | 思考控制 | 输入 Token 区间 | 输入 | 输出 | 缓存读取 | 缓存创建（5m） |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| `qwen4-max` | text, image | `reasoning_effort` | ≤ 1M | $1.413 | $4.240 | $0.071 | $1.767 |
| `qwen4-35b-a3b` | text, image | `reasoning_effort` | ≤ 1M | $0.057 | $0.339 | $0.003 | $0.071 |
| `qwen3.8-max` | text, image | `reasoning_effort` | ≤ 1M | $1.650 | $4.951 | $0.206 | $2.063 |
| `qwen3.8-flash` | text, image | `reasoning_effort` | ≤ 1M | $0.113 | $0.382 | $0.014 | $0.177 |
| `qwen3.8-2.4t-a95b` | text | `reasoning_effort`（仅思考） | ≤ 1M | $1.650 | $4.951 | $0.206 | $2.063 |
| `qwen3.7-max` | text | `thinking_budget` | ≤ 1M | $1.650 | $4.951 | $0.330 | $2.063 |
| `qwen3.7-plus` | text, image | `thinking_budget` | 0 < input ≤ 256K | $0.276 | $1.101 | $0.056 | $0.344 |
| `qwen3.7-plus` | text, image | `thinking_budget` | 256K < input ≤ 1M | $0.826 | $3.301 | $0.166 | $1.032 |
| `qwen3.7-flash` | text, image | `thinking_budget` | 0 < input ≤ 32K | $0.028 | $0.110 | $0.006 | $0.034 |
| `qwen3.7-flash` | text, image | `thinking_budget` | 32K < input ≤ 256K | $0.083 | $0.330 | $0.017 | $0.103 |
| `qwen3.7-flash` | text, image | `thinking_budget` | 256K < input ≤ 1M | $0.165 | $0.660 | $0.033 | $0.206 |

说明：

- “缓存读取”使用隐式缓存输入价；“缓存创建”使用 5 分钟显式缓存创建价。
- `qwen3.7-plus` 和 `qwen3.7-flash` 的阶梯价格已接入 Pi 的整次请求成本计算。
- `qwen3.8-2.4t-a95b` 为仅思考模型，已隐藏 `off` 思考等级。
- 所有思考模型都会发送 `enable_thinking`；支持回放历史思考的模型还会发送 `preserve_thinking`。
- 模型与价格可能变化，更新模型目录前请核对下方来源。

## 使用

```bash
pi --list-models | rg '^qwen/'
pi --provider qwen --model qwen4-max
pi --provider qwen --model qwen3.7-plus:high "总结一下"
```

支持能力：

- 通过 Pi 内置 `openai-completions` 适配器进行 OpenAI 兼容 Chat Completions 流式调用
- 文本与思考内容输出
- 函数/工具调用、严格工具 Schema 和并行工具调用
- 对声明支持图片输入的模型提供文本和 base64 图片输入
- Qwen 思考控制：
  - Qwen4 和 Qwen3.8：`enable_thinking` + `reasoning_effort`
  - Qwen3.7：`enable_thinking` + `thinking_budget`
  - 对支持多轮思考回放的模型发送 `preserve_thinking`
- 支持 `/login qwen`、`DASHSCOPE_API_KEY` 和 `models.json` 覆盖
- 由内置适配器提供 Pi 请求生命周期钩子
- Pi 成本估算，包括阶梯输入价格

### 为什么选择 Chat Completions 而不是 Responses？

本扩展使用 OpenAI 兼容的 **Chat Completions** 接口（`/compatible-mode/v1/chat/completions`）和 Pi 的 `openai-completions` 实现。它是目前 Qwen 兼容端点中覆盖最广、最稳定的方式，也与 Pi 内置 Qwen Token Plan 的接入方式一致。

QwenCloud 也提供 **Responses API**（`/compatible-mode/v1/responses`），它提供更结构化的输出、可选的会话状态（`previous_response_id`、`store`）以及 Web Search、Code Interpreter 等内置工具。但对于通用 Qwen 服务商，Chat Completions 更无状态、兼容性更广，也能直接使用 Pi 现有的 Qwen 兼容配置，因此作为默认实现。

## 开发

本地直接加载扩展进行调试：

```bash
pi -e ./src/index.ts
```

发布前检查打包内容：

```bash
npm pack --dry-run
npm publish --dry-run
```

## 参考

- [QwenCloud API 价格](https://www.qwencloud.com/pricing/api?region=cn-beijing)
- [阿里云百炼模型价格](https://www.alibabacloud.com/help/zh/model-studio/model-pricing)
- [QwenCloud OpenAI 兼容 Chat Completions API 参考](https://docs.qwencloud.com/api-reference/chat/openai-chat)
- [QwenCloud OpenAI 兼容 Responses API 参考](https://docs.qwencloud.com/api-reference/chat/openai-responses)
- [QwenCloud 文本生成模型](https://docs.qwencloud.com/developer-guides/getting-started/text-generation-models)
- [QwenCloud 地域与端点](https://docs.qwencloud.com/developer-guides/getting-started/regions)
- 参考实现：[pi-dashscope-native](https://www.npmjs.com/package/pi-dashscope-native)

## 许可证

MIT
