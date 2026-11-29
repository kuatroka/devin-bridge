// @amp-agent-mode {"key":"litho-ds41-none","label":"Lithosai DS Flash none","color":"#60a5fa"}
// @amp-agent-mode {"key":"litho-ds41-high","label":"Lithosai DS Flash high","color":"#60a5fa"}
// @amp-agent-mode {"key":"litho-ds41-max","label":"Lithosai DS Flash max","color":"#60a5fa"}

import type { PluginAPI } from '@ampcode/plugin'

export const description =
	'DeepSeek V4.1 Flash served by LithosAI with selectable reasoning effort.'

// Each effort level is its own model ID, such as litho/deepseek-v4.1-flash(max).
// The "9Router local" connection serves these IDs and forwards them to the LithosAI
// API with that effort applied. The plain litho/deepseek-v4.1-flash ID stays on the
// "LITHOSAI" connection at default effort.
// A dedicated litho/ model name keeps the Amp catalog model
// deepseek/deepseek-v4.1-flash free for Amp itself.
const model = 'litho/deepseek-v4.1-flash'

const modes: {
	key: string
	label: string
	effort: 'none' | 'high' | 'max'
}[] = [
	{
		key: 'litho-ds41-none',
		label: 'Lithosai DS Flash none',
		effort: 'none',
	},
	{
		key: 'litho-ds41-high',
		label: 'Lithosai DS Flash high',
		effort: 'high',
	},
	{
		key: 'litho-ds41-max',
		label: 'Lithosai DS Flash max',
		effort: 'max',
	},
]

export default function (amp: PluginAPI) {
	for (const mode of modes) {
		const agent = amp.createAgent({
			extends: 'medium',
			model: `${model}(${mode.effort})` as never,
			reasoningEffort: mode.effort,
			display: { label: mode.label, color: '#60a5fa' },
		})

		amp.registerAgentMode({
			key: mode.key,
			label: mode.label,
			description: `DeepSeek V4.1 Flash via LithosAI, ${mode.effort} reasoning.`,
			color: '#60a5fa',
			agent: agent.definition,
		})
	}
}
