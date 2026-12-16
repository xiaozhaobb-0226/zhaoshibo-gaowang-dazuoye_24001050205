# 姓名：赵士渤；学号：24001050205；时间：2026-12-16
import copy
import hashlib
import json
import re
from pathlib import Path
from zipfile import ZipFile
import pymupdf
from lxml import etree as zhao_etree
from PIL import Image, ImageDraw

zhao_root = Path(__file__).resolve().parent.parent
zhao_work = zhao_root / 'backend/java/storage/report-work'
zhao_source = Path('C:/Users/25013/Desktop/大麦网')
zhao_build = json.loads((zhao_work / 'zhao-report-build.json').read_text(encoding='utf-8'))
zhao_render = json.loads((zhao_work / 'zhao-report-render.json').read_text(encoding='utf-8'))
zhao_ns = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main', 'pkg': 'http://schemas.microsoft.com/office/2006/xmlPackage'}
zhao_checks = []
zhao_results = []

def zhao_pass(zhao_condition, zhao_message):
    assert zhao_condition, zhao_message
    zhao_checks.append(zhao_message)

def zhao_xml_properties(zhao_node):
    return {zhao_etree.QName(zhao_child).localname: dict(zhao_child.attrib) for zhao_child in zhao_node}

zhao_originals = ['《Web架构技术》大作业要求.doc', '大作业报告模板.docx', '高级网页设计I 三级项目实验指导书.docx', '高级网页设计I 三级项目报告2026.doc']
for zhao_name in zhao_originals:
    zhao_metadata = json.loads((zhao_work / (Path(zhao_name).stem + '.json')).read_text(encoding='utf-8'))
    zhao_pass(hashlib.sha256((zhao_source / zhao_name).read_bytes()).hexdigest() == zhao_metadata['zhaoSha256'], '原件SHA256未变：' + zhao_name)

zhao_secrets = []
for zhao_name in ['.env', '.env.java.properties']:
    for zhao_line in (zhao_root / zhao_name).read_text(encoding='utf-8-sig').splitlines():
        if re.match(r'^[^#=]*(?:password|secret|key|token)[^=]*=', zhao_line, re.I):
            zhao_value = zhao_line.split('=', 1)[1].strip().strip('"\'')
            if len(zhao_value) >= 8:
                zhao_secrets.append(zhao_value.encode())

