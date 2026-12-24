# pi-magpie-current-model

A [pi](https://pi.dev) extension that shows the model magpie **actually ran**, instead of the group name you picked.

When pi talks to magpie through a *group* model (e.g. "先用免费再付费"), pi only ever knows the group name — whichever member served the request is invisible. magpie reports it in the `X-Magpie-Model` response header (e.g. `workbuddy-ai/step-5-preview`, `opencode-go/kimi-k3`). This extension reads that header and puts the real model where you can see it.

[中文说明](README.zh-CN.md)

## What it looks like

A status line appears below the footer (`setStatus`) with only the model magpie actually ran:

```
workbuddy-ai/step-5-preview
```

The selected model is already in pi's footer, so this line adds the answer without repeating the question: no `magpie:` prefix, no `(group: …)` suffix. Before the first response there is nothing to add, so the line is absent instead of echoing the selection.

`/magpie-model` prints the full picture on demand as a notification:

```
magpie ran: workbuddy-ai/step-5-preview (selected group: Free first)
```

## Install

Install as a pi package (git source):

```bash
pi install git:github.com/zhaochunqi/pi-magpie-current-model
```

This writes a `packages` entry to `~/.pi/agent/settings.json`. Restart pi or run `/reload` to pick it up. Update later with `pi update`.

Try it for a single session without touching settings:

```bash
pi -e git:github.com/zhaochunqi/pi-magpie-current-model
```

## How it works

- `index.ts` — the pi extension glue: `session_start` / `model_select` reset the value, `after_provider_response` reads `X-Magpie-Model` and redraws.
- `magpie-model.ts` — pure functions: header lookup, group label, status-line and command text (no pi, no I/O, directly unit-testable).
- `magpie-model.test.ts` — unit tests.

- Header lookup is **case-insensitive**, because the header name is documented as `X-Magpie-Model` while servers are free to send any casing. Blank values are treated as "no header".
- `/magpie-model` has no `ctx.ui` dependency for the value itself, so it also answers meaningfully in `print` / `json` modes where there is no UI to notify.

## Development

```bash
node --test magpie-model.test.ts
```

## License

[MIT](LICENSE)
