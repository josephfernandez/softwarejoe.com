"""Render the four single-page PDF previews. Run at the repository root with PyMuPDF."""
from hashlib import sha256
from pathlib import Path
import json
import pymupdf

public = Path("public")
folder = public / "form-previews"
folder.mkdir(exist_ok=True)
files = {}
for name in ("weekly-timesheet", "biweekly-timesheet", "contractor-estimate", "sample-time-card"):
    pdf = public / (name + ".pdf")
    image = folder / (name + ".png")
    with pymupdf.open(pdf) as doc:
        assert len(doc) == 1
        pixmap = doc[0].get_pixmap(dpi=144, alpha=False, annots=True)
        pixmap.save(image)
        files[name] = dict(width=pixmap.width, height=pixmap.height,
                           pdf=sha256(pdf.read_bytes()).hexdigest(),
                           png=sha256(image.read_bytes()).hexdigest())
Path("src/form-previews.json").write_text(json.dumps(files, indent=2)+"\n", encoding="utf8")