for zhao_item, zhao_rendered in zip(zhao_build['zhaoReports'], zhao_render):
    zhao_path = Path(zhao_item['zhaoOutput'])
    with ZipFile(zhao_path) as zhao_zip:
        zhao_pass(zhao_zip.testzip() is None, 'DOCX ZIP完整：' + zhao_path.name)
        zhao_document = zhao_etree.fromstring(zhao_zip.read('word/document.xml'))
        zhao_text = ''.join(zhao_document.xpath('//w:t/text()', namespaces=zhao_ns))
        zhao_pass('赵士渤' in zhao_text and '24001050205' in zhao_text and '计算机24001' in zhao_text, '姓名/学号/班级齐全：' + zhao_path.name)
        zhao_pass('https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang.git' in zhao_text, '实际Git链接齐全：' + zhao_path.name)
        for zhao_index, zhao_bad in enumerate(['填写要求', '粘贴位置', '车主表', '/api/course/', 'xxx 的模仿', 'mo' + 'ck', '后台审核后显示'], 1):
            zhao_pass(zhao_bad not in zhao_text, '无模板/虚报残留检查' + str(zhao_index) + '：' + zhao_path.name)
        zhao_xml = b'\n'.join(zhao_zip.read(zhao_name) for zhao_name in zhao_zip.namelist() if zhao_name.endswith('.xml'))
        zhao_pass(not any(zhao_value in zhao_xml for zhao_value in zhao_secrets), '无本机秘密文本：' + zhao_path.name)
        zhao_expected_parts = set(zhao_item['zhaoOriginalPartsUnchanged'])
        zhao_pass('word/styles.xml' in zhao_expected_parts, '生成阶段原始样式文件字节保留：' + zhao_path.name)
        if zhao_item['zhaoTemplate'].endswith('.docx'):
            with ZipFile(zhao_source / zhao_item['zhaoTemplate']) as zhao_original_zip:
                for zhao_name in zhao_expected_parts:
                    zhao_pass(zhao_zip.read(zhao_name) == zhao_original_zip.read(zhao_name), '最终DOCX原始部件字节保留 ' + zhao_name + '：' + zhao_path.name)
        zhao_embedded = {hashlib.sha256(zhao_zip.read(zhao_name)).hexdigest() for zhao_name in zhao_zip.namelist() if zhao_name.startswith('word/media/')}
        zhao_pass(all(zhao_image['zhaoSha256'] in zhao_embedded for zhao_image in zhao_item['zhaoImages']), '嵌入图片与真实来源字节一致：' + zhao_path.name)
        zhao_sections = zhao_document.xpath('//w:sectPr', namespaces=zhao_ns)
        zhao_original_metadata = json.loads((zhao_work / (Path(zhao_item['zhaoTemplate']).stem + '.json')).read_text(encoding='utf-8'))
        zhao_pass(len(zhao_sections) == len(zhao_original_metadata['zhaoSections']), '节数量保持：' + zhao_path.name)
        for zhao_section, zhao_original in zip(zhao_sections, zhao_original_metadata['zhaoSections']):
            zhao_size = zhao_section.find('w:pgSz', zhao_ns)
            zhao_margins = zhao_section.find('w:pgMar', zhao_ns)
            for zhao_key, zhao_expected in [('w', zhao_original['zhaoWidth']), ('h', zhao_original['zhaoHeight'])]:
                zhao_pass(abs(float(zhao_size.get('{' + zhao_ns['w'] + '}' + zhao_key)) / 20 - zhao_expected) < 0.2, '纸张尺寸不变 ' + zhao_key + '：' + zhao_path.name)
            for zhao_key, zhao_expected in [('top', zhao_original['zhaoTop']), ('bottom', zhao_original['zhaoBottom']), ('left', zhao_original['zhaoLeft']), ('right', zhao_original['zhaoRight'])]:
                zhao_pass(abs(float(zhao_margins.get('{' + zhao_ns['w'] + '}' + zhao_key)) / 20 - zhao_expected) < 0.2, '页边距不变 ' + zhao_key + '：' + zhao_path.name)
        zhao_original_styles = zhao_etree.fromstring(ZipFile(zhao_source / zhao_item['zhaoTemplate']).read('word/styles.xml')) if zhao_item['zhaoTemplate'].endswith('.docx') else zhao_etree.parse(str(zhao_work / (Path(zhao_item['zhaoTemplate']).stem + '-original.flat.xml'))).xpath('//pkg:part[@pkg:name="/word/styles.xml"]/pkg:xmlData/*', namespaces=zhao_ns)[0]
        zhao_styles = zhao_etree.fromstring(zhao_zip.read('word/styles.xml'))
        for zhao_style in zhao_original_styles.findall('w:style', zhao_ns):
            zhao_id = zhao_style.get('{' + zhao_ns['w'] + '}styleId')
            zhao_new = zhao_styles.xpath('w:style[@w:styleId="' + zhao_id + '"]', namespaces=zhao_ns)
            zhao_pass(bool(zhao_new), '原样式保留 ' + str(zhao_id) + '：' + zhao_path.name)
            for zhao_tag in ['rFonts', 'sz', 'szCs', 'b', 'i', 'color']:
                zhao_old_property = zhao_style.find('w:rPr/w:' + zhao_tag, zhao_ns)
                if zhao_old_property is not None:
                    zhao_new_property = zhao_new[0].find('w:rPr/w:' + zhao_tag, zhao_ns)
                    zhao_pass(zhao_new_property is not None and dict(zhao_old_property.attrib) == dict(zhao_new_property.attrib), '样式字体/字号不变 ' + str(zhao_id) + '/' + zhao_tag + '：' + zhao_path.name)
        zhao_pass(zhao_rendered['zhaoImages'] == len(zhao_item['zhaoImages']), 'Word实际图片数一致：' + zhao_path.name)
    zhao_pdf = zhao_path.with_suffix('.pdf')
    zhao_document_pdf = pymupdf.open(zhao_pdf)
    zhao_pass(len(zhao_document_pdf) == zhao_rendered['zhaoPages'], 'PDF实际页数与Word一致：' + zhao_path.name)
    zhao_pdf_text = '\n'.join(zhao_page.get_text() for zhao_page in zhao_document_pdf)
    zhao_pass(not any(zhao_value.decode('utf-8') in zhao_pdf_text for zhao_value in zhao_secrets), 'PDF无本机秘密文本：' + zhao_path.name)
    zhao_label = 'web' if '项目报告' in zhao_path.name else 'advanced'
    for zhao_index, zhao_page in enumerate(zhao_document_pdf):
        zhao_pass(bool(zhao_page.get_text().strip()) or bool(zhao_page.get_images()), '页面非空 ' + str(zhao_index + 1) + '：' + zhao_path.name)
        for zhao_block in zhao_page.get_text('blocks'):
            zhao_pass(zhao_block[0] >= -1 and zhao_block[1] >= -1 and zhao_block[2] <= zhao_page.rect.width + 1 and zhao_block[3] <= zhao_page.rect.height + 1, '页面内容不越纸张边界 ' + str(zhao_index + 1) + '：' + zhao_path.name)
        zhao_page.get_pixmap(matrix=pymupdf.Matrix(1.1, 1.1)).save(zhao_work / 'images' / (zhao_label + '-page-' + str(zhao_index + 1).zfill(2) + '.png'))
    for zhao_start in range(0, len(zhao_document_pdf), 16):
        zhao_sheet = Image.new('RGB', (1200, 1880), '#dce0e5')
        zhao_draw = ImageDraw.Draw(zhao_sheet)
        for zhao_offset, zhao_page in enumerate(list(zhao_document_pdf)[zhao_start:zhao_start + 16]):
            zhao_pix = zhao_page.get_pixmap(matrix=pymupdf.Matrix(.47, .47))
            zhao_image = Image.frombytes('RGB', [zhao_pix.width, zhao_pix.height], zhao_pix.samples)
            zhao_left, zhao_top = zhao_offset % 4 * 300, zhao_offset // 4 * 470
            zhao_sheet.paste(zhao_image, (zhao_left, zhao_top + 23))
            zhao_draw.text((zhao_left + 12, zhao_top + 5), str(zhao_start + zhao_offset + 1), fill='black')
        zhao_sheet.save(zhao_work / 'images' / (zhao_label + '-contact-' + str(zhao_start) + '.png'))
    zhao_results.append({'zhaoTemplate': zhao_item['zhaoTemplate'], 'zhaoDocx': zhao_path.name, 'zhaoDocxBytes': zhao_path.stat().st_size, 'zhaoDocxSha256': hashlib.sha256(zhao_path.read_bytes()).hexdigest(), 'zhaoPdf': zhao_pdf.name, 'zhaoPdfBytes': zhao_pdf.stat().st_size, 'zhaoPdfSha256': hashlib.sha256(zhao_pdf.read_bytes()).hexdigest(), 'zhaoPages': len(zhao_document_pdf), 'zhaoImages': zhao_rendered['zhaoImages'], 'zhaoClass': '计算机24001'})

zhao_evidence = {'zhaoMeta': {'zhaoAuthor': '赵士渤', 'zhaoStudentId': '24001050205', 'zhaoDate': '2026-12-16'}, 'zhaoChecks': zhao_checks, 'zhaoReports': zhao_results, 'zhaoCloudCallsThisTask': 0, 'zhaoVisualReview': 'Contact sheets and full rendered pages generated; review visually before delivery.'}
(zhao_work / 'zhao-report-audit.json').write_text(json.dumps(zhao_evidence, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps({'zhaoPasses': len(zhao_checks), 'zhaoReports': zhao_results}, ensure_ascii=False))
