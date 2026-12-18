import type {
	ModelCost,
	ModelCostTier,
	ModelInputModality,
	ModelThinkingLevel,
	OpenAICompletionsCompat,
	SamplingParams,
	ThinkingLevelMap,
} from "@earendil-works/pi-ai";
import type { ProviderConfig } from "@earendil-works/pi-coding-agent";

export const PROVIDER_ID = "qwen";
export const PROVIDER_NAME = "Qwen (DashScope)";
export const QWEN_API = "openai-completions" as const;

export const DASHSCOPE_API_KEY_ENV = "DASHSCOPE_API_KEY";
export const DASHSCOPE_BASE_URL_ENV = "DASHSCOPE_BASE_URL";
export const DASHSCOPE_WORKSPACE_ID_ENV = "DASHSCOPE_WORKSPACE_ID";
export const DASHSCOPE_REGION_ENV = "DASHSCOPE_REGION";
/** @deprecated Use DASHSCOPE_REGION. Kept as a compatibility alias. */
export const DASHSCOPE_LOCATION_ENV = "DASHSCOPE_LOCATION";

export const UNIFIED_DASHSCOPE_BASE_URL = "https://dashscope.aliyuncs.com/compatible-mode/v1";
export const DEFAULT_WORKSPACE_REGION = "cn-beijing";
export const PRICING_SNAPSHOT = "2026-12-18";

export type QwenThinkingMode = "reasoning-effort" | "thinking-budget";
export type QwenProviderModelConfig = NonNullable<ProviderConfig["models"]>[number];

export interface QwenModelSpec {
	readonly id: string;
	readonly name: string;
	readonly input: readonly ModelInputModality[];
	readonly contextWindow: number;
	readonly maxTokens: number;
	readonly thinkingMode: QwenThinkingMode;
	readonly thinkingLevelMap?: ThinkingLevelMap;
	readonly supportsPreserveThinking?: boolean;
	readonly cost: ModelCost;
}

function modelCost(
	input: number,
	output: number,
	cacheRead: number,
	cacheWrite: number,
	tiers?: ModelCostTier[],
): ModelCost {
	return {
		input,
		output,
		cacheRead,
		cacheWrite,
		...(tiers ? { tiers } : {}),
	};
}

const QWEN4_THINKING_LEVELS: ThinkingLevelMap = {
	off: "none",
	minimal: null,
	low: "low",
	medium: null,
	high: "high",
	xhigh: "xhigh",
	max: null,
};

const QWEN38_THINKING_LEVELS: ThinkingLevelMap = {
	minimal: null,
	low: "low",
	medium: "medium",
	high: null,
	xhigh: "xhigh",
	max: null,
};

/**
 * Qwen-series text models listed on the QwenCloud API pricing page for the
 * Beijing region (2026-12-18). Prices are standard list prices in USD per
 * million tokens, with limited-time discounts deliberately excluded.
 */
