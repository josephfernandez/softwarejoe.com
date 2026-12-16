"""Rebuild the public editable slide pack with python-pptx 1.0.2 and Node."""
from pathlib import Path
import json
import subprocess

from pptx import Presentation
from pptx.util import Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE, MSO_CONNECTOR
from pptx.enum.text import MSO_ANCHOR, MSO_AUTO_SIZE, PP_ALIGN
from pptx.oxml.xmlchemy import OxmlElement

root = Path(__file__).resolve().parents[1]
examples = json.loads(subprocess.check_output([
    "node", "--input-type=module", "-e",
    "import {workflows} from './src/lib/workflow-map.mjs';console.log(JSON.stringify(workflows))"
], cwd=root))
deck = Presentation()
deck.slide_width, deck.slide_height = Pt(960), Pt(540)
props = deck.core_properties
props.author = props.last_modified_by = "Software Joe"
props.title = "Workflow automation templates"
props.subject = "Six editable flowcharts and a blank template"
props.comments = ""
ink, paper, leaf, gold, green = "113B33", "FFFAEF", "D5F2E6", "FFE298", "126B56"
color = RGBColor.from_string
base = 'https://softwarejoe.com/blog/workflow-automation/'
tests = [
    "The visit moves to Friday. Will a reminder still go out for Thursday?",
    "You returned the item yesterday. Should you still get a reminder?",
    "The client comments on version 2 after you send version 3. Which draft changes?",
    "The same $360 approval arrives twice. How many work orders should exist?",
    "The bill lists 12 boxes. You received 10. Who checks before the draft is created?",
    "Two people accept the same team invitation. How many workspaces should exist?",
    "[Send the same message twice. What should happen only once?]"
]
slugs = ["appointment", "return", "design", "quote", "invoice", "startup", ""]
examples.append(["[Your workflow]", "[What starts it?]", "[Which details identify this record?]",
                 "[Which action happens once?]", "[What would make this case an exception?]",
                 "[Who checks the exception and what do they do?]"])


def paragraph(tf, value, size, shade, bold=True, first=False):
    p = tf.paragraphs[0] if first else tf.add_paragraph()
    p.alignment = PP_ALIGN.LEFT
    p.space_after = Pt(0)
    p.space_before = Pt(0 if first else 6)
    p.line_spacing = 1.03
    run = p.add_run()
    run.text = value
    run.font.name = "Calibri"
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.color.rgb = color(shade)
    return run


def box(name, x, y, w, h, fill=None):
    rect = [Pt(v) for v in (x, y, w, h)]
    if fill:
        shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, *rect)
        shape.adjustments[0] = 0.12
        shape.shadow.inherit = False
        shape.fill.solid()
        shape.fill.fore_color.rgb = color(fill)
    else:
        shape = slide.shapes.add_textbox(*rect)
    shape.line.fill.background()
    shape.name = name
    tf = shape.text_frame
    tf.clear()
    tf.auto_size = MSO_AUTO_SIZE.NONE
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = Pt(16 if fill else 0)
    tf.margin_bottom = tf.margin_top = Pt(0)
    return shape


def label(x, y, w, h, value, size, shade=ink, bold=True):
    tf = box(value[:38], x, y, w, h).text_frame
    return paragraph(tf, value, size, shade, bold, True)


def step(x, y, w, h, heading, text, fill):
    shape = box(heading, x, y, w, h, fill)
    paragraph(shape.text_frame, heading, 12, leaf if fill == ink else ink, first=True)
    paragraph(shape.text_frame, text, 18, paper if fill == ink else ink)
    return shape


def connect(a, b, vertical=False):
    line = slide.shapes.add_connector(MSO_CONNECTOR.STRAIGHT if vertical else MSO_CONNECTOR.ELBOW,
                                      Pt(0), Pt(0), Pt(1), Pt(1))
    line.begin_connect(a, 2 if vertical else 3)
    line.end_connect(b, 0 if vertical else 1)
    line.line.color.rgb = color(green)
    line.line.width = Pt(2.25)
    arrow = OxmlElement("a:tailEnd")
    arrow.set("type", "triangle")
    line.line._get_or_add_ln().append(arrow)


for i in [3, 0, 1, 2, 4, 5, 6]:
    title, start, key, action, pause, check = examples[i]
    slide = deck.slides.add_slide(deck.slide_layouts[6])
    bg = slide.background.fill
    bg.solid()
    bg.fore_color.rgb = color(paper)
    label(40, 22, 246, 26, "SOFTWARE JOE    /    WORKFLOWS", 13, green)
    label(836, 22, 90, 26, f"0{len(deck.slides)}    /    07", 13, green)
    label(38, 51, 884, 56, title, 37)
    begin = step(40, 127, 245, 112, "01    START", start, ink)
    match = step(40, 269, 245, 112, "02    MATCH THE RECORD", key, "E6EDE9")
    decision = step(326, 203, 244, 164, "03    PAUSE IF", pause, gold)
    yes = step(619, 127, 301, 126, "YES    /    REVIEW", check, "FFEED0")
    no = step(619, 275, 301, 106, "NO    /    DO ONCE", action, leaf)
    connect(begin, match, True)
    connect(match, decision)
    connect(decision, yes)
    connect(decision, no)
    strip = box("Test case", 40, 408, 880, 65, ink)
    paragraph(strip.text_frame, "TEST     " + tests[i], 16, paper, first=True)
    label(40, 484, 564, 30, "Edit any box. Duplicate slide 7 to map another workflow.", 13, ink, False)
    link = label(661, 484, 263, 30, "Try the four tests at softwarejoe.com", 13, green)
    link.hyperlink.address = base + ("?plan=" + slugs[i] if slugs[i] else "") + "#workflow-plan"

deck.save(root / 'public' / 'workflow-templates.pptx')
