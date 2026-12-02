# 说说后端接口契约 v1

为 Valaxy 博客提供一个公开的短动态时间线。访客可以浏览文字和图片。站长可以在浏览器保存草稿、发布、编辑、置顶、撤回和删除动态。发布后，访客下次请求时间线即可看到更新。

## 接入方式

| 入口 | 地址 | 用途 |
| --- | --- | --- |
| 博客说说页 | `https://atoposyz.github.io/moments/` | Valaxy 页面在浏览器里读取公开 API |
| 作者管理页 | `https://moments.example.com/admin/moments/` | 作者登录、写说说和管理草稿 |
| API | `https://moments.example.com/api/v1` | 公开读取、作者会话、内容和图片管理 |

`moments.example.com` 是示例域名。博客继续部署在 GitHub Pages，页面上线后从服务器实时获取说说，每次发动态无需提交 Git 或重新构建博客。前端负责博客时间线和管理页面，后端负责 API、数据和图片持久化，并在 API 同一 HTTPS 源部署前端交付的管理页面。[GitHub Pages 说明](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)

## 接口清单

以下路径已包含版本前缀。除图片上传和图片读取外，请求体和响应体采用 UTF-8 JSON。`204` 响应没有正文。

| 方法 | 路径 | 成功状态和响应 | 权限 |
| --- | --- | --- | --- |
| GET | `/api/v1/moments` | `200`，`Page<PublicMoment>` | 公开 |
| GET | `/api/v1/media/{id}` | `200`，图片二进制 | 公开图片 |
| POST | `/api/v1/admin/session` | `200`，`Session`，设置 Cookie | 登录 |
| GET | `/api/v1/admin/session` | `200`，`Session` | 作者 |
| DELETE | `/api/v1/admin/session` | `204`，注销当前会话 | 作者 |
| GET | `/api/v1/admin/moments` | `200`，`Page<AdminMoment>` | 作者 |
| POST | `/api/v1/admin/moments` | `201`，`AdminMoment` | 作者 |
| GET | `/api/v1/admin/moments/{id}` | `200`，`AdminMoment` | 作者 |
| PATCH | `/api/v1/admin/moments/{id}` | `200`，`AdminMoment` | 作者 |
| DELETE | `/api/v1/admin/moments/{id}` | `204`，删除动态 | 作者 |
| POST | `/api/v1/admin/media` | `201`，`AdminMedia` | 作者 |
| GET | `/api/v1/admin/media/{id}` | `200`，图片二进制 | 作者 |

## 数据格式

```ts
type Page<T> = { items: T[]; nextCursor: string | null }

type Image = { id: string; width: number; height: number }
type PublicImage = Image & { url: string; alt: string }
type AdminMedia = Image & { previewUrl: string }
type AdminImage = AdminMedia & { alt: string }

type PublicMoment = {
  id: string
  text: string
  images: PublicImage[]
  pinned: boolean
  publishedAt: string
}

type AdminMoment = {
  id: string
  text: string
  images: AdminImage[]
  pinned: boolean
  status: 'draft' | 'published'
  createdAt: string
  updatedAt: string
  publishedAt: string | null
}

type Session = {
  user: { username: string }
  csrfToken: string
}
```

- ID 由服务器生成，在资源生命周期内保持稳定。日期用 UTC ISO 8601 格式，例如 `2026-12-02T13:30:00.000Z`。图片的 `width`、`height` 为像素整数，URL 为绝对 HTTPS 地址。
- `text` 最多 2,000 个 Unicode 码点，支持换行。前端按纯文本渲染。草稿允许空白，发布时至少要有非空白正文或一张图片。
- 每条动态最多 9 张图，按数组顺序显示。同一条动态内图片 ID 唯一。每张图的替代文本 `alt` 最多 200 个 Unicode 码点，空字符串代表未填写。

## 查询、发布和编辑

两种列表都接受 `limit` 和 `cursor`。公开列表默认 10 条，管理列表默认 20 条，`limit` 允许 1–50。首次请求省略 `cursor`，之后传入上页的 `nextCursor`。到末页时返回 `nextCursor: null`，空列表的 `items` 为 `[]`。游标由服务端生成，绑定列表及其筛选条件，游标失效或与筛选不匹配时返回 `400`。

- 公开列表只返回 `published` 状态，按 `pinned DESC, publishedAt DESC, id DESC` 排序。管理列表可传 `status=draft` 或 `status=published`，省略时返回全部，按 `updatedAt DESC, id DESC` 排序。
- 创建和编辑接受 `text`、`images`、`pinned`、`status`。创建时四个字段均可省略，默认分别为 `""`、`[]`、`false`、`"draft"`。图片以 `{ id, alt }` 引用已上传的媒体，省略 `alt` 时用空字符串。
- `PATCH` 只改请求携带的字段。传入 `images` 会替换整组图片，传 `[]` 清空图片。校验更新后的完整记录，字段或图片无效时整次请求失败。ID 和各时间戳由服务器维护。
- 第一次切换为 `published` 时设置 `publishedAt`。编辑、置顶、撤回和再次发布沿用首次发布时间。切换为 `draft` 即撤回，保留内容供作者编辑。删除后，公开列表和管理列表均不再返回该动态。
- `POST /api/v1/admin/moments` 接受可选的 `Idempotency-Key` 请求头。前端对同一次创建及其重试使用相同 UUID。后端对同一作者、同一路径的键保留 24 小时。相同键和相同 JSON 请求体重放原成功响应，相同键携带不同请求体返回 `409`。并发重试只能创建一条记录。

