// @amp-agent-mode {"key":"engy-ds41-none","label":"ENGY DS 4.1 Flash none","color":"#f43f5e"}
// @amp-agent-mode {"key":"engy-ds41-high","label":"ENGY DS 4.1 Flash high","color":"#f43f5e"}
// @amp-agent-mode {"key":"engy-ds41-xhigh","label":"ENGY DS 4.1 Flash xhigh","color":"#f43f5e"}
// @amp-agent-mode {"key":"engy-ds41-max","label":"ENGY DS 4.1 Flash max","color":"#f43f5e"}

import type { PluginAPI } from '@ampcode/plugin'

export const description =
	'DeepSeek V4.1 Flash served by the ENGY API with selectable reasoning effort.'

// Each effort level is its own model ID, such as engy/deepseek-v4.1-flash-1017(max).
// The "9Router local" connection serves these IDs and forwards them to the ENGY API
// with that effort applied. Amp only exposes an ID to plugin agents when the
// connection has a modelMetadataOverlay for it, so every effort below needs one.
// The plain engy/deepseek-v4.1-flash-1017 ID is served there too, at default effort.
const model = 'engy/deepseek-v4.1-flash-1017'

const modes: {
	key: string
	label: string
	effort: 'none' | 'high' | 'xhigh' | 'max'
}[] = [
	{
		key: 'engy-ds41-none',
		label: 'ENGY DS 4.1 Flash none',
		effort: 'none',
	},
	{
		key: 'engy-ds41-high',
		label: 'ENGY DS 4.1 Flash high',
		effort: 'high',
	},
	{
		key: 'engy-ds41-xhigh',
		label: 'ENGY DS 4.1 Flash xhigh',
		effort: 'xhigh',
	},
	{
		key: 'engy-ds41-max',
		label: 'ENGY DS 4.1 Flash max',
		effort: 'max',
	},
]

export default function (amp: PluginAPI) {
	for (const mode of modes) {
		const agent = amp.createAgent({
			extends: 'medium',
			model: `${model}(${mode.effort})` as never,
			reasoningEffort: mode.effort,
			display: { label: mode.label, color: '#f43f5e' },
		})

		amp.registerAgentMode({
			key: mode.key,
			label: mode.label,
			description: `DeepSeek V4.1 Flash via the ENGY API, ${mode.effort} reasoning.`,
			color: '#f43f5e',
			agent: agent.definition,
		})
	}
}