export const QWEN_MODEL_SPECS: readonly QwenModelSpec[] = [
	{
		id: "qwen4-max",
		name: "Qwen4 Max",
		input: ["text", "image"],
		contextWindow: 1_000_000,
		maxTokens: 131_072,
		thinkingMode: "reasoning-effort",
		thinkingLevelMap: QWEN4_THINKING_LEVELS,
		supportsPreserveThinking: true,
		cost: modelCost(1.413, 4.24, 0.071, 1.767),
	},
	{
		id: "qwen4-35b-a3b",
		name: "Qwen4 35B A3B",
		input: ["text", "image"],
		contextWindow: 1_000_000,
		maxTokens: 131_072,
		thinkingMode: "reasoning-effort",
		thinkingLevelMap: QWEN4_THINKING_LEVELS,
		cost: modelCost(0.057, 0.339, 0.003, 0.071),
	},
	{
		id: "qwen3.8-max",
		name: "Qwen3.8 Max",
		input: ["text", "image"],
		contextWindow: 1_000_000,
		maxTokens: 131_072,
		thinkingMode: "reasoning-effort",
		thinkingLevelMap: QWEN38_THINKING_LEVELS,
		supportsPreserveThinking: true,
		cost: modelCost(1.65, 4.951, 0.206, 2.063),
	},
	{
		id: "qwen3.8-flash",
		name: "Qwen3.8 Flash",
		input: ["text", "image"],
		contextWindow: 1_000_000,
		maxTokens: 131_072,
		thinkingMode: "reasoning-effort",
		thinkingLevelMap: QWEN38_THINKING_LEVELS,
		supportsPreserveThinking: true,
		cost: modelCost(0.113, 0.382, 0.014, 0.177),
	},
	{
		id: "qwen3.8-2.4t-a95b",
		name: "Qwen3.8 2.4T A95B",
		input: ["text"],
		contextWindow: 1_000_000,
		maxTokens: 131_072,
		thinkingMode: "reasoning-effort",
		thinkingLevelMap: {
			...QWEN38_THINKING_LEVELS,
			off: null,
		},
		cost: modelCost(1.65, 4.951, 0.206, 2.063),
	},
	{
		id: "qwen3.7-max",
		name: "Qwen3.7 Max",
		input: ["text"],
		contextWindow: 1_000_000,
		maxTokens: 131_072,
		thinkingMode: "thinking-budget",
		supportsPreserveThinking: true,
		cost: modelCost(1.65, 4.951, 0.33, 2.063),
	},
	{
		id: "qwen3.7-plus",
		name: "Qwen3.7 Plus",
		input: ["text", "image"],
		contextWindow: 1_000_000,
		maxTokens: 131_072,
		thinkingMode: "thinking-budget",
		supportsPreserveThinking: true,
		cost: modelCost(0.276, 1.101, 0.056, 0.344, [
			{
				inputTokensAbove: 262_144,
				input: 0.826,
				output: 3.301,
				cacheRead: 0.166,
				cacheWrite: 1.032,
			},
		]),
	},
	{
		id: "qwen3.7-flash",
		name: "Qwen3.7 Flash",
		input: ["text", "image"],
		contextWindow: 1_000_000,
		maxTokens: 131_072,
		thinkingMode: "thinking-budget",
		supportsPreserveThinking: true,
		cost: modelCost(0.028, 0.11, 0.006, 0.034, [
			{
				inputTokensAbove: 32_768,
				input: 0.083,
				output: 0.33,
				cacheRead: 0.017,
				cacheWrite: 0.103,
			},
			{
				inputTokensAbove: 262_144,
				input: 0.165,
				output: 0.66,
				cacheRead: 0.033,
				cacheWrite: 0.206,
			},
		]),
	},
];

const QWEN_MODEL_MAP = new Map(QWEN_MODEL_SPECS.map((model) => [model.id, model]));

export function getQwenModelSpec(modelId: string): QwenModelSpec | undefined {
	return QWEN_MODEL_MAP.get(modelId);
}

function cloneCost(cost: ModelCost): ModelCost {
	return {
		...cost,
		...(cost.tiers ? { tiers: cost.tiers.map((tier) => ({ ...tier })) } : {}),
	};
}

function cloneThinkingLevelMap(map: ThinkingLevelMap | undefined): ThinkingLevelMap | undefined {
	return map ? { ...map } : undefined;
}

function preserveThinkingSamplingParams(): Partial<Record<ModelThinkingLevel, SamplingParams>> {
	const levels: readonly ModelThinkingLevel[] = [
		"off",
		"minimal",
		"low",
		"medium",
		"high",
		"xhigh",
		"max",
	];
	const params: Partial<Record<ModelThinkingLevel, SamplingParams>> = {};
	for (const level of levels) {
		params[level] = { preserve_thinking: level !== "off" };
	}
	return params;
}

function compatForSpec(spec: QwenModelSpec): OpenAICompletionsCompat {
	const base: OpenAICompletionsCompat = {
		supportsStore: false,
		supportsStrictMode: true,
		thinkingFormat: "qwen",
		// Qwen exposes its own prompt_cache_options/ttl fields, not OpenAI's
		// prompt_cache_retention: "24h" control.
		supportsLongCacheRetention: false,
		promptCacheKeyMode: "disabled",
	};
	if (spec.thinkingMode === "reasoning-effort") {
		return { ...base, supportsReasoningEffort: true };
	}
	return {
		...base,
		supportsReasoningEffort: false,
		thinkingTokenBudgetField: "thinking_budget",
	};
}