创建草稿的请求体示例

```json
{
  "text": "今天把实验记录补完了。\n回去路上看见了晚霞。",
  "images": [{ "id": "img_z81k", "alt": "傍晚的天空" }]
}
```

用 `PATCH /api/v1/admin/moments/{id}` 提交发布

```json
{ "status": "published" }
```

公开列表响应示例

```json
{
  "items": [
    {
      "id": "mom_r25d",
      "text": "今天把实验记录补完了。\n回去路上看见了晚霞。",
      "images": [
        {
          "id": "img_z81k",
          "url": "https://moments.example.com/api/v1/media/img_z81k",
          "alt": "傍晚的天空",
          "width": 1600,
          "height": 1200
        }
      ],
      "pinned": false,
      "publishedAt": "2026-12-02T13:30:00.000Z"
    }
  ],
  "nextCursor": null
}
```

## 登录与浏览器请求

- 首版使用一个由后端配置的站长账号。登录请求体为 `{ "username": "...", "password": "..." }`，使用 `application/json`。登录成功后新建服务端会话，返回 `Session`。登录失败统一返回 `401` 并实施限流。退出时服务端销毁会话并清除 Cookie。会话失效后，作者 API 返回 `401`。
- 作者浏览器持有 `__Host-moments_session` Cookie，属性为 `HttpOnly; Secure; SameSite=Lax; Path=/`，省略 `Domain`。管理页和管理 API 同源，管理 API 响应使用 `Cache-Control: no-store`。[MDN Set-Cookie](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie)
- 管理 API 的 `POST`、`PATCH`、`DELETE` 必须校验 `Origin` 与管理页源一致。登录以外的写请求还要求有效会话，以及与该会话绑定的 `X-CSRF-Token`。登录或恢复会话时从 `Session.csrfToken` 取得该值。来源或令牌校验失败返回 `403`。[OWASP CSRF 指南](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
- 仅公开路由为 `https://atoposyz.github.io` 和明确配置的联调源开放 `GET` 及对应的 `OPTIONS`。允许的源在响应中回显 `Access-Control-Allow-Origin`，并设置 `Vary: Origin`。公开请求使用 `credentials: "omit"`，管理路由不开放跨源读取。公开列表使用 `Cache-Control: no-store`，便于发布或撤回后立即刷新。[MDN CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)

## 图片上传与访问

`POST /api/v1/admin/media` 接收 `multipart/form-data`，字段名为 `file`，每次传一张 JPEG、PNG 或 WebP 图片，最大 8 MiB。服务器校验文件的实际格式和解码结果，限制解码像素数，并去除 EXIF 等元数据。上传成功返回 `id`、`width`、`height` 和带会话访问的 `previewUrl`。前端把 `id` 写入动态的 `images`。[OWASP 文件上传指南](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)

图片至少关联一条已发布动态时，公开 URL 才返回图片。仅用于草稿、尚未关联或失去最后一条已发布引用的图片通过公开 URL 返回 `404`。两类图片响应均设置实际图片 `Content-Type`、`X-Content-Type-Options: nosniff` 和 `Cache-Control: no-store`。已关联的图片随动态保存，未关联图片至少保留 24 小时供作者编辑。

## 错误响应

错误统一返回 `{ "error": { "code": "VALIDATION_FAILED", "message": "发布时需要填写正文或添加图片", "field": "text" } }`。只有能定位到输入字段时才返回 `field`。前端按 HTTP 状态和 `code` 处理错误，`message` 用于展示。

| HTTP 状态 | code | 触发条件 |
| --- | --- | --- |
| 400 | `BAD_REQUEST` | JSON 格式错误、分页参数或游标无效 |
| 401 | `UNAUTHENTICATED` | 登录失败、会话缺失或已失效 |
| 403 | `FORBIDDEN` | 来源或 CSRF 校验失败 |
| 404 | `NOT_FOUND` | 资源不存在或图片当前不可公开访问 |
| 409 | `IDEMPOTENCY_CONFLICT` | 创建请求复用了同一幂等键但请求体不同 |
| 413 | `PAYLOAD_TOO_LARGE` | 文件或请求体超过大小上限 |
| 415 | `UNSUPPORTED_MEDIA_TYPE` | 请求体类型或图片格式不受支持 |
| 422 | `VALIDATION_FAILED` | 字段、发布条件或图片引用无效 |
| 429 | `RATE_LIMITED` | 请求达到限流阈值，带 `Retry-After` |
| 500 | `INTERNAL_ERROR` | 服务处理失败，响应不包含堆栈或内部详情 |

## 联调交付与验收

后端交付 HTTPS 联调域名、生产域名、配置好的测试账号和管理页静态资源部署入口。测试账号凭据通过独立渠道传递。联调环境准备至少两页公开动态和一条带图草稿。

1. GitHub Pages 上的说说页可以匿名加载首屏和下一页，置顶和日期顺序正确。
2. 作者登录后可以上传图片、保存并重新打开草稿。公开列表没有该动态，已知草稿图片 ID 也无法匿名读取。
3. 作者发布、编辑、置顶、撤回和删除后，公开页刷新能反映状态。编辑和置顶不修改发布时间，撤回后，仅供该条动态使用的图片只能在管理页预览。全过程无需重建博客。
4. 登录失效或退出后，管理接口返回 `401`。登录有效但缺少 CSRF 令牌时，写操作返回 `403`。
5. 无效图片和超限文件分别给出相应错误。同一条创建请求因网络问题重试后，列表只出现一条记录。
