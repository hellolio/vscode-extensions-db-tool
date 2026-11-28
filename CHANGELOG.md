# Change Log

All notable changes to the "db-tool" extension will be documented in this file.

Check [Keep a Changelog](http://keepachangelog.com/) for recommendations on how to structure this file.

## [0.2.1]

- 将 `edit-html-like-excel` 子项目合并入主仓库，不再以 git submodule 管理
- 修复 webview 构建：`App.tsx` 引用 `./App` 与 `app.ts` 大小写冲突导致 `tsc -b` 失败
- webview 构建接入 `vscode:prepublish`，打包时自动生成 `dist`
- 显式声明 `nanoid` 依赖，移除误提交的 `src/App.js.map`

## [Unreleased]

- Initial release
