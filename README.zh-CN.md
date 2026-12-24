# pi-magpie-route

[![npm 月下载量](https://badgen.net/npm/dm/pi-magpie-route)](https://www.npmjs.com/package/pi-magpie-route) [![npm 版本](https://badgen.net/npm/v/pi-magpie-route)](https://www.npmjs.com/package/pi-magpie-route) [![GitHub Release](https://badgen.net/github/release/zhaochunqi/pi-magpie-route)](https://github.com/zhaochunqi/pi-magpie-route/releases) [![Node.js](https://img.shields.io/node/v/pi-magpie-route)](https://www.npmjs.com/package/pi-magpie-route) [![许可证](https://badgen.net/github/license/zhaochunqi/pi-magpie-route)](https://github.com/zhaochunqi/pi-magpie-route/blob/main/LICENSE)

pi 扩展：显示 magpie **实际跑的模型**，而不是你选的那个组名。

pi 走 magpie 的 *group* 模型（比如「先用免费再付费」）时，pi 只知道组名——真正是谁接的这次请求是看不见的。magpie 会在 `X-Magpie-Model` 响应头里给出具体成员（如 `workbuddy-ai/step-5-preview`、`opencode-go/kimi-k3`）。本扩展读这个头，把真实模型放到你能看见的地方。

[English](README.md)

## 效果

![pi 在 footer 下方显示真实上游模型](docs/status-line.png)

footer 下多一行状态（`setStatus`），用 `real:` 打头，明确表示「实际跑的是这个」：

```
real: workbuddy-ai/step-5-preview
```

选中的模型 pi 的 footer 本来就在显示，这一行只补「实际谁答的」，不再重复「你选了什么」：没有 `(group: …)` 后缀；还没请求过就整行不显示。

- `real:` 用暗色（dim）、模型名用绿色，和 `pi-soul`（紫色）等其他 footer 状态行区分开。
- 扩展只负责界面显示：不提供命令，也不提供 agent 工具。

## 要求

- 带 `after_provider_response` 事件和 footer `setStatus` 的 pi 版本。
- 正在运行的 [magpie](https://usemagpie.ai) 网关。扩展只读 `X-Magpie-Model` 响应头，无需任何配置。

## 安装

从 npm 安装：

```bash
pi install npm:pi-magpie-route
```

或者从 git 安装：

```bash
pi install git:github.com/zhaochunqi/pi-magpie-route
```

写入 `~/.pi/agent/settings.json` 的 `packages`；重开 pi 或 `/reload` 生效。升级：`pi update`。

临时试用（不写 settings）：

```bash
pi -e npm:pi-magpie-route
```

## 实现

- `index.ts` —— pi 扩展胶水：`session_start` / `model_select` 清空旧值，`after_provider_response` 读 `X-Magpie-Model` 并重绘。
- `magpie-model.ts` —— 纯函数：响应头查找与状态行文本（无 pi、无 I/O，可直接单测）。
- `magpie-model.test.ts` —— 单测。

头查找**忽略大小写**：文档写的是 `X-Magpie-Model`，但服务端可以随便发；空值按「没有这个头」处理。

## 限制

- 显示的是当前会话**最后一次响应**的模型：切换模型会清空这一行，直到下一次请求；返回里没有 `X-Magpie-Model` 头的模型什么都不显示。
- 只显示实际接单的成员；你请求的组名留在 pi 自己的 footer 模型名里。
- 只读：不发模型请求、不改路由。

## 开发

```bash
node --test magpie-model.test.ts
```

## 相关

- [dsh-magpie-route](https://github.com/zhaochunqi/dsh-magpie-route) —— 同样的东西给 DeepSeek Harness（`dsh`）用：把 magpie 路由组背后的真实上游路由显示在输入框下方。

## 许可

[MIT](LICENSE)
