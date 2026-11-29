import { describe, expect, test } from "bun:test";
import { readFileSync, readdirSync } from "node:fs";

type Model = {
	id: string;
	amp_id: string | null;
	amp_maps_to: string | null;
};

type Catalog = { models: Model[] };

const catalog = JSON.parse(
	readFileSync(new URL("../catalog/devin-models.json", import.meta.url), "utf8"),
) as Catalog;

const ampModels = new Map(
	catalog.models
		.filter((model): model is Model & { amp_id: string } => Boolean(model.amp_id))
		.map((model) => [model.amp_id, model.amp_maps_to]),
);

function pluginFiles(): string[] {
	return readdirSync(new URL("../harnesses/amp/plugins", import.meta.url))
		.filter((file) => file.endsWith(".ts"))
		.sort();
}

function pluginDevinIds(): Set<string> {
	const ids = new Set<string>();
	for (const file of pluginFiles()) {
		const text = readFileSync(
			new URL(`../harnesses/amp/plugins/${file}`, import.meta.url),
			"utf8",
		);
		for (const match of text.matchAll(/model:\s*['"]devin\/([^'"]+)['"]/g)) {
			ids.add(`devin/${match[1]}`);
		}
	}
	return ids;
}

function connectionMapping(): Map<string, string> {
	const text = readFileSync(
		new URL("../harnesses/amp/connection-model-mapping.txt", import.meta.url),
		"utf8",
	);
	const mapping = new Map<string, string>();
	for (const line of text.split("\n")) {
		const trimmed = line.trim();
		if (!trimmed || trimmed.startsWith("#")) continue;
		const parts = trimmed.split("->").map((part) => part.trim());
		const ampId = parts[0];
		// Bare lines (no ->) are amp-only entries; skip them for mapping checks
		// but still record them so we can validate they are not stale Devin IDs.
		const routerId = parts.length > 1 ? parts[1] : "";
		if (!ampId) {
			throw new Error(`invalid mapping line: ${line}`);
		}
		mapping.set(ampId, routerId);
	}
	return mapping;
}

describe("Amp plugin naming", () => {
	test("every Devin model used by a plugin is in the manifest", () => {
		const used = pluginDevinIds();
		expect(used.size).toBeGreaterThan(0);
		for (const id of used) {
			expect(ampModels.has(id)).toBe(true);
		}
	});

	test("every manifest Amp model has a canonical devin connection mapping", () => {
		const mapping = connectionMapping();
		for (const [ampId, routerId] of ampModels) {
			expect(mapping.get(ampId)).toBe(routerId);
			expect(routerId?.startsWith("devin/")).toBe(true);
		}
	});

	test("the mapping file has no extra or stale Devin entries", () => {
		for (const [ampId] of connectionMapping()) {
			if (ampId.startsWith("devin/")) {
				expect(ampModels.has(ampId)).toBe(true);
			}
		}
	});
});
