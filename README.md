# Blog (2026) #1 · sm1leyK

**一本可以翻页、涂鸦，还有自己的小人的个人手帐。**

深圳大学 · Python 程序设计 · Project 3  
作者：Ruikang HUANG

![初次启动后的公开首页](docs/home.jpg)

访客可以直接阅读全部公开博文；注册用户可以使用可视化正文编辑器写作、选择封面、保存私密草稿、发布和修改自己的文章。Django 负责数据、认证、表单验证和权限，React 负责浏览器中的手帐交互。

## 快速开始

**环境**：Python 3.14、Django 6.0.x（锁定依赖见 `uv.lock`）、SQLite、uv。已提交生产构建后的 JS、CSS、字体和预设封面，首次运行不需要安装 Node.js。

### macOS / Linux

安装 [uv](https://docs.astral.sh/uv/) 后执行：

```sh
git clone https://github.com/sm1leyK/python-project3-Blog-2026-1.git
cd python-project3-Blog-2026-1
sh demo.sh
```

打开 <http://127.0.0.1:8000/>。脚本会安装依赖，使用名为 `blog2026` 的隔离环境，在缺少 `.env` 时生成本机密钥，执行数据库迁移，并导入三篇中文文章，同时创建两个普通演示账户。

| 首次启动的账户 | 用途 |
| --- | --- |
| `sm1ley` | 三篇预设文章的作者，页面显示作者署名 |
| `demo-reader` | 另一普通用户，验证跨账号权限 |

**密码仅在首次创建时打印在本机终端。** 重新运行不会重置已有密码，也不会重复导入同名文章。已有数据库优先使用 `sm1ley-test` 或 `sm1ley`。如忘记密码，可加载环境后运行 `python manage.py changepassword sm1ley`。切勿上传密钥、数据库或密码。

### Windows PowerShell

```powershell
git clone https://github.com/sm1leyK/python-project3-Blog-2026-1.git
cd python-project3-Blog-2026-1
$env:UV_PROJECT_ENVIRONMENT = "blog2026"
uv sync --frozen
$py = ".\blog2026\Scripts\python.exe"
$env:DJANGO_SECRET_KEY = & $py -c "import secrets; print(secrets.token_urlsafe(48))"
& $py manage.py setup_demo
& $py manage.py runserver
```

### 已有项目更新

在原项目根目录备份本地数据库后运行：

```sh
git pull --ff-only origin main
source blog2026/bin/activate
source .env
python manage.py migrate
python manage.py runserver
```

这组命令不主动导入或删除原有文章。若要补入示例内容，另行执行 `python manage.py setup_demo`。

## 功能与页面

| 页面 | 路径 | 功能 |
| --- | --- | --- |
| 首页 | `/` | 个人介绍、按日期倒序排列全部公开文章、发文日历、滚动小人 |
| 博客归档 | `/issues/` | 分类、标签、关键词检索 |
| 文章详情 | `/posts/<id>/` | 正文、封面、作者、字号调整、专注阅读 |
| 登录 / 注册 | `/accounts/login/`、`/accounts/signup/` | 登录框下方进入注册、会话管理 |
| 发布 / 编辑 | `/posts/new/`、`/posts/<id>/edit/` | 直接排版、预设封面、分类标签、草稿、发布 |
| 个人文章 | `/my-posts/` | 管理草稿和公开文章、编辑和确认删除 |
| 个人资料 | `/accounts/profile/` | 昵称、简介、预设头像 |
| 管理后台 | `/admin/` | Django 管理员录入和管理文章 |

### 互动设计

- 首页小人会随着滚动跳跃、走动、趴下，点击时用英文回应。其余页面用同一套手绘动作系统，各自拥有轨迹、姿势和中文台词。
- 正文工具栏使用 ProseMirror，直接看到标题、粗体、斜体、列表、引用、代码和链接的效果。底层保存 Markdown。支持 Ctrl/Command+B、I、Z，外部富文本粘贴按纯文本处理。
- 写作页的圆形 AI 按钮是十段递进台词的互动彩蛋，小人会冒出来提醒作者自己写，假装润色也不会修改文章。它不调用模型、不读取或替换正文。这个设计源于一个想法：AI 可以辅助搭建工具，但写作和表达本身应该由人完成，保留作者自己的思考与声音。
- 发文日历按上海当地日期统计，每天的格子反映公开发文数量；涂鸦和主题偏好在浏览器保存。Boring Mode 与 Focus 模式减少干扰，支持系统减少动态效果设置。

| Word 式写作 | AI 彩蛋 |
| --- | --- |
| ![编辑器实测](docs/editor.jpg) | ![点击 AI 后出现中文吐槽](docs/ai.jpg) |

## 课程验收流程

1. 首次启动后以访客身份查看首页和文章详情。确认全部公开文章有标题和日期，访客不需要登录。
2. 在终端运行 `python manage.py createsuperuser`（先激活环境并加载密钥）。打开 `/admin/`，登录管理员，在 Blog posts 下新增两篇短文，选择普通作者，保持 Is draft 未选中。之后退出后台会话。
3. 用 `sm1ley` 登录，点击 New Post 输入标题和正文，选封面并保存草稿。进入 My Posts，打开草稿并 Publish Post，记下文章详情 ID。
4. 编辑标题后保存、刷新，确认文章 ID 与总数不变。未登录直达新建或编辑地址，应跳转登录。
5. 用独立浏览器会话登录 `demo-reader`，访问刚才的编辑地址。应得到 HTTP 403。回到作者窗口，确认其标题未被修改。草稿不会出现在访客的首页、搜索或正文接口。
6. 可选体验删除确认、注册、个人资料、分类和标签、移动端以及减少动态效果。

| 管理后台录入两篇短文 | 作者保存编辑后的同一篇文章 |
| --- | --- |
| ![管理后台记录](docs/admin.jpg) | ![编辑结果](docs/edited.jpg) |
| **另一普通用户尝试编辑** | **储存草稿与已发布文章** |
| ![HTTP 403](docs/forbidden.jpg) | ![My Posts](docs/mine.jpg) |

截图来自同一功能版本的隔离 SQLite 演示环境。README 首页图使用初始化命令导入的三篇已审核文章；验收截图采用另一个数据库，先由管理员录入两篇演示短文，再由普通作者创建、编辑第三篇。演示短文不随仓库导入。详细记录见 [验收记录](docs/verification.md)。

## 实现结构

```mermaid
flowchart TD
    B[浏览器 React 界面] --> U[Django URL 路由]
    U --> V[Views 读写与权限检查]
    V --> F[ModelForm 校验]
    F --> D[(SQLite / ORM)]
    V --> R[HTML 模板 / JSON]
    D --> V
    R --> B
```

| 路径 | 责任 |
| --- | --- |
| `Blog/` | Django 配置、主路由 |
| `blogs/models.py`、`migrations/` | BlogPost、Profile、数据库迁移 |
| `blogs/views.py`、`forms.py`、`urls.py` | 公开读取、认证、文章写入、授权、表单校验 |
| `blogs/templates/` | Django 模板与初始数据 |
| `blogs/static/blogs/notebook/` | 前端生产构建和许可证 |
| `notebook-ui/src/` | React 源码、富文本编辑器、小人动画、Markdown 渲染 |
| `blogs/management/commands/` | 安全、可重复的演示初始化 |
| `blogs/test*.py`、`notebook-ui/tests/` | 自动化测试 |

BlogPost 通过 owner 外键关联 Django User，保存 title、text、date_added 与展示字段。创建时从 `request.user` 获取作者；编辑时先比较当前账号与 `owner_id`，再把原记录作为 ModelForm 的 instance 更新。保存后采用 POST → redirect → GET，刷新详情不会重复新增。删除要求 POST、CSRF 和确认编号。公开查询排除私密草稿，列表仅传前 120 字摘要，详情加载全文。

## 测试与构建

加载项目环境及密钥后：

```sh
python manage.py check
python manage.py makemigrations --check --dry-run
python manage.py test blogs
```

前端开发需要 Node.js 22.12+ 和 npm：

```sh
cd notebook-ui
npm ci
node --test tests/*.test.js
npm run build
```

2026-12-26 实测 Django 30/30、前端 21/21，系统检查无问题且无未生成迁移。生产构建成功；Vite 提示主包超过 500 kB，可在未来进一步拆分资源。另通过 Chromium 复核发布、编辑、权限拒绝、移动端和小人动画。运行网站只需要 Python 端依赖。

2026-12-27 按补充提交要求补齐关键路径注释后，Django 30/30（Python 3.13.5、Django 6.0.11）、前端 21/21 再次通过，重新构建的 JS / CSS 与修改前字节一致。详见验收记录。

## 使用范围与致谢

这是面向课程的本地应用，当前开发配置启用 DEBUG 与 SQLite，未配置公网部署及生产级账号找回、限流和数据备份。首页采用全量公开摘要，适合小型博客。用户注销时的文章保留策略留待后续迭代。

个人签名与笑脸来自作者手绘；滚动叙事参考 [Oluwatobi Salawu](https://oluwatobisalawu.com/)。作者确定主题、设计方向、审核 AI 辅助整理的示例文章及交互细节，前期完成本地环境配置与分阶段 Django 实践，后续使用 ChatGPT / Codex 辅助开发、调试、测试和文档。使用 Django、React、Vite、ProseMirror、Lucide、markdown-it、highlight.js 与 DM Sans、Lora、Caveat 字体。前端依赖许可见 [licenses](notebook-ui/public/licenses/)。

课程报告单独提交 PDF，不在公开仓库中存放学号、个人数据库或凭据。
