"""Import only the author's approved public posts, on explicit request."""
import os
import sqlite3
import tempfile
from contextlib import closing
from pathlib import Path

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError
from django.db import connection, transaction

from blogs.models import BlogPost


POSTS = (
    (
        "选择与探索",
        """选择了一个专业，并不意味着我选择了自己未来几十年的生活。

很多时候，做出选择的时候，我们其实并没有足够的信息。我们不知道自己真正喜欢什么，也不知道那些没有接触过的东西究竟是什么样的。在这种情况下，做出的选择更多是基于当时的认知和现实条件。

所以我觉得，选择和探索并不矛盾。

我希望自己能够多尝试一些东西，而不是仅仅通过想象去判断自己是否喜欢它。有些事情看起来很有意思，但真正做起来可能完全不是那么回事；有些原本没有兴趣的东西，也可能在接触之后变得有趣。

我理想中的状态，是找到一些即使每天重复做，也依然能够让我感到开心和投入的事情。

至于能不能找到，我也不知道。

但我觉得人生本身就是一个体验的过程。探索自己，探索世界，去接触那些自己还不了解的东西。这个过程本身就有意义，不一定非要得到一个确定的结果。""",
        7,  # Paper plane
    ),
    (
        "理解与存在",
        """我们究竟有多了解自己？

以前我可能会觉得，只要花足够多的时间思考，就能够逐渐找到一个关于自己的答案。但现在我觉得，可能并没有那么简单。

我们的想法、价值观和选择，都或多或少受到外界环境的影响。成长经历、身边的人、接触过的信息，都会参与塑造我们。

但这并不意味着我们的选择就不属于自己。因为最终做出选择的，依然是我们自己。我们也不可能把自己和外界完全割裂开来，再去寻找一个绝对纯粹的自我。

而且，人本身也是在不断变化的。

现在的我和几年前的我，对同一件事情可能有完全不同的看法。未来的我，也可能不再认同现在写下的这些东西。

所以，自我探索或许不是为了找到一个固定的答案，而是不断更新对自己的理解。

我也不知道这个过程有没有终点。

但至少在目前，我仍然对理解自己、理解他人以及理解这个世界这几件事情感兴趣。""",
        4,  # Midnight
    ),
    (
        "从漫画到手帐",
        """这个网站最初其实只是一个 Python 课程作业。

但既然要做一个个人博客，我就想做得稍微有意思一点，而不是一个单纯用来展示文章的网站。

最开始的灵感来自死侍漫画。我很喜欢打破第四面墙的设计，于是尝试加入漫画分镜、夸张的点击效果，以及一些会突然出现的吐槽。

结果做出来之后，发现有点太浮夸了。

后来在看其他人的个人网站时，我发现自己反而更喜欢那些看起来简单，但藏着很多有趣细节的网站。

于是就有了现在这个版本。

我自己画了签名，也画了那个看起来不太聪明的笑脸小人。它会随着页面滚动到处乱跑，偶尔还会趴下来休息。

我保留了之前喜欢的第四面墙和幽默感，但去掉了大部分夸张的视觉效果。

现在的网站更像一本放在互联网上的手帐。可以阅读，可以涂鸦，也可以到处点点看有没有什么奇怪的东西。

至于以后会变成什么样，暂时还不知道。

反正那个小人已经住进来了。""",
        6,  # Hello world
    ),
)
DEMO_TAGS = {7: "选择,成长", 4: "思考,成长", 6: "Django,设计"}
AUTHORS = ("sm1ley-test", "sm1ley")
TITLES = tuple(title for title, _, _ in POSTS)


def backup_database():
    """Use SQLite's backup API, including committed WAL data, outside the project."""
    if connection.vendor != "sqlite":
        raise CommandError("This import command expects the local SQLite database.")
    source = Path(connection.settings_dict["NAME"]).resolve()
    if not source.is_file():
        raise CommandError("The SQLite database file is missing. Run migrate first.")
    try:
        folder = Path(tempfile.mkdtemp(prefix=".blog2026-backup-", dir=Path.home()))
        target = folder / "db.sqlite3"
        os.close(os.open(target, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600))
        with closing(sqlite3.connect(source.as_uri() + "?mode=ro", uri=True)) as src:
            with closing(sqlite3.connect(target)) as dst:
                src.backup(dst)
    except (OSError, sqlite3.Error) as exc:
        raise CommandError(f"Database backup failed; nothing was changed: {exc}") from exc
    return target


def validate_deletions(ids):
    selected = list(BlogPost.objects.filter(pk__in=ids).select_related("owner"))
    missing = set(ids) - {post.pk for post in selected}
    if missing:
        raise CommandError(f"Post IDs not found: {', '.join(map(str, sorted(missing)))}")
    if any(post.title in TITLES for post in selected):
        raise CommandError("An approved post was selected for deletion. Aborting.")
    return selected


def import_plan():
    """Preserve any already imported articles, including subsequent edits."""
    existing = list(BlogPost.objects.filter(title__in=TITLES).select_related("owner"))
    by_title = {}
    for post in existing:
        if post.title in by_title or post.owner.get_username() not in AUTHORS:
            raise CommandError(f"Ambiguous existing title: {post.title}. Nothing was changed.")
        by_title[post.title] = post
    return [item for item in POSTS if item[0] not in by_title]


class Command(BaseCommand):
    help = "Preview or import the three approved notebook posts; delete only explicitly selected IDs."

    def add_arguments(self, parser):
        parser.add_argument("--apply", action="store_true", help="Apply the import after creating a SQLite backup.")
        parser.add_argument("--delete-id", action="append", type=int, default=[],
                            help="Explicit test-post ID to delete. Repeat for each confirmed test post.")

    def handle(self, *args, **options):
        ids = options["delete_id"]
        selected = validate_deletions(ids)
        pending = import_plan()
        User = get_user_model()
        username = next((name for name in AUTHORS if User.objects.filter(username=name).exists()), AUTHORS[-1])

        self.stdout.write("Current posts (ID | author | title):")
        for post in BlogPost.objects.select_related("owner").order_by("pk"):
            self.stdout.write(f"  {post.pk} | {post.owner.get_username()} | {post.title}")
        self.stdout.write(f"Author for new posts: {username}")
        for title, _, cover in pending:
            self.stdout.write(f"  Import: {title} (cover {cover})")
        for post in selected:
            self.stdout.write(f"  Delete: {post.pk} | {post.title}")
        if not options["apply"]:
            self.stdout.write("Preview only. No database changes. Use --apply with confirmed --delete-id options.")
            return
        if not pending and not selected:
            self.stdout.write("Nothing to change. Existing posts preserved.")
            return

        backup = backup_database()
        self.stdout.write(f"Database backup: {backup}")
        with transaction.atomic():
            selected = validate_deletions(ids)
            pending = import_plan()
            if selected:
                BlogPost.objects.filter(pk__in=[p.pk for p in selected]).delete()
            if pending:
                author = next((User.objects.filter(username=name).first() for name in AUTHORS
                               if User.objects.filter(username=name).exists()), None)
                if author is None:
                    # No hardcoded password / staff permissions. Use changepassword to enable login.
                    author = User.objects.create_user(username=AUTHORS[-1])
                for title, body, cover in pending:
                    BlogPost.objects.create(owner=author, title=title, text=body, cover=cover, tags=DEMO_TAGS[cover], category="Projects" if cover == 6 else "Thoughts")
        self.stdout.write(self.style.SUCCESS(f"Imported {len(pending)} posts; deleted {len(selected)} selected test posts."))
