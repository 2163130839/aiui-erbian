# 《耳边精讲》AIUI Agent

一个语音优先、眼镜近眼显示的**题库辅导**Agent 工程，包含 Home、Tutor、Mistakes 页面，`1x2` overlay 复习卡片，前台 Session Worker、本地会话存储、Node 可测的三级提示状态机以及离线演示样例。

> **重要数据范围说明：**策划案提到量子/普通物理，但当前 `../../competitions-2027/rokid/backend/` 的真实数据是政治类演示题库（13 个 API、31 个案例、24 道演示练习、31 条易错点）；案例也注明不是真题/教材原文。这个 Agent 因此保持科目无关，不声称物理题库已经接入。内置离线样例仅是该后端中的一条政治演示案例。替换题库前不得据此宣称多学科或量子/物理内容已可用。

## 工程文件

- `AGENTS.md`：三级提示、检查点升级门禁、最终答案边界、题库外诚实回应。
- `app.json` / `app.js` / `app.wxss` / `package.json`：Agent 入口、全局配置和基础样式。
- `pages/`：入口、三级辅导、错题/卡点页；`widgets/review-card/`：复习入口卡片。
- `workers/session-sync.js`：只恢复/写入短期会话，不做界面绘制或网络请求。
- `services/`：超时网络适配、离线样例、平台存储适配和纯状态机。
- `tests/tutor-flow.test.mjs`：纯 Node 内置测试，无依赖安装。
- `listing/submission-copy.md`：上架文案、权限/隐私声明和截图核对清单。

状态机只接受 `START → L1 → 检查点 → L2 → 检查点 → L3 → 检查点`。失败、不确定或不合法事件不会升级；L3 完成后也不会输出最后判断/计算。由于后端练习回答接口会写入共享错题文件，当前未做用户隔离时不会向该接口发送用户答案。只有内置演示题使用本地原始 rubric 做逐字分阶段比对（不是语义评分）；其他远端题在提供安全隔离评分前不会升级。

## 导入 AIUI Studio / Editor

1. 在 AIUI Studio/Editor 登录你的账号，创建或打开一个当前版本的 AIUI Agent 工程。若 Studio 只支持脚手架工程，不要从普通小程序模板起步。
2. 用当前脚手架确认它要求的 `app.json`、`app.js`、`app.wxss`、`package.json` 结构；把本目录内容导入/复制到工程根目录。**保留脚手架生成的必要字段**，再将本工程的页面、Widget、Worker 条目合并进去。
3. 按下方“需脚手架验证的字段”逐项对齐 schema、事件绑定、权限标识和 Worker 生命周期；不要把本目录示例字段当成已通过平台校验的事实。
4. 登录/用户身份和 Agent ID 不在源码中硬编码。创建完 Agent 后，按“Agent ID 获取步骤”从项目进度页取值并填入赛事/平台要求的字段。
5. 先 Studio 预览和模拟按键，再在目标眼镜上走 Rokid AI App 的官方调试/安装流程。根据当前 App 版本选择实际菜单，安装后记录设备和版本结果；本仓库没有声称已经真机验证。

### 需脚手架验证的字段

本次无法替代当前 AIUI 工具链做 schema 检查，下面字段/行为必须在脚手架和 `aix check` 中确认：

- `app.json` 的 `widgets` 对象形状，以及 `path`、`family: "1x2"`、`placement: "overlay"` 是否为当前名称。
- `agentWorkers` 对象中的 `name`、`script`、`trigger: { "type": "open" }`、`lifetime: "foreground"` 与当前版本是否匹配；官方脚手架可能要求不同字段。
- `window` 配置键和 `permissions: ["microphone"]` 权限 token；只保留审核实际需要的权限。
- `.ink` 中 `<script setup>`、`bindtap`/`bindinput`、`wx:for`、`wx:if`、`input`、`wx.navigateTo`、`App(...)` 的当前支持写法。
- `wx.speech.startRecognition()` 返回值及错误回调形状；页面已提供不可用时的文字输入提示。
- Worker 的启动/消息/关闭钩子签名，以及 SDK 的 JS 模块加载方式；Worker 当前只实现无界面会话持久化。
- Green 显示的字号、边距、按钮尺寸、Widget overlay 定位，必须在预览和眼镜上验证可读性与可达性。

