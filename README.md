# pi-provider-qwen

OpenAI-compatible provider for Pi, focused on the Qwen series text models.

This provider uses DashScope's OpenAI-compatible Chat Completions endpoint through Pi's built-in `openai-completions` adapter. It includes the current Qwen4, Qwen3.8, and Qwen3.7 text models listed on QwenCloud with standard list-price cost metadata in USD per million tokens.

## Installation

Install the npm package with Pi's package manager:

```bash
pi install npm:@derryalex/pi-provider-qwen
```

Pin a release:

```bash
pi install npm:@derryalex/pi-provider-qwen@0.1.0
```

Install from GitHub:

```bash
pi install git:github.com/DerryAlex/pi-provider-qwen
```

For a local checkout:

```bash
pi -e ./pi-provider-qwen/src/index.ts
```

## Authentication

Set a DashScope API key before starting Pi:

```bash
export DASHSCOPE_API_KEY="sk-..."
pi
```

You can also store a key through Pi:

```text
/login qwen
```

The provider id is `qwen`, so models appear as `qwen/qwen4-max`, `qwen/qwen3.8-flash`, and so on.

## Endpoints

DashScope is migrating from the unified endpoint to workspace-scoped endpoints. Both are currently available, and this package supports both.

- **Unified endpoint** (default): `https://dashscope.aliyuncs.com/compatible-mode/v1`
- **Workspace endpoint**: `https://{WorkspaceID}.{region}.maas.aliyuncs.com/compatible-mode/v1`

Requests go to `{baseUrl}/chat/completions`.

To use the workspace-scoped endpoint:

```bash
export DASHSCOPE_WORKSPACE_ID="your-workspace-id"
export DASHSCOPE_REGION="cn-beijing"   # default; DASHSCOPE_LOCATION is a legacy alias
```

Endpoint selection precedence:

1. `DASHSCOPE_BASE_URL` — explicit full base URL override
2. `DASHSCOPE_WORKSPACE_ID` + `DASHSCOPE_REGION` (legacy alias: `DASHSCOPE_LOCATION`) — workspace endpoint
3. Unified DashScope endpoint

To keep using the unified endpoint while a workspace id is present (or to target another region), set the full base URL explicitly:

```bash
export DASHSCOPE_BASE_URL="https://dashscope.aliyuncs.com/compatible-mode/v1"
```

`~/.pi/agent/models.json` can also override `baseUrl` and `apiKey` for the `qwen` provider; Pi's normal provider composition applies those overrides on top of this extension.

## Models and pricing

The table below is a snapshot of the Qwen subgroup in QwenCloud's Text Generation pricing table. Third-party text models, unlisted snapshots, and image/video/audio/embedding models are intentionally excluded. Prices are **USD per million tokens**, using the standard list prices on the QwenCloud API pricing page (Beijing region) and Alibaba Cloud Model Studio pricing page, retrieved on 2026-12-18. Limited-time discounts are intentionally **not** applied; for example, the temporary 20% discount on `qwen3.7-plus` is excluded.

All models expose a 1,000,000-token context window. This provider applies a conservative 131,072-token output cap to every model.

| Model | Input | Thinking control | Input token range | Input | Output | Cache read | Cache write (5m) |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| `qwen4-max` | text, image | `reasoning_effort` | ≤ 1M | $1.413 | $4.240 | $0.071 | $1.767 |
| `qwen4-35b-a3b` | text, image | `reasoning_effort` | ≤ 1M | $0.057 | $0.339 | $0.003 | $0.071 |
| `qwen3.8-max` | text, image | `reasoning_effort` | ≤ 1M | $1.650 | $4.951 | $0.206 | $2.063 |
| `qwen3.8-flash` | text, image | `reasoning_effort` | ≤ 1M | $0.113 | $0.382 | $0.014 | $0.177 |
| `qwen3.8-2.4t-a95b` | text | `reasoning_effort` (thinking only) | ≤ 1M | $1.650 | $4.951 | $0.206 | $2.063 |
| `qwen3.7-max` | text | `thinking_budget` | ≤ 1M | $1.650 | $4.951 | $0.330 | $2.063 |
| `qwen3.7-plus` | text, image | `thinking_budget` | 0 < input ≤ 256K | $0.276 | $1.101 | $0.056 | $0.344 |
| `qwen3.7-plus` | text, image | `thinking_budget` | 256K < input ≤ 1M | $0.826 | $3.301 | $0.166 | $1.032 |
| `qwen3.7-flash` | text, image | `thinking_budget` | 0 < input ≤ 32K | $0.028 | $0.110 | $0.006 | $0.034 |
| `qwen3.7-flash` | text, image | `thinking_budget` | 32K < input ≤ 256K | $0.083 | $0.330 | $0.017 | $0.103 |
| `qwen3.7-flash` | text, image | `thinking_budget` | 256K < input ≤ 1M | $0.165 | $0.660 | $0.033 | $0.206 |

