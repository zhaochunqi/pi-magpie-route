/**
 * Pure "which model actually ran" logic for pi-magpie-route.
 *
 * No pi APIs, no I/O, no network: everything here is a deterministic function
 * of the response headers so it can be unit-tested with `node --test`.
 * `index.ts` holds the pi glue on top of these helpers.
 */

/** Response header magpie sets to the model that actually served a group request. */
export const MAGPIE_MODEL_HEADER = "x-magpie-model";

/** What the status line knows about the current turn. */
export interface CurrentModel {
	/** The member magpie reported, once a response has been seen. */
	served?: string;
}

/**
 * Case-insensitive header lookup. Fetch and OpenAI-compatible servers differ in
 * the casing they send, and the header name in the docs is `X-Magpie-Model`,
 * so the comparison ignores case on both sides. An absent or blank value
 * counts as "no header" rather than an empty model name.
 */
export function headerValue(
	headers: Record<string, string> | undefined,
	name: string = MAGPIE_MODEL_HEADER,
): string | undefined {
	if (!headers) return undefined;
	const target = name.toLowerCase();
	for (const [key, value] of Object.entries(headers)) {
		if (key.toLowerCase() !== target) continue;
		const text = value?.trim();
		return text ? text : undefined;
	}
	return undefined;
}

/** Footer status parts, so the pi glue can colour the label and the model
 *  separately without the pure logic knowing about themes. */
export interface StatusParts {
	label: string;
	model: string;
}

/** The pieces of the footer status; `undefined` before any response. */
export function statusParts({ served }: CurrentModel): StatusParts | undefined {
	const model = served?.trim();
	return model ? { label: "real:", model } : undefined;
}

/**
 * The footer status under the footer: the member magpie reported, marked with
 * a short `real:` label so it reads as "this is what actually ran" next to the
 * model name pi already shows. The selected model stays out of this line: pi's
 * footer already displays it, and a `(group: …)` suffix would only repeat it.
 * Before any response there is nothing to add, so no status line is shown.
 *
 * `undefined` clears the status line (`ctx.ui.setStatus(key, undefined)`).
 */
export function statusLine(current: CurrentModel): string | undefined {
	const parts = statusParts(current);
	return parts ? `${parts.label} ${parts.model}` : undefined;
}
