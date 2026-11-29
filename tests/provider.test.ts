import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

type Provider = {
	schema_version: number;
	name: string;
	apiType: string;
	baseUrl: string;
	prefix: string;
	authType: string;
	credential_storage: string;
	model_discovery: string;
};

const providerPath = new URL("../9router/provider.json", import.meta.url);
const provider = JSON.parse(readFileSync(providerPath, "utf8")) as Provider;

describe("9Router provider declaration", () => {
	test("declares the canonical devin provider node", () => {
		expect(provider.schema_version).toBe(1);
		expect(provider.name).toBe("Devin bridge");
		expect(provider.apiType).toBe("chat");
		expect(provider.baseUrl).toBe("http://127.0.0.1:20130/v1");
		expect(provider.prefix).toBe("devin");
		expect(provider.authType).toBe("apikey");
	});

	test("keeps credentials out of the repo", () => {
		expect(provider.credential_storage).toContain("never commit");
		const raw = readFileSync(providerPath, "utf8");
		expect(
			/(sk-[A-Za-z0-9]{10,}|ghp_[A-Za-z0-9]{20,}|xox[baprs]-|AKIA[0-9A-Z]{16})/.test(
				raw,
			),
		).toBe(false);
	});

	test("discovers models from the bridge", () => {
		expect(provider.model_discovery).toContain("/v1/models");
	});
});
