// @amp-agent-mode {"key":"oc-ds-flash-41","label":"OC DS Flash 4.1","color":"#0ea5e9"}
// @amp-agent-mode {"key":"oc-ds-flash-41-none","label":"OC DS Flash 4.1 none","color":"#0ea5e9"}
// @amp-agent-mode {"key":"oc-ds-flash-41-high","label":"OC DS Flash 4.1 high","color":"#0ea5e9"}
// @amp-agent-mode {"key":"oc-ds-flash-41-max","label":"OC DS Flash 4.1 max","color":"#0ea5e9"}
// @amp-agent-mode {"key":"devin-swe2-medium","label":"Devin SWE-2 medium","color":"#7c3aed"}
// @amp-agent-mode {"key":"devin-swe2-high","label":"Devin SWE-2 high","color":"#7c3aed"}
// @amp-agent-mode {"key":"devin-swe2-max","label":"Devin SWE-2 max","color":"#7c3aed"}
// @amp-agent-mode {"key":"devin-swe21-low","label":"Devin SWE-2.1 low","color":"#8b5cf6"}
// @amp-agent-mode {"key":"devin-swe21-medium","label":"Devin SWE-2.1 medium","color":"#8b5cf6"}
// @amp-agent-mode {"key":"devin-swe21-high","label":"Devin SWE-2.1 high","color":"#8b5cf6"}
// @amp-agent-mode {"key":"devin-swe21-xhigh","label":"Devin SWE-2.1 xhigh","color":"#8b5cf6"}
// @amp-agent-mode {"key":"devin-swe21-max","label":"Devin SWE-2.1 max","color":"#8b5cf6"}
// @amp-agent-mode {"key":"devin-swe2-flash-medium","label":"Devin SWE-2 Flash medium","color":"#a855f7"}
// @amp-agent-mode {"key":"devin-swe2-flash-high","label":"Devin SWE-2 Flash high","color":"#a855f7"}
// @amp-agent-mode {"key":"devin-swe2-flash-max","label":"Devin SWE-2 Flash max","color":"#a855f7"}
// @amp-agent-mode {"key":"devin-haiku-5-5-max","label":"Devin Haiku 5.5 max","color":"#f59e0b"}
// @amp-agent-mode {"key":"cx-luna-high","label":"CX GPT-6 Luna high","color":"#6366f1"}
// @amp-agent-mode {"key":"cx-luna-xhigh","label":"CX GPT-6 Luna xhigh","color":"#6366f1"}
// @amp-agent-mode {"key":"cx-luna-max","label":"CX GPT-6 Luna max","color":"#6366f1"}
// @amp-agent-mode {"key":"devin-ds-flash-41","label":"Devin DS Flash 4.1","color":"#10b981"}
// @amp-agent-mode {"key":"devin-ds-flash-41-none","label":"Devin DS Flash 4.1 none","color":"#10b981"}
// @amp-agent-mode {"key":"devin-ds-flash-41-high","label":"Devin DS Flash 4.1 high","color":"#10b981"}
// @amp-agent-mode {"key":"devin-ds-flash-41-max","label":"Devin DS Flash 4.1 max","color":"#10b981"}
// @amp-agent-mode {"key":"devin-g4-carbon-low","label":"Devin G4 Carbon low","color":"#14b8a6"}
// @amp-agent-mode {"key":"devin-g4-carbon-medium","label":"Devin G4 Carbon medium","color":"#14b8a6"}
// @amp-agent-mode {"key":"devin-g4-carbon-high","label":"Devin G4 Carbon high","color":"#14b8a6"}
// @amp-agent-mode {"key":"devin-g4-hydrogen-low","label":"Devin G4 Hydrogen low","color":"#06b6d4"}
// @amp-agent-mode {"key":"devin-g4-hydrogen-medium","label":"Devin G4 Hydrogen medium","color":"#06b6d4"}
// @amp-agent-mode {"key":"devin-g4-hydrogen-high","label":"Devin G4 Hydrogen high","color":"#06b6d4"}
// @amp-agent-mode {"key":"devin-g4-hydrogen-xhigh","label":"Devin G4 Hydrogen xhigh","color":"#06b6d4"}
// @amp-agent-mode {"key":"devin-g4-neon-low","label":"Devin G4 Neon low","color":"#84cc16"}
// @amp-agent-mode {"key":"devin-g4-neon-medium","label":"Devin G4 Neon medium","color":"#84cc16"}
// @amp-agent-mode {"key":"devin-g4-neon-high","label":"Devin G4 Neon high","color":"#84cc16"}
// @amp-agent-mode {"key":"devin-g4-neon-xhigh","label":"Devin G4 Neon xhigh","color":"#84cc16"}
// @amp-agent-mode {"key":"devin-gpt62-sol-low","label":"Devin GPT-6.2 Sol low","color":"#f97316"}
// @amp-agent-mode {"key":"devin-gpt62-sol-medium","label":"Devin GPT-6.2 Sol medium","color":"#f97316"}
// @amp-agent-mode {"key":"devin-gpt62-sol-high","label":"Devin GPT-6.2 Sol high","color":"#f97316"}
// @amp-agent-mode {"key":"devin-gpt62-sol-xhigh","label":"Devin GPT-6.2 Sol xhigh","color":"#f97316"}
// @amp-agent-mode {"key":"devin-gpt62-sol-max","label":"Devin GPT-6.2 Sol max","color":"#f97316"}
// @amp-agent-mode {"key":"devin-gpt62-astra-low","label":"Devin GPT-6.2 Astra low","color":"#fb923c"}
// @amp-agent-mode {"key":"devin-gpt62-astra-medium","label":"Devin GPT-6.2 Astra medium","color":"#fb923c"}
// @amp-agent-mode {"key":"devin-gpt62-astra-high","label":"Devin GPT-6.2 Astra high","color":"#fb923c"}
// @amp-agent-mode {"key":"devin-gpt62-astra-xhigh","label":"Devin GPT-6.2 Astra xhigh","color":"#fb923c"}
// @amp-agent-mode {"key":"devin-gpt62-astra-max","label":"Devin GPT-6.2 Astra max","color":"#fb923c"}
// @amp-agent-mode {"key":"devin-opus-5-5-xhigh","label":"Devin Opus 5.5 xhigh","color":"#f59e0b"}
// @amp-agent-mode {"key":"devin-opus-5-5-high","label":"Devin Opus 5.5 high","color":"#f59e0b"}

