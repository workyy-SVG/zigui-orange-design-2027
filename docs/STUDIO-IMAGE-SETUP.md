# 创意工坊 AI 生图维护

第六模块的 AI 定制生图使用北京地域百炼 `qwen-image-2.1-turbo`。用户填写图片创意，现有主题、月份、动作、光线、摄影质感、构图、色彩、用途及比例一起提交。每次生成一张，异步查询实际任务状态，成功后可展开预览、保存原图；点击“重新生成图片”才创建新任务。图库、海报编辑器和原有视觉样式未修改。

## 接口与密钥

- 前端：`studio-atlas/image-config.js` 只填写独立 Worker 地址；`image-generation.js` 只扩展 AI 创作区。
- 后端：`deploy/studio-image-api.mjs`；配置：`deploy/studio-image-wrangler.toml`。
- 当前服务：`https://zigui-orange-studio-images.3323700674.workers.dev`，与问橙和地图 Worker 分离。
- `DASHSCOPE_API_KEY` 和随机生成的 `TASK_SIGNING_KEY` 必须通过 Cloudflare Worker Secret 配置，禁止写入前端、配置文件或 Git。
- 密钥、模型、业务空间域名必须属于同一地域。当前使用业务空间专属北京域名。

使用已登录的 Wrangler 部署：

```sh
wrangler deploy --config deploy/studio-image-wrangler.toml
wrangler secret put DASHSCOPE_API_KEY --config deploy/studio-image-wrangler.toml
wrangler secret put TASK_SIGNING_KEY --config deploy/studio-image-wrangler.toml
```

更换任务签名密钥会使旧任务凭证失效；不要每次部署都更换。

## 免费额度边界

2026-12-07 控制台核验时，此型号剩余 10 张免费额度，显示到期日 2027-01-01，已开启该型号的“免费额度用完即停”。此数值是测试前快照，实时余量以百炼控制台为准，并与账户其他业务共享。

为保守处理到期日，后端从北京时间 **2026-12-31 00:00** 停止创建新任务。模型必须与 `FREE_ONLY_MODEL` 一致，`FREE_ONLY_CONFIRMED` 必须为 `true`，到期配置必须有效，否则拒绝创建。额度用尽后不切换模型、不转付费、不自动重试。仅修改本地布尔值不能替代百炼平台的费用保护；维护者应保持平台“用完即停”开启。

IP 每分钟 2 次创建、站点每分钟 4 次创建、IP 每分钟 40 次结果读取，使用 Cloudflare Rate Limit。该限流按边缘位置执行，不是严格全局预算；免费额度保护以百炼平台设置为准。

## 任务与图片

`POST /generate` 创建单张任务；`GET /task?token=…` 查询；`GET /image?token=…` 读取已完成图片。任务凭证签名防篡改，有效期约 23 小时。客户端在当前标签页保存未取回任务，刷新后点击“继续查看生成结果”仅查询旧任务，不重新生图。临时图片可能在约 24 小时后失效，成功后请及时保存；页面最多保留最近 4 张结果。

前端没有将用户创意或图片上传到项目仓库。创意与参数会发送至阿里云。生成图片标注为 AI 创作并开启模型水印，不能作为产地纪实、溯源或品质证明。原图通过受限图片代理读取，再用 Blob 预览和下载，避免外链跨域影响保存。后端不接受任意图片 URL，也不跟随外部重定向。

## 验证与更新

维护后先验证参数、免费保护、签名任务、失败提示和图片读取，再用免费额度少量真实测试。网络超时后不要反复提交；有任务凭证时应查询旧任务。更改前端脚本后同步更新 `offline-worker.js` 缓存版本。断网可使用缓存界面，生成和取回尚未下载的图片需要联网。

[阿里云千问图像生成与编辑 API](https://help.aliyun.com/zh/model-studio/qwen-image-generation-and-editing-api-reference) · [百炼免费额度说明](https://help.aliyun.com/zh/model-studio/new-free-quota/)