Notes:

- `Cache read` is the implicit-cache input price. `Cache write` uses the 5-minute explicit cache-creation price.
- Tiered pricing for `qwen3.7-plus` and `qwen3.7-flash` is wired into Pi's request-wide cost calculation.
- `qwen3.8-2.4t-a95b` is thinking-only; the `off` thinking level is hidden for it.
- The provider sends `enable_thinking` for every reasoning model and additionally sends `preserve_thinking` for models that support replaying earlier reasoning.
- Prices and model availability can change. Check the sources below before updating the catalog.

## Usage

```bash
pi --list-models | rg '^qwen/'
pi --provider qwen --model qwen4-max
pi --provider qwen --model qwen3.7-plus:high "Summarize this"
```

The provider supports:

- OpenAI-compatible Chat Completions streaming via Pi's built-in `openai-completions` adapter
- Text and thinking output
- Function/tool calls, strict tool schemas, and parallel tool calls
- Text and base64 image input for models that advertise image input
- Qwen thinking controls:
  - Qwen4 and Qwen3.8: `enable_thinking` + `reasoning_effort`
  - Qwen3.7: `enable_thinking` + `thinking_budget`
  - `preserve_thinking` for models that support multi-turn reasoning replay
- `/login qwen`, `DASHSCOPE_API_KEY`, and `models.json` overrides
- Pi request hooks through the built-in adapter
- Pi catalog cost estimation, including request-wide input pricing tiers

### Why Chat Completions instead of Responses?

This provider uses the OpenAI-compatible **Chat Completions** API (`/compatible-mode/v1/chat/completions`) with Pi's `openai-completions` implementation. It is the most broadly compatible Qwen path and matches Pi's built-in Qwen Token Plan integration.

QwenCloud also exposes a **Responses API** (`/compatible-mode/v1/responses`). Responses is a newer, more structured protocol with optional server-side state (`previous_response_id`, `store`) and QwenCloud built-in tools such as web search and code interpreter. Chat Completions remains the safer default for a general Qwen provider because it is stateless, universally supported across Qwen-compatible endpoints, and maps directly to Pi's existing Qwen compatibility handling.

## Development

Load the extension directly while editing:

```bash
pi -e ./src/index.ts
```

Inspect the packed package before publishing:

```bash
npm pack --dry-run
npm publish --dry-run
```

## Sources

- [QwenCloud API pricing](https://www.qwencloud.com/pricing/api?region=cn-beijing)
- [Alibaba Cloud Model Studio pricing](https://www.alibabacloud.com/help/zh/model-studio/model-pricing)
- [QwenCloud OpenAI-compatible Chat Completions API reference](https://docs.qwencloud.com/api-reference/chat/openai-chat)
- [QwenCloud OpenAI-compatible Responses API reference](https://docs.qwencloud.com/api-reference/chat/openai-responses)
- [QwenCloud text generation models](https://docs.qwencloud.com/developer-guides/getting-started/text-generation-models)
- [QwenCloud regions and endpoints](https://docs.qwencloud.com/developer-guides/getting-started/regions)
- [pi-dashscope-native](https://www.npmjs.com/package/pi-dashscope-native) as an initial reference implementation

## License

MIT
