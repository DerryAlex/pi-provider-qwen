import type { ExtensionAPI, ProviderConfig } from "@earendil-works/pi-coding-agent";
import {
	DASHSCOPE_API_KEY_ENV,
	PROVIDER_ID,
	PROVIDER_NAME,
	QWEN_API,
	type QwenEndpointEnv,
	createQwenModelConfigs,
	resolveQwenBaseUrl,
} from "./models.ts";

/**
 * Build the provider registration consumed by Pi's built-in
 * `openai-completions` adapter. The adapter handles request conversion,
 * streaming, tool calls, usage accounting, and Pi lifecycle hooks; model-level
 * `compat` flags enable Qwen's `enable_thinking`/`thinking_budget` behavior.
 */
export function createQwenProviderConfig(
	env: QwenEndpointEnv = process.env,
): ProviderConfig {
	return {
		name: PROVIDER_NAME,
		baseUrl: resolveQwenBaseUrl(env),
		apiKey: `$${DASHSCOPE_API_KEY_ENV}`,
		api: QWEN_API,
		models: createQwenModelConfigs(),
	};
}

export default function registerQwenProvider(pi: ExtensionAPI): void {
	pi.registerProvider(PROVIDER_ID, createQwenProviderConfig());
}

export {
	PROVIDER_ID,
	PROVIDER_NAME,
	QWEN_API,
	QWEN_MODEL_SPECS,
	PRICING_SNAPSHOT,
	UNIFIED_DASHSCOPE_BASE_URL,
	DEFAULT_WORKSPACE_REGION,
	DASHSCOPE_API_KEY_ENV,
	DASHSCOPE_BASE_URL_ENV,
	DASHSCOPE_WORKSPACE_ID_ENV,
	DASHSCOPE_REGION_ENV,
	DASHSCOPE_LOCATION_ENV,
	createQwenModelConfigs,
	getQwenModelSpec,
	resolveQwenBaseUrl,
} from "./models.ts";
