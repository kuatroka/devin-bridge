import { Database } from "bun:sqlite";
import { readFileSync } from "node:fs";

type CatalogModel = {
	id: string;
	aliases?: string[];
	router_id: string;
	router_aliases?: string[];
};

type Catalog = { models: CatalogModel[] };

type Provider = {
	name: string;
	apiType: string;
	baseUrl: string;
	prefix: string;
};

const catalog = JSON.parse(
	readFileSync(new URL("../catalog/devin-models.json", import.meta.url), "utf8"),
) as Catalog;

const provider = JSON.parse(
	readFileSync(new URL("./provider.json", import.meta.url), "utf8"),
) as Provider;

const BRIDGE_MODELS_URL =
	process.env.BRIDGE_MODELS_URL ?? "http://127.0.0.1:20130/v1/models";
const ROUTER_MODELS_URL =
	process.env.ROUTER_MODELS_URL ?? "http://127.0.0.1:20128/v1/models";

async function modelIds(url: string): Promise<Set<string>> {
	const response = await fetch(url);
	if (!response.ok) {
		throw new Error(`${url} -> HTTP ${response.status}`);
	}
	const payload = (await response.json()) as { data?: { id?: unknown }[] };
	return new Set(
		(payload.data ?? [])
			.map((item) => item.id)
			.filter((id): id is string => typeof id === "string"),
	);
}

async function main(): Promise<number> {
	const errors: string[] = [];

	const bridgeIds = await modelIds(BRIDGE_MODELS_URL);
	const routerIds = await modelIds(ROUTER_MODELS_URL);

	for (const model of catalog.models) {
		for (const id of [model.id, ...(model.aliases ?? [])]) {
			const canonicalId = `${provider.prefix}/${id}`;
			if (!bridgeIds.has(canonicalId)) {
				errors.push(`bridge missing ${canonicalId}`);
			}
		}

		if (!routerIds.has(model.router_id)) {
			errors.push(`9Router missing ${model.router_id}`);
		}
		for (const alias of model.router_aliases ?? []) {
			if (!routerIds.has(alias)) {
				errors.push(`9Router missing alias ${alias}`);
			}
		}
	}

	const db = new Database("/Users/yo_macbook/.9router/db/data.sqlite", {
		readonly: true,
	});
	try {
		const row = db
			.query("SELECT name, data FROM providerNodes WHERE name = ?")
			.get(provider.name) as { name: string; data: string } | null;

		if (!row) {
			errors.push(`provider node not found: ${provider.name}`);
		} else {
			const data = JSON.parse(row.data) as Record<string, unknown>;
			for (const key of ["apiType", "baseUrl", "prefix"] as const) {
				if (data[key] !== provider[key]) {
					errors.push(
						`provider ${key}: expected ${provider[key]}, found ${String(data[key])}`,
					);
				}
			}
		}
	} finally {
		db.close();
	}

	if (errors.length) {
		console.error("9Router verification failed:");
		for (const error of errors) {
			console.error(` - ${error}`);
		}
		return 1;
	}

	console.log(
		`9Router verification OK: ${catalog.models.length} models; bridge, 9Router, and provider node use ${provider.prefix}/.`,
	);
	return 0;
}

try {
	process.exit(await main());
} catch (error) {
	console.error(
		`9Router verification error: ${error instanceof Error ? error.message : String(error)}`,
	);
	process.exit(2);
}