import type { PluginAPI } from '@ampcode/plugin'

export const description =
	'Agent modes served by the local 9Router proxy: DeepSeek V4.1 Flash (OpenCode free tier), Devin SWE-2, Devin SWE-2.1, Devin SWE-2 Flash, Devin Haiku 5.5, Gemini 4 Carbon, Gemini 4 Hydrogen, Gemini 4 Neon, GPT-6.2 Sol, GPT-6.2 Astra, Opus 5.5 high and xhigh, and GPT-6 Luna.'

export default function (amp: PluginAPI) {
	const modes: {
		key: string
		label: string
		model: string
		effort?: 'none' | 'minimal' | 'low' | 'medium' | 'high' | 'xhigh' | 'max'
		color: string
		description: string
	}[] = [
		// OpenCode free DeepSeek via 9Router. A dedicated oc/ model name keeps
		// the Amp catalog model deepseek/deepseek-v4.1-flash free for Amp itself.
		{
			key: 'oc-ds-flash-41',
			label: 'OC DS Flash 4.1',
			model: 'oc/deepseek-v4.1-flash-free',
			color: '#0ea5e9',
			description: 'DeepSeek V4.1 Flash via OpenCode free tier (9Router). Default effort.',
		},
		{
			key: 'oc-ds-flash-41-none',
			label: 'OC DS Flash 4.1 none',
			model: 'oc/deepseek-v4.1-flash-free',
			effort: 'none',
			color: '#0ea5e9',
			description: 'DeepSeek V4.1 Flash via OpenCode free tier (9Router), reasoning disabled.',
		},
		{
			key: 'oc-ds-flash-41-high',
			label: 'OC DS Flash 4.1 high',
			model: 'oc/deepseek-v4.1-flash-free',
			effort: 'high',
			color: '#0ea5e9',
			description: 'DeepSeek V4.1 Flash via OpenCode free tier (9Router), high reasoning.',
		},
		{
			key: 'oc-ds-flash-41-max',
			label: 'OC DS Flash 4.1 max',
			model: 'oc/deepseek-v4.1-flash-free',
			effort: 'max',
			color: '#0ea5e9',
			description: 'DeepSeek V4.1 Flash via OpenCode free tier (9Router), maximum reasoning.',
		},
		// Devin SWE-2 via the local Devin bridge (devin/swe-2-*). The reasoning
		// level is baked into each upstream model variant; declare it too so
		// the agent definition reports effort to Langfuse and AgentEval.
		{
			key: 'devin-swe2-medium',
			label: 'Devin SWE-2 medium',
			model: 'devin/swe-2-medium',
			effort: 'medium',
			color: '#7c3aed',
			description: 'Devin SWE-2 via the local Devin bridge, medium reasoning.',
		},
		{
			key: 'devin-swe2-high',
			label: 'Devin SWE-2 high',
			model: 'devin/swe-2-high',
			effort: 'high',
			color: '#7c3aed',
			description: 'Devin SWE-2 via the local Devin bridge, high reasoning.',
		},
		{
			key: 'devin-swe2-max',
			label: 'Devin SWE-2 max',
			model: 'devin/swe-2-max',
			effort: 'max',
			color: '#7c3aed',
			description: 'Devin SWE-2 via the local Devin bridge, maximum reasoning.',
		},
		// Devin SWE-2.1 via the local Devin bridge (devin/swe-2-1-*). The reasoning
		// level is baked into each upstream model variant; declare it too so the
		// agent definition reports effort to Langfuse and AgentEval.
		{
			key: 'devin-swe21-low',
			label: 'Devin SWE-2.1 low',
			model: 'devin/swe-2-1-low',
			effort: 'low',
			color: '#8b5cf6',
			description: 'Devin SWE-2.1 via the local Devin bridge, low reasoning.',
		},
		{
			key: 'devin-swe21-medium',
			label: 'Devin SWE-2.1 medium',
			model: 'devin/swe-2-1-medium',
			effort: 'medium',
			color: '#8b5cf6',
			description: 'Devin SWE-2.1 via the local Devin bridge, medium reasoning.',
		},
		{
			key: 'devin-swe21-high',
			label: 'Devin SWE-2.1 high',
			model: 'devin/swe-2-1-high',
			effort: 'high',
			color: '#8b5cf6',
			description: 'Devin SWE-2.1 via the local Devin bridge, high reasoning.',
		},
		{
			key: 'devin-swe21-xhigh',
			label: 'Devin SWE-2.1 xhigh',
			model: 'devin/swe-2-1-xhigh',
			effort: 'xhigh',
			color: '#8b5cf6',
			description: 'Devin SWE-2.1 via the local Devin bridge, extra-high reasoning.',
		},
		{
			key: 'devin-swe21-max',
			label: 'Devin SWE-2.1 max',
			model: 'devin/swe-2-1-max',
			effort: 'max',
			color: '#8b5cf6',
			description: 'Devin SWE-2.1 via the local Devin bridge, maximum reasoning.',
		},
		// Devin SWE-2 Flash (devin/swe-2-flash-*). Devin serves no low tier for Flash.
		{
			key: 'devin-swe2-flash-medium',
			label: 'Devin SWE-2 Flash medium',
			model: 'devin/swe-2-flash-medium',
			effort: 'medium',
			color: '#a855f7',
			description: 'Devin SWE-2 Flash via the local Devin bridge, medium reasoning.',
		},
		{
			key: 'devin-swe2-flash-high',
			label: 'Devin SWE-2 Flash high',
			model: 'devin/swe-2-flash-high',
			effort: 'high',
			color: '#a855f7',
			description: 'Devin SWE-2 Flash via the local Devin bridge, high reasoning.',
		},
		{
			key: 'devin-swe2-flash-max',
			label: 'Devin SWE-2 Flash max',
			model: 'devin/swe-2-flash-max',
			effort: 'max',
			color: '#a855f7',
			description: 'Devin SWE-2 Flash via the local Devin bridge, maximum reasoning.',
		},
		// Claude Haiku 5.5 via the local Devin bridge (devin/haiku-5-5-max, mapped to devin/claude-haiku-5-5-max).
		{
			key: 'devin-haiku-5-5-max',
			label: 'Devin Haiku 5.5 max',
			model: 'devin/haiku-5-5-max',
			effort: 'max',
			color: '#f59e0b',
			description: 'Claude Haiku 5.5 via the local Devin bridge, maximum reasoning.',
		},
		// GPT-6 Luna effort dials served by 9Router (cx/gpt-6-luna(high|xhigh|max)).
		// Each upstream model ID already encodes the effort; declare it so the agent
		// definition reports the level to Langfuse and AgentEval.
		{
			key: 'cx-luna-high',
			label: 'CX GPT-6 Luna high',
			model: 'cx/gpt-6-luna-high',
			effort: 'high',
			color: '#6366f1',
			description: 'GPT-6 Luna via 9Router, high reasoning.',
		},
		{
			key: 'cx-luna-xhigh',
			label: 'CX GPT-6 Luna xhigh',
			model: 'cx/gpt-6-luna-xhigh',
			effort: 'xhigh',
			color: '#6366f1',
			description: 'GPT-6 Luna via 9Router, extra-high reasoning.',
		},
		{
			key: 'cx-luna-max',
			label: 'CX GPT-6 Luna max',
			model: 'cx/gpt-6-luna-max',
			effort: 'max',
			color: '#6366f1',
			description: 'GPT-6 Luna via 9Router, maximum reasoning.',
		},
		// DeepSeek V4.1 Flash served directly by Devin (devin/deepseek-v4.1-flash-*).
		{
			key: 'devin-ds-flash-41',
			label: 'Devin DS Flash 4.1',
			model: 'devin/deepseek-v4.1-flash',
			color: '#10b981',
			description: 'DeepSeek V4.1 Flash via Devin. Default effort.',
		},
		{
			key: 'devin-ds-flash-41-none',
			label: 'Devin DS Flash 4.1 none',
			model: 'devin/deepseek-v4.1-flash-none',
			effort: 'none',
			color: '#10b981',
			description: 'DeepSeek V4.1 Flash via Devin, reasoning disabled.',
		},
		{
			key: 'devin-ds-flash-41-high',
			label: 'Devin DS Flash 4.1 high',
			model: 'devin/deepseek-v4.1-flash-high',
			effort: 'high',
			color: '#10b981',
			description: 'DeepSeek V4.1 Flash via Devin, high reasoning.',
		},
		{
			key: 'devin-ds-flash-41-max',
			label: 'Devin DS Flash 4.1 max',
			model: 'devin/deepseek-v4.1-flash-max',
			effort: 'max',
			color: '#10b981',
			description: 'DeepSeek V4.1 Flash via Devin, maximum reasoning.',
		},
		// Gemini 4 Carbon served by Devin (devin/gemini-4-carbon-*). The effort is
		// baked into each upstream UID; declare it for reporting parity.
		{
			key: 'devin-g4-carbon-low',
			label: 'Devin G4 Carbon low',
			model: 'devin/gemini-4-carbon-low',
			effort: 'low',
			color: '#14b8a6',
			description: 'Gemini 4 Carbon via the local Devin bridge, low reasoning.',
		},
		{
			key: 'devin-g4-carbon-medium',
			label: 'Devin G4 Carbon medium',
			model: 'devin/gemini-4-carbon-medium',
			effort: 'medium',
			color: '#14b8a6',
			description: 'Gemini 4 Carbon via the local Devin bridge, medium reasoning.',
		},
		{
			key: 'devin-g4-carbon-high',
			label: 'Devin G4 Carbon high',
			model: 'devin/gemini-4-carbon-high',
			effort: 'high',
			color: '#14b8a6',
			description: 'Gemini 4 Carbon via the local Devin bridge, high reasoning.',
		},
		// Gemini 4 Hydrogen served by Devin (devin/gemini-4-hydrogen-*). Devin
		// serves low, medium, high, and xhigh tiers for Hydrogen.
		{
			key: 'devin-g4-hydrogen-low',
			label: 'Devin G4 Hydrogen low',
			model: 'devin/gemini-4-hydrogen-low',
			effort: 'low',
			color: '#06b6d4',
			description: 'Gemini 4 Hydrogen via the local Devin bridge, low reasoning.',
		},
		{
			key: 'devin-g4-hydrogen-medium',
			label: 'Devin G4 Hydrogen medium',
			model: 'devin/gemini-4-hydrogen-medium',
			effort: 'medium',
			color: '#06b6d4',
			description: 'Gemini 4 Hydrogen via the local Devin bridge, medium reasoning.',
		},
		{
			key: 'devin-g4-hydrogen-high',
			label: 'Devin G4 Hydrogen high',
			model: 'devin/gemini-4-hydrogen-high',
			effort: 'high',
			color: '#06b6d4',
			description: 'Gemini 4 Hydrogen via the local Devin bridge, high reasoning.',
		},
		{
			key: 'devin-g4-hydrogen-xhigh',
			label: 'Devin G4 Hydrogen xhigh',
			model: 'devin/gemini-4-hydrogen-xhigh',
			effort: 'xhigh',
			color: '#06b6d4',
			description: 'Gemini 4 Hydrogen via the local Devin bridge, extra-high reasoning.',
		},
		// Gemini 4 Neon served by Devin (devin/gemini-4-neon-*). Same effort
		// ladder as Hydrogen: low, medium, high, xhigh.
		{
			key: 'devin-g4-neon-low',
			label: 'Devin G4 Neon low',
			model: 'devin/gemini-4-neon-low',
			effort: 'low',
			color: '#84cc16',
			description: 'Gemini 4 Neon via the local Devin bridge, low reasoning.',
		},
		{
			key: 'devin-g4-neon-medium',
			label: 'Devin G4 Neon medium',
			model: 'devin/gemini-4-neon-medium',
			effort: 'medium',
			color: '#84cc16',
			description: 'Gemini 4 Neon via the local Devin bridge, medium reasoning.',
		},
		{
			key: 'devin-g4-neon-high',
			label: 'Devin G4 Neon high',
			model: 'devin/gemini-4-neon-high',
			effort: 'high',
			color: '#84cc16',
			description: 'Gemini 4 Neon via the local Devin bridge, high reasoning.',
		},
		{
			key: 'devin-g4-neon-xhigh',
			label: 'Devin G4 Neon xhigh',
			model: 'devin/gemini-4-neon-xhigh',
			effort: 'xhigh',
			color: '#84cc16',
			description: 'Gemini 4 Neon via the local Devin bridge, extra-high reasoning.',
		},
		// GPT-6.2 Sol served by Devin (devin/gpt-6-2-sol-*). Full effort range.
		// GPT-6.2 Astra served by Devin (devin/gpt-6-2-astra-*). Full effort range,
		// same Devin-Local restriction as Sol.
		{
			key: 'devin-gpt62-sol-low',
			label: 'Devin GPT-6.2 Sol low',
			model: 'devin/gpt-6-2-sol-low',
			effort: 'low',
			color: '#f97316',
			description: 'GPT-6.2 Sol via the local Devin bridge, low reasoning.',
		},
		{
			key: 'devin-gpt62-sol-medium',
			label: 'Devin GPT-6.2 Sol medium',
			model: 'devin/gpt-6-2-sol-medium',
			effort: 'medium',
			color: '#f97316',
			description: 'GPT-6.2 Sol via the local Devin bridge, medium reasoning.',
		},
		{
			key: 'devin-gpt62-sol-high',
			label: 'Devin GPT-6.2 Sol high',
			model: 'devin/gpt-6-2-sol-high',
			effort: 'high',
			color: '#f97316',
			description: 'GPT-6.2 Sol via the local Devin bridge, high reasoning.',
		},
		{
			key: 'devin-gpt62-sol-xhigh',
			label: 'Devin GPT-6.2 Sol xhigh',
			model: 'devin/gpt-6-2-sol-xhigh',
			effort: 'xhigh',
			color: '#f97316',
			description: 'GPT-6.2 Sol via the local Devin bridge, extra-high reasoning.',
		},
		{
			key: 'devin-gpt62-sol-max',
			label: 'Devin GPT-6.2 Sol max',
			model: 'devin/gpt-6-2-sol-max',
			effort: 'max',
			color: '#f97316',
			description: 'GPT-6.2 Sol via the local Devin bridge, maximum reasoning.',
		},
		{
			key: 'devin-gpt62-astra-low',
			label: 'Devin GPT-6.2 Astra low',
			model: 'devin/gpt-6-2-astra-low',
			effort: 'low',
			color: '#fb923c',
			description: 'GPT-6.2 Astra via the local Devin bridge, low reasoning.',
		},
		{
			key: 'devin-gpt62-astra-medium',
			label: 'Devin GPT-6.2 Astra medium',
			model: 'devin/gpt-6-2-astra-medium',
			effort: 'medium',
			color: '#fb923c',
			description: 'GPT-6.2 Astra via the local Devin bridge, medium reasoning.',
		},
		{
			key: 'devin-gpt62-astra-high',
			label: 'Devin GPT-6.2 Astra high',
			model: 'devin/gpt-6-2-astra-high',
			effort: 'high',
			color: '#fb923c',
			description: 'GPT-6.2 Astra via the local Devin bridge, high reasoning.',
		},
		{
			key: 'devin-gpt62-astra-xhigh',
			label: 'Devin GPT-6.2 Astra xhigh',
			model: 'devin/gpt-6-2-astra-xhigh',
			effort: 'xhigh',
			color: '#fb923c',
			description: 'GPT-6.2 Astra via the local Devin bridge, extra-high reasoning.',
		},
		{
			key: 'devin-gpt62-astra-max',
			label: 'Devin GPT-6.2 Astra max',
			model: 'devin/gpt-6-2-astra-max',
			effort: 'max',
			color: '#fb923c',
			description: 'GPT-6.2 Astra via the local Devin bridge, maximum reasoning.',
		},
		{
			key: 'devin-opus-5-5-xhigh',
			label: 'Devin Opus 5.5 xhigh',
			model: 'devin/opus-5-5-xhigh',
			effort: 'xhigh',
			color: '#f59e0b',
			description: 'Claude Opus 5.5 via the local Devin bridge, extra-high reasoning.',
		},
		{
			key: 'devin-opus-5-5-high',
			label: 'Devin Opus 5.5 high',
			model: 'devin/opus-5-5-high',
			effort: 'high',
			color: '#f59e0b',
			description: 'Claude Opus 5.5 via the local Devin bridge, high reasoning.',
		},
	]

	for (const m of modes) {
		const agent = amp.createAgent({
			extends: 'medium',
			model: m.model as never,
			...(m.effort ? { reasoningEffort: m.effort } : {}),
			display: { label: m.label, color: m.color },
		})
		amp.registerAgentMode({
			key: m.key,
			label: m.label,
			description: m.description,
			color: m.color,
			agent: agent.definition,
		})
	}
}
