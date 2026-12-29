"""Generate bilingual editable bulletin from the public operator entries; PDF export uses LibreOffice separately."""
from pathlib import Path
import json
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.opc.constants import RELATIONSHIP_TYPE as RT

root=Path(__file__).resolve().parents[1]
entries=json.loads((root/'data/logistics.json').read_text())['bulletin']
def add_link(p,text,url):
    link=OxmlElement('w:hyperlink')
    link.set(qn('r:id'),p.part.relate_to(url,RT.HYPERLINK,is_external=True))
    run=OxmlElement('w:r')
    props=OxmlElement('w:rPr')
    color=OxmlElement('w:color');color.set(qn('w:val'),'166879');props.append(color)
    underline=OxmlElement('w:u');underline.set(qn('w:val'),'single');props.append(underline)
    run.append(props)
    t=OxmlElement('w:t');t.text=text;run.append(t);link.append(run);p._p.append(link)
for n,lang in enumerate(('en','zh')):
    doc=Document()
    sec=doc.sections[0]
    sec.page_width=Inches(8.27);sec.page_height=Inches(11.69)
    sec.top_margin=Inches(.65);sec.bottom_margin=Inches(.65)
    sec.left_margin=Inches(.75);sec.right_margin=Inches(.75)
    for name in ('Normal','Title','Heading 1','Heading 2'):
        st=doc.styles[name];st.font.name='Noto Sans CJK SC' if n else 'Liberation Sans'
        st.element.get_or_add_rPr().get_or_add_rFonts().set(qn('w:eastAsia'),'Noto Sans CJK SC')
        st.font.color.rgb=RGBColor.from_string('20383F')
    normal=doc.styles['Normal'];normal.font.size=Pt(11)
    normal.paragraph_format.line_spacing=1.09
    normal.paragraph_format.space_after=Pt(4)
    head=doc.styles['Heading 1'];head.font.size=Pt(13);head.font.bold=True
    head.paragraph_format.space_before=Pt(7);head.paragraph_format.space_after=Pt(2)
    doc.styles['Title'].font.size=Pt(23)
    for border in doc.styles['Title'].element.xpath('./w:pPr/w:pBdr/w:bottom'):
        border.set(qn('w:val'),'nil')
    doc.add_heading(('Italia Explorer: winter travel bulletin','意大利探索：冬季旅行公告')[n],0)
    p=doc.add_paragraph(('Public supplement to the illustrated guide. Verified 29 December 2026','公开图文旅行手册补充。核实日期：2026 年 12 月 29 日')[n])
    p.runs[0].bold=True;p.runs[0].font.color.rgb=RGBColor.from_string('166879')
    doc.add_paragraph(('All times are local to Italy. These notices do not show live seat or ticket availability. Confirm with the operator before departure.','所有时间均为意大利当地时间。公告不提供实时车票或门票余量。出发前请通过运营商官方渠道复核。')[n])
    for entry in entries:
        doc.add_heading(entry['title'][n],level=1)
        p=doc.add_paragraph(entry['text'][n]);p.paragraph_format.keep_with_next=True
        p=doc.add_paragraph()
        for i,k in enumerate(entry['links']):
            if i:p.add_run('   /   ')
            add_link(p,k[n],k[2])
    foot=sec.footer.paragraphs[0]
    foot.add_run(('Italia Explorer V2 — public travel reference','Italia Explorer V2 公开旅行参考')[n]).italic=True
    foot.runs[0].font.size=Pt(9)
    doc.core_properties.author='Italia Explorer'
    doc.core_properties.title=('Winter transport and ticket bulletin','冬季交通与票务公告')[n]
    doc.save(root/'v2'/f'bulletin-{lang}.docx')
