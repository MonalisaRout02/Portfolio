"""Self-check: python3 check.py — anchors, local files and ids in the HTML all resolve."""
import pathlib
from html.parser import HTMLParser

root = pathlib.Path(__file__).parent


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.refs = [], []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            self.ids.append(a["id"])
        self.refs += [a[k] for k in ("href", "src") if k in a]
        if tag == "img":
            assert a.get("alt") and a.get("width") and a.get("height"), f"img needs alt/size: {a}"


pages = {}
for name in ("index.html", "Work.html"):
    pages[name] = Page()
    pages[name].feed((root / name).read_text())

for name, page in pages.items():
    assert len(page.ids) == len(set(page.ids)), f"{name}: duplicate id"
    for ref in page.refs:
        if ref.startswith(("https://", "mailto:")):
            continue
        path, _, anchor = ref.partition("#")
        target = path or name
        assert (root / target).is_file(), f"{name}: missing {ref}"
        assert not anchor or anchor in pages[target].ids, f"{name}: bad anchor {ref}"
print("OK")
