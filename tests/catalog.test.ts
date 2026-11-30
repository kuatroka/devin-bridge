import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

import {
	DEEPSEEK_DEVIN_UIDS,
	MODEL_ALIASES,
	MODEL_IDS,
} from "../harnesses/droid/src/generated-catalog.ts";

type Model = {
	id: string;
	family: string;
	effort: string;
	aliases?: string[];
	router_id: string;
	router_aliases?: string[];
	amp_id: string | null;
	amp_maps_to: string | null;
	devin_uid: string | null;
	source: string;
};

type Catalog = {
	schema_version: number;
	provider: {
		router_prefix: string;
		amp_prefix: string;
	};
	models: Model[];
};

const catalogPath = new URL("../catalog/devin-models.json", import.meta.url);
const catalog = JSON.parse(readFileSync(catalogPath, "utf8")) as Catalog;

describe("model catalog", () => {
	test("schema and provider prefixes", () => {
		expect(catalog.schema_version).toBe(1);
		expect(catalog.provider.router_prefix).toBe("devin");
		expect(catalog.provider.amp_prefix).toBe("devin");
		expect(catalog.models.length).toBeGreaterThan(0);
	});

	test("model, router, and Amp IDs are unique", () => {
		const ids = catalog.models.map((model) => model.id);
		const routers = catalog.models.map((model) => model.router_id);
		const amps = catalog.models
			.map((model) => model.amp_id)
			.filter((id): id is string => Boolean(id));

		expect(new Set(ids).size).toBe(ids.length);
		expect(new Set(routers).size).toBe(routers.length);
		expect(new Set(amps).size).toBe(amps.length);
	});

	test("router and Amp names are derived from the canonical devin prefix", () => {
		for (const model of catalog.models) {
			const aliases = model.aliases ?? [];
			expect(model.router_id).toBe(`devin/${model.id}`);
			expect(model.router_aliases ?? []).toEqual(
				aliases.map((alias) => `devin/${alias}`),
			);
			expect(model.source).toBe("devin");

			if (model.amp_id) {
				expect(model.amp_id.startsWith("devin/")).toBe(true);
				expect(model.amp_maps_to).toBe(model.router_id);
			} else {
				expect(model.amp_maps_to).toBeNull();
			}
		}
	});

	test("the effort floor is high, xhigh and max", () => {
		const forbidden = new Set(["none", "minimal", "low", "medium"]);
		for (const model of catalog.models) {
			expect(forbidden.has(model.effort)).toBe(false);
		}
		const swe21 = catalog.models.filter((model) => model.family === "swe-2-1");
		expect(swe21.map((model) => model.effort).sort()).toEqual([
			"high",
			"max",
			"xhigh",
		]);
		for (const model of swe21) {
			expect(model.id).toBe(`swe-2-1-${model.effort}`);
			expect(model.router_id).toBe(`devin/swe-2-1-${model.effort}`);
			expect(model.amp_id).toBe(model.router_id);
			expect(model.amp_maps_to).toBe(model.router_id);
		}
	});

	test("generated bridge catalog matches the manifest", () => {
		const expectedIds = new Set<string>();
		const expectedAliases: Record<string, string> = {};
		const expectedDeepSeek: Record<string, string> = {};

		for (const model of catalog.models) {
			expectedIds.add(model.id);
			for (const alias of model.aliases ?? []) {
				expectedIds.add(alias);
				expectedAliases[alias] = model.id;
			}
			if (model.devin_uid) {
				expectedDeepSeek[model.id] = model.devin_uid;
			}
		}

		expect([...MODEL_IDS].sort()).toEqual([...expectedIds].sort());
		expect(MODEL_ALIASES).toEqual(expectedAliases);
		expect(DEEPSEEK_DEVIN_UIDS).toEqual(expectedDeepSeek);
	});

	test("catalog has no token-like literals", () => {
		const raw = readFileSync(catalogPath, "utf8");
		expect(
			/(sk-[A-Za-z0-9]{10,}|ghp_[A-Za-z0-9]{20,}|xox[baprs]-|AKIA[0-9A-Z]{16})/.test(
				raw,
			),
		).toBe(false);
	});
});
