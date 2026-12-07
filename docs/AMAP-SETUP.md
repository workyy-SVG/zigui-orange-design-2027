# 四村高德交互地图接入

状态：已配置 Web 端 JS API Key，并部署 Cloudflare Workers 安全代理。真实高德 SDK、四村标记、故事与流程联动、卫星瓦片加载已验证。map-config.js 的配置为空时继续使用原有嵌入地图。

## 控制台操作

1. 登录高德开放平台，完成平台要求的开发者认证。登录、验证码、实名信息及协议由账号本人处理。
2. 应用管理 → 我的应用 → 创建应用，名称可用“橘颂数绘·智绘橙乡”。
3. 添加 Key，服务平台选择 **Web 端（JS API）**。不要选择 Web 服务 API。
4. 在平台支持的域名限制中配置 workyy-svg.github.io；测试用 localhost 按控制台要求另行配置。
5. Key 是浏览器公开标识，可填写在 map-config.js 的 key 字段；配套 securityJsCode 安全密钥只放服务端环境变量。

## 安全部署

GitHub Pages 仅托管静态文件，无法保护服务端密钥。需要另行部署高德安全代理；可使用已有 Node/Nginx 服务，或 deploy/amap-proxy.mjs 提供的服务器函数。未部署代理前不填写虚构地址或提交密钥。

代理环境变量：AMAP_JS_KEY、AMAP_SECURITY_JSCODE、SITE_ORIGIN（https://workyy-svg.github.io）。前端 map-config.js 填写公开 Key 与 HTTPS serviceHost，例如 https://你的代理域名/_AMapService。代理不要记录含 jscode 的完整上游 URL；按所用平台设置访问限额、监控和高德域名限制。来源检查不能代替配额管理与密钥限制。

官方依据：[JS API 安全密钥使用](https://lbs.amap.com/api/javascript-api-v2/guide/abc/jscode)。

## 交互与数据边界

四村标记点击后展示故事、AI 场景示意、来源链接，并同步分村流程。支持标准地图、卫星影像和全屏查看。图片明确为 AI 示意，村坐标沿用当前项目参考数据；尚未逐点完成高德坐标系核验，不得标为实测果园坐标。卫星影像不表示实时航拍或实时生产数据。

网络失败、SDK 加载失败或底图超时后使用原有备用导览；下载的 origin-offline.html 保持独立离线能力，不调用 JS API。

维护时：更改任一预缓存文件后更新 Service Worker 缓存版本。正式用于到访导航前，仍需逐点核验村坐标及坐标系；当前展示为村域参考位置。

当前代理：https://zigui-orange-map-proxy.3323700674.workers.dev/_AMapService

代理 Secret 名称为 AMAP_JS_KEY 和 AMAP_SECURITY_JSCODE。不要把 Secret 值补进文档、前端文件或 wrangler.toml。
