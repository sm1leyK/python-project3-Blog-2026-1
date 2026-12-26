# Blog (2026) #1 · sm1leyK

一本可以涂鸦的个人手帐。访客能从首页读到全部公开文章，作者可以选封面、直接进行富文本排版、保存私密草稿，再决定何时发布。下滑页面时，手绘笑脸会跳上纸带，在页脚趴下休息。

**深圳大学 · Python 程序设计 · Project 3**　｜　黄睿康 · Ruikang HUANG

![访客首页与最新文章](docs/home.jpg)

## 设计理念：写作与表达仍属于人

我希望个人博客保留作者真实的思考、感受与表达，而不是让 AI 替代写作本身。因此，编辑器中的圆形 AI 按钮并不调用模型或修改正文；点击后，手绘小人会冒出来，用中文幽默地提醒作者自己写。这不是反对 AI 辅助开发，而是区分技术辅助与个人表达。

首页保留原版英文台词；文章列表、详情、写作、编辑、登录、注册及个人页面的小人使用各自的中文台词和滚动动作。窄屏使用独立动画轨道，避免遮挡正文。

## 账号与创作

- 在导航栏选择 **Log in**，再从表单下方选择 **Sign up**，填写用户名、密码与确认密码。注册成功自动登录并进入个人资料页。演示账号及站点署名保留给原作者。
- 点击头像 → **Edit profile** 可修改昵称、简介和六种预设手绘头像。昵称、账号名和简介会在文章详情公开。编辑权限始终绑定账号主键。
- 点击头像 → **My Posts** 查看文章总数、发布数和草稿数。手机端先展开右上角菜单。
- 首页的分类和标签可以直接点击。Blog 页显示各分类的公开文章数，可继续按标签或关键词缩小范围。未设置标签的旧文章可在编辑器中自行补充。
- New Post 与 Edit Post 的格式工具栏可以为选区添加标题、粗体、斜体、列表、引用、代码块和链接。直接在正文中排版，支持 Ctrl 或 Command 搭配 B、I、Z。存储仍使用 Markdown，粘贴采用纯文本。新导入的三篇示例文章自带标签，升级不会重写已有文章。

## 从零运行

本地演示使用 Python 3.14、Django 6.0.11、SQLite。仓库包含已构建的前端、预设封面与字体。运行网站无需安装 Node.js。