### AIX 检查、预览、打包

在 AIUI 工程根目录使用官方 CLI（本次未安装 CLI，也未执行这些命令）：

```sh
aix check
aix preview
aix pack
```

先解决 `aix check` 报告的 schema/资源错误，再预览页面与按钮路径，最后打包。将包版本、检查结果、包文件校验值和真机验证结果记录到提交材料。不要把未执行的命令描述成已通过。

### 真机安装

在 Rokid AI App 关联目标眼镜并使用当前官方提供的 Agent 调试/安装入口，导入 `aix pack` 生成的包，按提示授权麦克风。实际入口名可能随 App 版本变化，以当前客户端显示为准。安装后检查启动、语音识别/拒绝权限、断网提示、检查点升级门禁、长文本换行、亮度和 `1x2` overlay；记录眼镜型号、App 版本、Agent 包版本、测试日期与结果。

### Agent ID 获取步骤

1. 登录 AIUI Studio/Editor，打开已创建/已导入的 Agent 项目并完成平台要求的保存/创建操作。
2. 打开该项目的**进度页**，查找平台显示的 `Agent ID` 字段（或当前界面同义字段）。
3. 复制该字段中平台实际分配的值，填入赛事提交页面对应位置；不要从名称、目录名或本地占位值推测 ID。
4. 若进度页未显示该字段，先完成项目创建/保存并刷新进度页；仍没有时记录为平台卡点并联系赛事/平台支持。本项目不含账号凭证或 Agent ID。

## 后端接入与数据边界

1. 在后端目录按其 README 启动零依赖 Node 服务，部署到 AIUI 设备可访问的公网 HTTPS 地址；`127.0.0.1` 只对运行该服务的本机有效，眼镜不能直接访问开发机回环地址。
2. 将 `services/api.js` 顶部的 `BASE_URL` 从 `https://<部署域名>` 换成实际服务地址。检查 TLS、跨域/平台网络策略、超时和服务日志；不要把私钥或账号 token 放进 Agent 包。
3. Agent 依赖 `/api/search`、`/api/cases/:id/steps`、`/api/practice?caseId=...`、`/api/practice/:id/answer` 等题库契约。上线前按后端 README 核对响应字段和错误行为。
4. 后端当前 `data/wrong.json` 是服务端共享文件，接口没有用户身份隔离；因此 `services/api.js` 默认关闭 `/api/wrong`、`/api/review` 的云端读取，并阻止向可能写入共享错题记录的练习批改接口发送用户答案。本地 `session-store` 仅保存当前设备的短期会话，不会为后端补出身份隔离；真实用户/提审前应先完成账号/用户作用域设计。
5. 离线搜索只回退到一条明确标记的政治演示案例，未知主题返回“我没把握”；离线样例评分使用演示题原始要点逐字匹配，不是语义判断。不要将样例扩大成未核验的学科内容。

### 已知卡点

- 当前 Agent JSON/`.ink`/Worker 字段还需当前 AIUI 脚手架核验；没有 `aix check` 结果。
- 后端仍需公网部署并填入真实 `BASE_URL`；本地回环地址不能作为设备端服务地址。
- 后端题库和策划案学科描述不一致：真实数据是政治演示题库，不是策划案所述物理/量子内容。
- 后端错题文件未按用户隔离；真实用户测试前需隔离或禁用云端错题读写。
- 登录、Agent ID、平台审核账号信息、真机测试记录与最终截图尚待项目所有者补齐。
- AIX 检查/预览/打包、AIUI Studio 预览、Rokid AI App 安装及提审均未在本环境执行或宣称完成。

## 测试

使用本机 Node，无需安装依赖：

```sh
node --test
```

`npm test` 也配置为调用同一测试。测试覆盖正确升级、错误/不确定留级、跳级拒绝、题库外诚实回应和 L3 不输出最终答案。
