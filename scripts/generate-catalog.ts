import { readFileSync, writeFileSync } from "node:fs";

type CatalogModel = {
	id: string;
	aliases?: string[];
	devin_uid?: string | null;
};

type Catalog = {
	schema_version: number;
	models: CatalogModel[];
};

const catalog = JSON.parse(
	readFileSync(new URL("../catalog/devin-models.json", import.meta.url), "utf8"),
) as Catalog;

if (catalog.schema_version !== 1) {
	throw new Error(`unsupported catalog schema_version: ${catalog.schema_version}`);
}

const ids = new Set<string>();
const aliases: Record<string, string> = {};
const deepseekUids: Record<string, string> = {};

for (const model of catalog.models) {
	ids.add(model.id);
	for (const alias of model.aliases ?? []) {
		ids.add(alias);
		aliases[alias] = model.id;
	}
	if (model.devin_uid) {
		deepseekUids[model.id] = model.devin_uid;
	}
}

const sortedIds = [...ids].sort();
const output = `// Generated from catalog/devin-models.json. Do not edit by hand.\n// Run: bun run generate\n\nexport const MODEL_IDS = ${JSON.stringify(sortedIds, null, 2)} as const;\n\nexport const MODEL_ALIASES: Record<string, string> = ${JSON.stringify(aliases, null, 2)};\n\nexport const DEEPSEEK_DEVIN_UIDS: Record<string, string> = ${JSON.stringify(deepseekUids, null, 2)};\n`;

writeFileSync(
	new URL("../harnesses/droid/src/generated-catalog.ts", import.meta.url),
	output,
);
console.log(
	`Generated harnesses/droid/src/generated-catalog.ts: ${sortedIds.length} bridge IDs, ${Object.keys(aliases).length} aliases, ${Object.keys(deepseekUids).length} DeepSeek UIDs`,
);
