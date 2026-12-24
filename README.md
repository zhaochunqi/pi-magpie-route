# pi-magpie-route

[![npm downloads](https://badgen.net/npm/dm/pi-magpie-route)](https://www.npmjs.com/package/pi-magpie-route) [![npm version](https://badgen.net/npm/v/pi-magpie-route)](https://www.npmjs.com/package/pi-magpie-route) [![GitHub release](https://badgen.net/github/release/zhaochunqi/pi-magpie-route)](https://github.com/zhaochunqi/pi-magpie-route/releases) [![Node.js](https://img.shields.io/node/v/pi-magpie-route)](https://www.npmjs.com/package/pi-magpie-route) [![license](https://badgen.net/github/license/zhaochunqi/pi-magpie-route)](https://github.com/zhaochunqi/pi-magpie-route/blob/main/LICENSE)

A [pi](https://pi.dev) extension that shows the model magpie **actually ran**, instead of the group name you picked.

When pi talks to magpie through a *group* model (e.g. "先用免费再付费"), pi only ever knows the group name — whichever member served the request is invisible. magpie reports it in the `X-Magpie-Model` response header (e.g. `workbuddy-ai/step-5-preview`, `opencode-go/kimi-k3`). This extension reads that header and puts the real model where you can see it.

[中文说明](README.zh-CN.md)

## What it looks like

![pi showing the real upstream model under its footer](docs/status-line.png)

A status line appears below the footer (`setStatus`), marked with `real:` so it reads as the model that actually ran:

```
real: workbuddy-ai/step-5-preview
```

The selected model is already in pi's footer, so this line adds the answer without repeating the question: no `(group: …)` suffix, and the line is absent until a response has been seen.

- `real:` is dim and the model is green, so the line stays visually separate from other footer statuses such as `pi-soul` (violet).
- The extension is display-only: no command and no agent tool.

## Requirements

- A pi version that provides the `after_provider_response` event and footer `setStatus`.
- A running [magpie](https://usemagpie.ai) gateway. The extension reads the `X-Magpie-Model` response header, so there is nothing to configure.

## Install

Install from npm:

```bash
pi install npm:pi-magpie-route
```

Or from git:

```bash
pi install git:github.com/zhaochunqi/pi-magpie-route
```

This writes a `packages` entry to `~/.pi/agent/settings.json`. Restart pi or run `/reload` to pick it up. Update later with `pi update`.

Try it for a single session without touching settings:

```bash
pi -e npm:pi-magpie-route
```

## How it works

- `index.ts` — the pi extension glue: `session_start` / `model_select` reset the value, `after_provider_response` reads `X-Magpie-Model` and redraws.
- `magpie-model.ts` — pure functions: header lookup and status-line text (no pi, no I/O, directly unit-testable).
- `magpie-model.test.ts` — unit tests.

Header lookup is **case-insensitive**, because the header name is documented as `X-Magpie-Model` while servers are free to send any casing. Blank values are treated as "no header".

## Limitations

- Shows the **last response** of the current session: switching models clears the line until the next request, and a model that returns no `X-Magpie-Model` header shows nothing.
- Only the served member is shown; the requested group stays in pi's own footer model name.
- Read-only: it sends no model request and changes no routing.

## Development

```bash
node --test magpie-model.test.ts
```

## Related

- [dsh-magpie-route](https://github.com/zhaochunqi/dsh-magpie-route) — the same idea for DeepSeek Harness (`dsh`): shows the real upstream route behind a magpie routing group in the composer dock.

## License

[MIT](LICENSE)
