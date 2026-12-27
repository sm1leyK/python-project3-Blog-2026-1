# 最终验收记录（2026-12-26）

测试功能版本为 GitHub main 的 `3d3e5e7ae87a3a681e283154f43a8fe105cd6494`（PR #6 合并后）。后续文档 PR 只更新 README、截图和验收说明。环境为 Linux、Python 3.14.0、Django 6.0.11、SQLite、Chromium，并使用独立的临时数据库。所有截图为实际运行截图，账户均为本地验收用账号。

| 要求 | 操作与结果 | 证据 |
| --- | --- | --- |
| 后台录入两篇短文 | 超级用户 course-admin 在 Django 后台录入两条记录，作者选择普通用户 sm1ley | [后台](admin.jpg) |
| 首页个人介绍、按日期列全文章 | 退出登录后首页显示最新一篇及 Earlier Posts 中另一篇，标题、日期可见，点击读取完整正文 | [验收首页](evidence-home.jpg)、[两篇文章列表](dated.jpg)、[访客阅读](public-read.jpg) |
| 访客新增和编辑 | 直接访问 /posts/new/ 与 /posts/2/edit/，跳转登录且带 next 参数 | [登录](login-required.jpg) |
| 正文编辑 | 作者直接输入正文并用工具栏加粗。选择分类、填写标签，保存为私密草稿 | [编辑器](editor.jpg)、[草稿](mine.jpg) |
| 发布、编辑同一记录 | 发布后地址 /posts/3/。修改标题为“纸飞机落在了我的手帐上”，刷新仍为同一地址，文章总数仍为 3 | [发布](published.jpg)、[修改后](edited.jpg) |
| 跨账号编辑 | 登录 demo-reader，对该文章的编辑地址进行 GET 及携有效 CSRF 的 POST，均返回 403。作者再读标题保持不变 | [拒绝](forbidden.jpg) |
| 删除 | 作者确认删除演示文章后总数恢复为 2 | [删除确认](delete.jpg) |
| 移动端 | Chromium 375px 视口检查首页、归档、正文、登录、404，无横向溢出。另对桌面及手机阅读/编辑进行小人动画、减动效设置测试 | [手机](mobile.jpg) |
| AI 彩蛋 | 点击 AI 显示“你自己的博客，问我？”，正文未改变。另验证十次循环与继续编辑、发布 | [彩蛋](ai.jpg) |
| 复现 | 全新数据库执行 setup_demo，导入三篇公开文章、创建两个普通用户；第二次执行导入 0 篇，密码保持不变 | [初次启动示例首页](home.jpg) |

说明：首页截图使用初始化导入的中文文章。后台及发文流程截图使用独立的两篇后台短文加一篇普通作者测试文章，未更改用户本地数据库。

## 自动化与构建

- `python manage.py check`：无问题。
- `python manage.py makemigrations --check --dry-run`：No changes detected。
- `python manage.py test blogs`：30 项通过。
- `node --test tests/*.test.js`：21 项通过。
- `npm run build`：生产构建通过；主包体积警告保留。
- Chromium 是浏览器模拟测试，没有实体手机测试或公网部署验证。

## 答辩提纲

- 刷新为何不会重复发文？保存后重定向到详情页；刷新是 GET。编辑时 ModelForm 使用原记录作为 instance。
- 隐藏按钮够吗？浏览器可直接构造编辑请求，因此服务端必须在处理表单之前比较 owner_id 与 request.user.pk。CSRF 与所有权是两种不同的安全检查。
- 为什么老师能看到文章？初始化命令在本地新库导入三篇样例，不需提交作者本地数据库、密码或密钥。
- 为什么列表只传摘要？展示标题和日期需要全量列表，但正文按详情加载，当前会话最多缓存十篇。
- 为什么 React 与 Django 同时使用？React 管理可视化编辑与动画，Django 管理数据库、路由、会话、服务端权限和表单。前端已构建到静态目录，运行课程演示无需 Node.js。
