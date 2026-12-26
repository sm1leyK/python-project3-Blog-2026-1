# Blog (2026) #1 · Django 手帐版

这套代码以课程仓库 7a66a20 和 V3.3 为基础。平时只运行 Django。React 组件、字体、签名和插画已经构建到 blogs/static/blogs/notebook。原有的 style.css 与早期模板保留在原处，新入口为 blogs/templates/blogs/notebook.html。

## 启动与验收

从项目根目录执行以下命令。
```sh
source .env
./blog2026/bin/python manage.py runserver
```
访问 http://127.0.0.1:8000/ 。只在本地开发使用。账号和密码沿用 Django 的账号。后台仍在 /admin/ 。

- [ ] 首页核对旧文章、纸带与日期。打开文章，再从详情返回。
- [ ] 未登录点击 New Post，通过 Django 登录后回到编辑器。选择封面，发布一篇文章并刷新，确认文章编号不变。
- [ ] 在详情点 Edit Post，修改标题和封面后保存。退出后编辑按钮应消失。
- [ ] 切换日夜、Boring Mode，试一下小人、涂鸦和发文日历。
- [ ] 在项目根目录执行 ./blog2026/bin/python manage.py test blogs 。

## 项目结构

Django 负责登录、POST 表单、CSRF、文章及权限，前端用 Django 的 json_script 读取初始数据。每次进入读者页面会加载全部公开文章，便于小型课程博客本地搜索和转场。当前模型未设置分类，统一显示 Journal。日期按上海时间展示，保存时使用项目原有时区配置。文章编号由数据库主键生成，可能不连续。未指定封面时按文章编号轮换。没有导入原型的七篇演示文章。

草稿、涂鸦与阅读偏好保留在当前浏览器。新建文章的草稿按用户 ID 区分，编辑时须主动保存。已发布内容和封面存 SQLite。之前在线原型里存的本地草稿不会同步。普通登录用户可以发文，只有本人可以编辑自己的文章，和原项目一致。

## 仅在修改前端时重新构建

需要 Node.js 22.12+ 和 npm，在 notebook-ui 目录运行。
```sh
npm ci
node --test tests/*.test.js
npm run build
```
刷新 Django 页面查看效果。入口依赖 Django 注入的数据，不能单独打开静态 index.html。构建会更新专用目录 blogs/static/blogs/notebook，请勿向其添加其他文件。交作业时保留构建文件，排除 node_modules、虚拟环境、备份及 .env。

## 还原到原来的界面

尚未改动安装文件、尚未提交时，停止服务，在项目根目录用原安装包加 --undo 参数。它会检查安装记录，恢复原文件并删除本次新增的未修改文件，不会撤销数据库中的可空封面字段，也不会删除文章。保留这个字段能防止丢失新封面。若已提交或自行修改过，先检查 git status，使用自己的版本记录管理改动。原代码和数据库快照保存在安装时显示的用户目录中。请勿将数据库快照上传到 GitHub。

## V3.4：正式文章导入

页面文案使用 Post / Blog Archive；原 /issues/ 路径、文章编号、封面和权限继续使用。
三篇已审核文章由管理命令导入，正文为中文，封面使用原有预设。不会在迁移、启动或普通访问时自动改数据库。

先停止开发服务器，在项目根目录预览：

```sh
source .env
python manage.py seed_blog
```

预览会列出原有文章 ID、作者、标题和待导入文章，不修改数据。确认哪些确实是测试文章以后，才指定相应 ID；例如确认要删除 ID 1 和 2：

```sh
python manage.py seed_blog --apply --delete-id 1 --delete-id 2
```

此处 ID 仅为示例，必须替换成实际确认的测试文章 ID。如果没有测试文章要删，只运行 `python manage.py seed_blog --apply`。命令会在用户主目录自动保存私有 SQLite 快照（路径显示在终端），然后事务式导入并删除指定文章。已存在的正式文章不覆盖、不重复发文，不删除未指定的内容。优先用现有的 sm1ley-test，其次 sm1ley；如果两个账号均不存在，只创建普通 sm1ley 作者账号，不设置可用密码。需要登录该账号时，可在本地运行 `python manage.py changepassword sm1ley`。不要提交数据库快照、密码或 .env。发文日期为真实导入日，活跃度按该日计算。
