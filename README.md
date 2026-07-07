# AILB AIStudio

AILB AIStudio 是一个面向企业 AI 研发场景的多租户在线开发平台。平台以工作空间为组织和权限边界，为算法工程师、数据科学家、工作空间管理员及平台管理员提供资源、镜像、存储、开发容器、监控和审计能力。

当前仓库实现了可运行的 V1 骨架，包括登录认证、角色权限、开发操作台、管理控制台、REST API、CCE 编排 dry-run 和 PostgreSQL 初始化迁移。

## 功能概览

- 开发操作台：工作空间切换、镜像与存储查看、开发容器生命周期操作、配额监控和告警。
- 管理控制台：节点池与资源规格、全局监控、工作空间管理、用户角色和审计记录。
- 权限模型：区分 `PlatformAdmin`、`WorkspaceAdmin`、`Developer` 等全局与工作空间角色。
- 登录认证：使用短期 JWT、HttpOnly Cookie 和 CSRF Token；只有 `PlatformAdmin` 可以访问管理控制台。
- 容器编排：通过 CCE 适配层生成创建、启动、停止、重启和删除容器的 dry-run 计划。
- 数据库设计：提供用户、角色、工作空间、镜像、存储、容器、节点池和审计等 PostgreSQL 表结构。

> 当前阶段说明：本地启动默认使用内存中的演示数据，不连接数据库；CCE 操作仅生成 dry-run 计划。本地账号来自环境变量，尚未接入企业统一身份源和数据库用户表。

## 技术栈

| 层级 | 技术 |
| --- | --- |
| 前端 | React 18、TypeScript、Ant Design 6、Vite 8、Vitest |
| 后端 | Java 17、Spring Boot 3.3、Spring Security、Spring Validation |
| 数据库 | PostgreSQL、Flyway、Spring Data JPA |
| API 契约 | OpenAPI 3.0 |

## 项目结构

```text
backend/      Spring Boot 后端应用
frontend/     React + TypeScript 前端应用
docs/         架构、API、安全、数据库和测试文档
scripts/      本地启动与验证脚本
.agents/      项目级 Codex Skills
.codex/       项目级 Codex 规则与 Hooks
```

更完整的技术方案见 [docs/ailb.md](docs/ailb.md)，API 契约见 [docs/api/openapi.yaml](docs/api/openapi.yaml)。

## 环境要求

- JDK 17 或兼容的更高版本
- Maven 3.9+
- Node.js `^20.19.0` 或 `>=22.12.0`
- npm 10+
- PostgreSQL 仅在数据库模式下需要

确认本机环境：

```bash
java -version
mvn -version
node --version
npm --version
```

## 安装依赖

后端依赖由 Maven 在首次构建或启动时自动解析。前端首次运行前安装依赖：

```bash
cd frontend
npm ci
```

## 本地启动

建议分别打开两个终端，在项目根目录执行以下命令。

### 启动后端

先注入本地管理员账号和 JWT 签名密钥。可以复制本地配置模板，`.env.local` 已被 Git 忽略：

```bash
cp .env.example .env.local
chmod 600 .env.local
```

编辑 `.env.local`，填写 `AILB_ADMIN_PASSWORD`，并通过以下命令生成 `AILB_JWT_SECRET`：

```bash
openssl rand -hex 32
```

也可以直接通过环境变量注入。不要将真实密码或密钥提交到仓库：

```bash
export AILB_ADMIN_USERNAME='admin'
export AILB_ADMIN_PASSWORD='<local-password>'
export AILB_JWT_SECRET="$(openssl rand -hex 32)"
```

如需验证普通用户权限，可选配置开发者账号：

```bash
export AILB_DEVELOPER_USERNAME='developer'
export AILB_DEVELOPER_PASSWORD='<local-password>'
export AILB_DEVELOPER_DISPLAY_NAME='开发用户'
```

启动后端：

```bash
./scripts/dev-backend.sh
```

等价命令：

```bash
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=local
```

`local` Profile 会禁用 DataSource、JPA 和 Flyway，后端使用演示业务数据运行，因此无需提前安装 PostgreSQL。账号密码不会写入日志，JWT 密钥必须至少包含 32 个字符。

