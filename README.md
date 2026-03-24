# bilibiliForAmber

基于 Node.js + Egg.js 的 Bilibili 数据采集与服务系统。

## 项目简介

bilibiliForAmber 旨在为 Bilibili 相关数据的采集、分析与服务提供一站式解决方案。系统采用 Egg.js 作为后端框架，支持多种采集任务、数据存储与 API 服务，便于二次开发和集成。

## 框架结构

- `init/`：主应用目录
  - `app/`：核心代码（controller、service、model、router 等）
  - `config/`：配置文件（如 config.default.js、plugin.js）
  - `test/`、`logs/`、`public/`、`view/` 等
  - `package.json`、`README.md` 等
- `docker/`：Docker 部署相关（如 frpc、node 镜像与脚本）
- `.config/`、`.local/`、`.npminstall_tarball/` 等：本地配置与缓存
- `.vscode/`：VS Code 配置

## 主要功能
- Bilibili 视频、用户、弹幕等数据采集
- 定时任务与多源数据抓取
- 数据存储与索引优化
- RESTful API 服务，便于前端或第三方系统调用
- Docker 一键部署支持

## 快速开始

1. 安装依赖：
   ```bash
   npm install
   ```
2. 启动服务：
   ```bash
   npm run dev
   ```
3. 访问默认端口（如 http://localhost:7001/）

## 设计思路
- 采用 Egg.js 框架，结构清晰，易于扩展
- 采集任务与服务解耦，便于横向扩展
- 支持多环境部署（本地、Docker、云端）
- 配置灵活，适配多种采集与服务场景

## 贡献
欢迎提交 issue 或 PR 以完善本项目。

## License
MIT