在 macOS 或 Linux 安装 [uv](https://docs.astral.sh/uv/) 后，在终端执行以下命令。

```sh
git clone https://github.com/sm1leyK/python-project3-Blog-2026-1.git
cd python-project3-Blog-2026-1
sh demo.sh
```

打开 <http://127.0.0.1:8000/>。首次启动会安装锁定依赖、在缺少 .env 时生成本机密钥、运行迁移、创建普通账号并导入三篇中文文章。清华镜像不可用时会尝试从 PyPI 安装锁定版本。请保存终端中首次打印的随机密码，请勿上传密码、.env、虚拟环境或数据库。仅限本机开发使用。

| 新安装时的账号 | 演示任务 |
| --- | --- |
| sm1ley | 三篇文章的作者，页面署名 Ruikang HUANG |
| demo-reader | 第二个普通用户，可写自己的文章，不能修改他人的文章 |

已有数据库时，作者优先使用 sm1ley-test，其次 sm1ley。命令会补入缺少的示例文章，保留现有密码、同名作者文章及其他数据。已有账号若需要重新设置密码，可激活环境后运行 `python manage.py changepassword sm1ley`。演示账号不会获得管理员权限。

### 已有项目只升级代码

在项目根目录使用原有环境。先备份本地数据库。以下命令保留原有数据，不主动导入文章。

```sh
source blog2026/bin/activate
source .env
python manage.py migrate
python manage.py runserver
```

Windows PowerShell 可在安装 uv 后使用以下步骤。

```powershell
$env:UV_PROJECT_ENVIRONMENT = "blog2026"
uv sync --frozen
$py = ".\\blog2026\\Scripts\\python.exe"
$env:DJANGO_SECRET_KEY = & $py -c "import secrets; print(secrets.token_urlsafe(48))"
& $py manage.py setup_demo
& $py manage.py runserver
```

如需复现实验中用管理后台录入两篇文章的步骤，先使用 `python manage.py createsuperuser` 创建本机管理员，再登录 `/admin/`，在 Blog posts 下录入标题、正文和作者，保持 Is draft 未勾选。管理员与普通作者的演示用途分开。

## 从访客到作者

| 公开阅读 | 个人管理 |
| --- | --- |
| ![滚动时小人的动作](docs/scroll.gif) | ![草稿与已发布文章](docs/mine.jpg) |

1. 退出登录，查看首页最新文章和 Earlier Posts，核对标题和日期。点开封面、调整字号、进入 Focus。切换 Boring Mode 可收起装饰。发文日历按上海日期统计，三篇同日发布点亮同一格。
2. 在 Blog 中选分类，搜索标题、标签或正文。未登录点击 New Post 会先进入登录页。
3. 以作者登录，在 New Post 选择封面、分类，填写标签和正文。在正文里直接设置标题、强调、列表、引用和链接，代码块发布后可高亮。Save Draft 后可在 My Posts 继续编辑。草稿和正式文章均要求非空标题与正文。
4. 点击 Publish Post，记下详情地址和文章数。编辑标题、保存、刷新，核对地址和数量保持不变。
5. 在另一个浏览器会话用 demo-reader 登录，直接打开该文章的编辑地址 `/posts/<id>/edit/`，应得到 HTTP 403。回到作者窗口确认标题未变。
6. 在 My Posts 选 Delete，先用 Keep it 取消，再对临时文章确认删除。删除会永久移除该条记录。未知文章地址返回 404。

| 保存草稿后继续编辑 | 首次发布 |
| --- | --- |
| ![编辑页](docs/editor.jpg) | ![发布页](docs/published.jpg) |
| **作者修改标题后刷新** | **其他用户直接访问同一篇的编辑地址** |
| ![编辑后仍为同一篇文章](docs/edited.jpg) | ![拒绝越权修改](docs/forbidden.jpg) |

截图来自独立 SQLite 环境中的实际操作。演示用的第 5 号文章已在验收后通过[确认弹窗](docs/delete.jpg)删除。新数据库中的文章编号以实际主键为准。

## 页面、数据与权限

```mermaid
flowchart LR
  A[浏览器] --> B[Django URL 路由]
  B --> C[视图与账号校验]
  C --> D[BlogPostForm]
  D --> E[(SQLite)]
  E --> C
  C --> F[模板初始数据或 JSON]
  F --> G[React 手帐界面]
  G --> A
```

- **数据模型**　BlogPost 通过 owner 外键关联 Django 用户。title、text、date_added 保存文章内容与日期。cover 对应八张预设封面。category、tags、is_draft 来自迁移 0003。旧文章默认公开，分类为 Notes。
- **公开查询**　首页按日期和主键倒序列出全部公开文章，每条取前 120 字。单页跳转通过 /posts/&lt;id&gt;/body/ 请求正文，内存最多缓存十篇。直接打开详情时由 Django 注入正文。全文检索只返回公开文章 ID。数据变化后刷新可取最新版本。
- **写入**　登录后从 request.user 取得作者。修改使用 ModelForm 的 instance 更新原记录。保存后重定向，避免刷新重复发文。草稿发布时更新日期。编辑和删除先校验所有权，删除还要求 POST、CSRF 和匹配的确认 ID。其他用户访问私密草稿返回 404。
- **存储边界**　SQLite 保存文章和已保存的草稿。新文章输入期间按账号在本机暂存，涂鸦、字号及主题偏好留在浏览器。共享电脑使用后应清理本地站点数据。
- **范围**　本项目面向课程本地演示。首页保留所有公开摘要，适合小型博客。开发设置启用了 DEBUG，请勿直接作为公网生产配置。

## 验证和二次开发

在已加载密钥的 Python 环境执行以下检查。测试使用临时数据库。

```sh
python manage.py check
python manage.py makemigrations --check --dry-run
python manage.py test blogs
```

仅改动前端时需要 Node.js 22.12+ 和 npm。

```sh
cd notebook-ui
npm ci
node --test tests/*.test.js
npm run build
```

入口为 blogs/templates/blogs/notebook.html。重新构建后同时提交 notebook-ui/src 和 blogs/static/blogs/notebook 中更新的资源。更多说明见[前端文档](notebook-ui/README.md)和[验收记录](docs/verification.md)。

## 设计与致谢

个人签名与笑脸来自作者手绘。手帐交互参考 [Oluwatobi Salawu](https://oluwatobisalawu.com/) 的滚动叙事。作者确定选题、交互方向和文章内容，使用 ChatGPT / Codex 辅助原型、文案整理、实现、测试及文档。前端使用 React、Vite、ProseMirror、Lucide、markdown-it、highlight.js，字体采用 DM Sans、Lora、Caveat。相关许可见 [licenses](notebook-ui/public/licenses/)。