/** Model definitions for Pi's `openai-completions` API implementation. */
export function createQwenModelConfigs(): QwenProviderModelConfig[] {
	return QWEN_MODEL_SPECS.map((spec) => {
		const thinkingLevelMap = cloneThinkingLevelMap(spec.thinkingLevelMap);
		return {
			type: "chat" as const,
			id: spec.id,
			name: spec.name,
			api: QWEN_API,
			reasoning: true,
			...(thinkingLevelMap ? { thinkingLevelMap } : {}),
			input: [...spec.input],
			cost: cloneCost(spec.cost),
			contextWindow: spec.contextWindow,
			maxTokens: spec.maxTokens,
			compat: compatForSpec(spec),
			...(spec.supportsPreserveThinking
				? { samplingParamsByThinkingLevel: preserveThinkingSamplingParams() }
				: {}),
		};
	});
}

export type QwenEndpointEnv = Record<string, string | undefined>;

function envValue(env: QwenEndpointEnv, name: string): string | undefined {
	const value = env[name]?.trim();
	return value ? value : undefined;
}

function normalizeExplicitBaseUrl(raw: string): string {
	const trimmed = raw.trim().replace(/\/+$/u, "");
	let parsed: URL;
	try {
		parsed = new URL(trimmed);
	} catch {
		throw new Error(`${DASHSCOPE_BASE_URL_ENV} must be an absolute http(s) URL`);
	}
	if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
		throw new Error(`${DASHSCOPE_BASE_URL_ENV} must use http or https`);
	}
	if (parsed.username || parsed.password || parsed.search || parsed.hash) {
		throw new Error(`${DASHSCOPE_BASE_URL_ENV} must be a plain base URL without credentials, query, or fragment`);
	}
	if (!parsed.pathname || parsed.pathname === "/") {
		parsed.pathname = "/compatible-mode/v1";
	} else {
		parsed.pathname = parsed.pathname.replace(/\/+$/u, "");
	}
	return parsed.toString().replace(/\/+$/u, "");
}

const DNS_LABEL_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/u;
const REGION_LABEL_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/u;

/**
 * Resolve the DashScope OpenAI-compatible API base URL.
 *
 * Precedence:
 * 1. `DASHSCOPE_BASE_URL` — explicit full override
 * 2. `DASHSCOPE_WORKSPACE_ID` + `DASHSCOPE_REGION` (or the legacy
 *    `DASHSCOPE_LOCATION` alias) —
 *    workspace endpoint `https://{WorkspaceID}.{region}.maas.aliyuncs.com/compatible-mode/v1`
 * 3. Unified endpoint `https://dashscope.aliyuncs.com/compatible-mode/v1`
 */
export function resolveQwenBaseUrl(env: QwenEndpointEnv = process.env): string {
	const explicit = envValue(env, DASHSCOPE_BASE_URL_ENV);
	if (explicit) return normalizeExplicitBaseUrl(explicit);

	const workspaceId = envValue(env, DASHSCOPE_WORKSPACE_ID_ENV);
	if (workspaceId) {
		if (!DNS_LABEL_RE.test(workspaceId)) {
			throw new Error(`${DASHSCOPE_WORKSPACE_ID_ENV} must be a valid DNS label`);
		}
		const region =
			envValue(env, DASHSCOPE_REGION_ENV) ??
			envValue(env, DASHSCOPE_LOCATION_ENV) ??
			DEFAULT_WORKSPACE_REGION;
		if (!REGION_LABEL_RE.test(region)) {
			throw new Error(`${DASHSCOPE_REGION_ENV} must be a lowercase region ID such as cn-beijing`);
		}
		return `https://${workspaceId}.${region}.maas.aliyuncs.com/compatible-mode/v1`;
	}

	return UNIFIED_DASHSCOPE_BASE_URL;
}