### 启动前端

```bash
./scripts/dev-frontend.sh
```

等价命令：

```bash
cd frontend
npm run dev -- --host 127.0.0.1
```

前端开发服务器会将 `/api` 请求代理到 `http://127.0.0.1:8080`。

### 本地访问地址

| 服务 | 地址 |
| --- | --- |
| 前端页面 | <http://127.0.0.1:5173/> |
| 后端 API | <http://127.0.0.1:8080/api> |
| 系统状态 | <http://127.0.0.1:8080/api/system/status> |
| 健康检查 | <http://127.0.0.1:8080/actuator/health> |
| 平台概览 API | <http://127.0.0.1:8080/api/platform/overview> |

可以通过以下命令检查服务：

```bash
curl http://127.0.0.1:8080/actuator/health
curl http://127.0.0.1:8080/api/system/status
```

## PostgreSQL 模式

数据库迁移位于：

```text
backend/src/main/resources/db/migration/
```

当前初始迁移为 `V1__init_schema.sql`。连接 PostgreSQL 时，不要启用 `local` Profile；Spring Boot 启动后会由 Flyway 自动执行迁移。

先在 PostgreSQL 中创建独立的数据库和最小权限用户，然后设置连接参数：

```bash
export AILB_DB_URL='jdbc:postgresql://localhost:5432/ailb'
export AILB_DB_USERNAME='ailb'
export AILB_DB_PASSWORD='<local-password>'

cd backend
mvn spring-boot:run
```

默认连接配置位于 `backend/src/main/resources/application.yml`。共享或生产环境必须通过安全的配置管理方式注入凭据，不应使用仓库中的本地默认值。

> 持久化现状：迁移脚本和数据库依赖已经存在，但当前业务服务尚未实现 JPA Entity/Repository，API 仍返回演示数据。完成数据库实例和迁移并不代表业务数据已经持久化。

## 认证说明

- 用户通过 `/api/auth/login` 登录，后端验证环境变量中配置的账号。
- 登录成功后，后端签发短期 JWT，并通过 `HttpOnly`、`SameSite=Lax` Cookie 返回。
- 所有修改请求需要 CSRF Token；前端会自动获取并添加请求头。
- 前端只负责权限展示，后端会过滤普通用户不可见的节点池和审计数据。
- 只有 `PlatformAdmin` 可以看到并进入管理控制台。
- 退出登录会清除浏览器中的访问令牌 Cookie。

生产环境应设置 `AILB_SECURE_COOKIE=true` 并仅通过 HTTPS 提供服务。当前本地账号适用于开发和联调；正式部署需要接入企业 IAM、OIDC 或 LDAP，并增加账号持久化、令牌吊销和登录审计。

## 验证与测试

在项目根目录运行全部已配置检查：

```bash
./scripts/verify.sh
```

也可以分别执行：

```bash
cd backend
mvn test
```

```bash
cd frontend
npm run typecheck
npm run lint
npm test
npm run build
```

## 常见问题

### 端口被占用

默认端口为后端 `8080`、前端 `5173`。检查端口：

```bash
lsof -nP -iTCP:8080 -sTCP:LISTEN
lsof -nP -iTCP:5173 -sTCP:LISTEN
```

后端可以通过 `PORT` 环境变量修改端口。前端端口可通过 Vite 启动参数调整，但同时需要更新代理或访问地址。

### 前端能打开但接口请求失败

确认后端已监听 `8080`，并检查 `/actuator/health`。前端开发代理配置位于 `frontend/vite.config.ts`。

### 启动时报数据库连接失败

本地演示模式请使用 `./scripts/dev-backend.sh`。需要连接 PostgreSQL 时，请确认数据库实例、数据库名、账号权限及 `AILB_DB_*` 环境变量均已正确配置。

## 相关文档

- [技术方案](docs/ailb.md)
- [项目结构约定](docs/project-structure.md)
- [OpenAPI 契约](docs/api/openapi.yaml)
- [API 设计规范](docs/api-guidelines.md)
- [数据库规范](docs/database-guidelines.md)
- [安全规范](docs/security-guidelines.md)
- [测试规范](docs/testing-expectations.md)
