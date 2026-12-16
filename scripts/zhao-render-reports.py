# 姓名：赵士渤；学号：24001050205；时间：2026-12-16
import json
import time
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from lxml import etree as zhao_etree
import win32com.client

zhao_root = Path(__file__).resolve().parent.parent
zhao_work = zhao_root / 'backend/java/storage/report-work'
zhao_build = json.loads((zhao_work / 'zhao-report-build.json').read_text(encoding='utf-8'))
zhao_app = win32com.client.DispatchEx('Word.Application')
zhao_app.Visible = False
zhao_app.DisplayAlerts = 0
zhao_app.AutomationSecurity = 3
zhao_outputs = []
try:
    for zhao_item in zhao_build['zhaoReports']:
        zhao_file = Path(zhao_item['zhaoOutput'])
        print('OPEN ' + zhao_file.name, flush=True)
        zhao_doc = zhao_app.Documents.Open(str(zhao_file), ReadOnly=False, AddToRecentFiles=False)
        try:
            zhao_doc.Repaginate()
            for zhao_toc in zhao_doc.TablesOfContents:
                zhao_toc.Update()
            zhao_doc.Fields.Update()
            zhao_doc.Repaginate()
            zhao_value = {'zhaoDocx': str(zhao_file), 'zhaoPages': zhao_doc.ComputeStatistics(2), 'zhaoTocs': zhao_doc.TablesOfContents.Count, 'zhaoImages': zhao_doc.InlineShapes.Count, 'zhaoTables': zhao_doc.Tables.Count}
            zhao_entries = []
            for zhao_toc in zhao_doc.TablesOfContents:
                for zhao_paragraph in zhao_toc.Range.Paragraphs:
                    zhao_text = zhao_paragraph.Range.Text.strip('\r\n ')
                    if '\t' in zhao_text:
                        zhao_label, zhao_page = zhao_text.rsplit('\t', 1)
                        if zhao_page.isdigit():
                            zhao_entries.append((zhao_label.strip(), zhao_page))
            zhao_pdf = zhao_file.with_suffix('.pdf')
            zhao_doc.SaveAs2(str(zhao_pdf), FileFormat=17, AddToRecentFiles=False)
            zhao_value['zhaoPdf'] = str(zhao_pdf)
            zhao_outputs.append(zhao_value)
            print(json.dumps(zhao_value, ensure_ascii=False), flush=True)
        finally:
            zhao_doc.Close(0)
        if zhao_entries:
            with ZipFile(zhao_file) as zhao_zip:
                zhao_parts = {zhao_name: zhao_zip.read(zhao_name) for zhao_name in zhao_zip.namelist()}
            zhao_document = zhao_etree.fromstring(zhao_parts['word/document.xml'])
            zhao_ns = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
            for zhao_label, zhao_page in zhao_entries:
                for zhao_paragraph in zhao_document.xpath('//w:p', namespaces=zhao_ns):
                    zhao_texts = zhao_paragraph.xpath('.//w:t', namespaces=zhao_ns)
                    zhao_text = ''.join(zhao_node.text or '' for zhao_node in zhao_texts)
                    if zhao_texts and zhao_text.startswith(zhao_label) and zhao_texts[-1].text and zhao_texts[-1].text.isdigit() and len(zhao_text) > len(zhao_label):
                        zhao_texts[-1].text = zhao_page
            zhao_parts['word/document.xml'] = zhao_etree.tostring(zhao_document, xml_declaration=True, encoding='UTF-8', standalone=True)
            with ZipFile(zhao_file, 'w', ZIP_DEFLATED) as zhao_zip:
                for zhao_name, zhao_bytes in zhao_parts.items():
                    zhao_zip.writestr(zhao_name, zhao_bytes)
            zhao_value['zhaoTocEntries'] = zhao_entries
finally:
    zhao_app.Quit()
(zhao_work / 'zhao-report-render.json').write_text(json.dumps(zhao_outputs, ensure_ascii=False, indent=2), encoding='utf-8')
