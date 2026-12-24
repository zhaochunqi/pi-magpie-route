import assert from "node:assert/strict";
import { test } from "node:test";
import {
	commandLine,
	groupLabel,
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

test("group label prefers the display name, then the id, then a placeholder", () => {
	assert.equal(groupLabel({ name: "Free first", id: "group/free-first" }), "Free first");
	assert.equal(groupLabel({ id: "group/free-first" }), "group/free-first");
	assert.equal(groupLabel({ name: "   " }), "model");
	assert.equal(groupLabel(undefined), "model");
});

test("before any request there is no status line", () => {
	assert.equal(statusLine({ group: "Free first" }), undefined);
	assert.equal(statusLine({ group: "Free first", served: "   " }), undefined);
});

test("a group model shows only the member that actually ran", () => {
	assert.equal(
		statusLine({ group: "Free first", served: "workbuddy-ai/step-5-preview" }),
		"real: workbuddy-ai/step-5-preview",
	);
});

test("the served model equals the selection: still just the served model", () => {
	assert.equal(statusLine({ group: "Kimi K3", served: "Kimi K3" }), "real: Kimi K3");
});

test("a plain model is reported without a group suffix", () => {
	assert.equal(
		statusLine({ group: "Kimi K3", served: "opencode-go/kimi-k3" }),
		"real: opencode-go/kimi-k3",
	);
});

test("status parts split the label from the served model for colouring", () => {
	assert.deepEqual(statusParts({ group: "Free first", served: " workbuddy-ai/step-5-preview " }), {
		label: "real:",
		model: "workbuddy-ai/step-5-preview",
	});
	assert.equal(statusParts({ group: "Free first" }), undefined);
});

test("command output distinguishes 'ran' from 'nothing yet'", () => {
	assert.equal(
		commandLine({ group: "Free first", served: "workbuddy-ai/step-5-preview" }),
		"magpie ran: workbuddy-ai/step-5-preview (selected group: Free first)",
	);
	assert.equal(commandLine({ group: "Free first" }), "no request yet; selected group: Free first");
});
