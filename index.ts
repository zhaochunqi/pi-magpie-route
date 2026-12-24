/**
 * pi-magpie-route
 *
 * When pi talks to magpie through a *group* model (e.g. "先用免费再付费"),
 * pi only knows the group name, not which member actually served the request.
 * magpie reports the concrete model in the `X-Magpie-Model` response header
 * (e.g. "workbuddy-ai/step-5-preview" or "opencode-go/kimi-k3").
 *
 * This extension captures that header and shows the real model name in a pi
 * status line, so you always know what actually ran. It is display-only: no
 * command and no agent tool.
 *
 * The header parsing and text formatting live in `magpie-model.ts`; this file
 * is only the pi glue (events, status line).
 */

import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";
import {
	headerValue,
	MAGPIE_MODEL_HEADER,
	statusParts,
	type CurrentModel,
} from "./magpie-model.ts";

const STATUS_KEY = "magpie-route";

export default function magpieRoute(pi: ExtensionAPI): void {
	let served: string | undefined;

	function current(): CurrentModel {
		return { served };
	}

	function render(ctx: ExtensionContext | undefined): void {
		if (!ctx?.hasUI) return;
		const parts = statusParts(current());
		if (!parts) {
			ctx.ui.setStatus(STATUS_KEY, undefined);
			return;
		}
		// Keep the line quiet next to soul's violet: dim label, green model.
		const { theme } = ctx.ui;
		ctx.ui.setStatus(
			STATUS_KEY,
			`${theme.fg("dim", parts.label)} ${theme.fg("success", parts.model)}`,
		);
	}

	pi.on("session_start", (_event, ctx) => {
		served = undefined;
		render(ctx);
	});

	pi.on("model_select", (_event, ctx) => {
		served = undefined;
		render(ctx);
	});

	pi.on("after_provider_response", (event, ctx) => {
		const reported = headerValue(event.headers, MAGPIE_MODEL_HEADER);
		if (reported) served = reported;
		render(ctx);
	});
}
