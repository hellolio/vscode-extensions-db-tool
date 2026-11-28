# DBTool - VS Code Database Explorer

Edit database data in a spreadsheet-like view directly within VS Code. Intuitive like Excel.

![Demo](resources/demo.gif)

Currently supports PostgreSQL, with more databases coming soon.

## Features

- Connect to PostgreSQL databases
- Browse schemas and tables
- Edit data in a spreadsheet view
- Execute queries

## Installation

VS Code Marketplace or manual install:
`code --install-extension db-tool-0.2.1.vsix`

## Development

Requires Node.js 22+.

```bash
npm install              # 安装根项目依赖
npm run build:webview    # 构建 webview（media/tableView/edit-html-like-excel）
npm run compile          # 编译扩展 TypeScript
```

开发调试：在 VS Code 中按 `F5` 启动扩展宿主。

webview 的源码位于 `media/tableView/edit-html-like-excel`，是一个独立的 Vite + React 项目，
但作为主仓库的普通目录管理（不是 submodule）。它单独开发时可以：

```bash
cd media/tableView/edit-html-like-excel
npm install
npm run dev              # Vite 开发服务器
npm run build            # 产出 dist，扩展运行时读取该目录
```

`dist` 不纳入版本控制，由 `vscode:prepublish` 在打包时自动构建。

## Publishing

发布走 GitHub Actions 的 Trusted Publishing（OIDC），无需 PAT。

1. 更新 `package.json` 的 `version`
2. 提交并推送 tag：

```bash
git tag v0.2.2
git push origin v0.2.2
```

也可以在 Actions 页面手动触发 `Publish Extension` 工作流，勾选 pre-release 可发预发布版。

首次配置需在 Marketplace 发布者管理页创建 Trusted Publishing 策略，填写：

| 字段 | 值 |
|---|---|
| Repository owner | `hellolio` |
| Repository | `vscode-extensions-db-tool` |
| Workflow | `publish.yml` |
| Environment | 留空 |
