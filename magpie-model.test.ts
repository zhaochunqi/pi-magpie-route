import assert from "node:assert/strict";
import { test } from "node:test";
import {
	headerValue,
	statusLine,
	statusParts,
	MAGPIE_MODEL_HEADER,
} from "./magpie-model.ts";

test("header lookup is case-insensitive on both sides", () => {
	const doc = { "X-Magpie-Model": "opencode-go/kimi-k3" };
	const lower = { "x-magpie-model": "workbuddy-ai/step-5-preview" };
	const mixed = { "x-MAGPIE-model": "anthropic/claude-sonnet-5" };
	assert.equal(headerValue(doc, "x-magpie-model"), "opencode-go/kimi-k3");
	assert.equal(headerValue(lower, MAGPIE_MODEL_HEADER), "workbuddy-ai/step-5-preview");
	assert.equal(headerValue(mixed, "X-Magpie-Model"), "anthropic/claude-sonnet-5");
});

test("missing, blank and non-magpie headers mean 'no header'", () => {
	assert.equal(headerValue(undefined, "x-magpie-model"), undefined);
	assert.equal(headerValue({}, "x-magpie-model"), undefined);
	assert.equal(headerValue({ "x-magpie-model": "   " }, "x-magpie-model"), undefined);
	assert.equal(headerValue({ "x-other-model": "some/model" }, "x-magpie-model"), undefined);
});

test("header values are trimmed", () => {
	assert.equal(
		headerValue({ "x-magpie-model": "  opencode-go/kimi-k3\n" }, "x-magpie-model"),
		"opencode-go/kimi-k3",
	);
});

test("status parts split the label from the served model for colouring", () => {
	assert.deepEqual(statusParts({ served: " workbuddy-ai/step-5-preview " }), {
		label: "real:",
		model: "workbuddy-ai/step-5-preview",
	});
	assert.equal(statusParts({}), undefined);
});

test("before any request there is no status line", () => {
	assert.equal(statusLine({}), undefined);
	assert.equal(statusLine({ served: "   " }), undefined);
});

test("the status line marks the served model with real:", () => {
	assert.equal(statusLine({ served: "workbuddy-ai/step-5-preview" }), "real: workbuddy-ai/step-5-preview");
	assert.equal(statusLine({ served: "Kimi K3" }), "real: Kimi K3");
});
