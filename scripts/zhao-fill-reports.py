# 姓名：赵士渤；学号：24001050205；时间：2026-12-16
import base64
import copy
import hashlib
import io
import json
import re
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from lxml import etree as zhao_etree
from PIL import Image, ImageDraw, ImageFont

zhao_root = Path(__file__).resolve().parent.parent
zhao_work = zhao_root / 'backend/java/storage/report-work'
zhao_images = zhao_work / 'images'
zhao_source = Path('C:/Users/25013/Desktop/大麦网')
zhao_output = zhao_source / '报告成品'
zhao_facts = json.loads((zhao_work / 'zhao-report-facts.json').read_text(encoding='utf-8'))
zhao_ns = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main', 'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'pkg': 'http://schemas.microsoft.com/office/2006/xmlPackage'}
zhao_w = '{' + zhao_ns['w'] + '}'
zhao_repo = 'https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang.git'
zhao_java = 'backend/java/src/main/java/zhao/damai/'

def zhao_text(zhao_node):
    return ''.join(zhao_node.xpath('.//w:t/text()', namespaces=zhao_ns))

def zhao_element(zhao_name, **zhao_attributes):
    zhao_node = zhao_etree.Element(zhao_w + zhao_name)
    for zhao_key, zhao_value in zhao_attributes.items():
        zhao_node.set(zhao_w + zhao_key, str(zhao_value))
    return zhao_node

def zhao_parts(zhao_name):
    if zhao_name.endswith('.docx'):
        with ZipFile(zhao_source / zhao_name) as zhao_zip:
            return {zhao_item: zhao_zip.read(zhao_item) for zhao_item in zhao_zip.namelist()}
    zhao_flat = zhao_etree.parse(str(zhao_work / (Path(zhao_name).stem + '-original.flat.xml')))
    zhao_result = {}
    zhao_types = zhao_etree.Element('{http://schemas.openxmlformats.org/package/2006/content-types}Types', nsmap={None: 'http://schemas.openxmlformats.org/package/2006/content-types'})
    for zhao_part in zhao_flat.findall('pkg:part', zhao_ns):
        zhao_path = zhao_part.get('{' + zhao_ns['pkg'] + '}name')
        zhao_type = zhao_part.get('{' + zhao_ns['pkg'] + '}contentType')
        zhao_xml = zhao_part.find('pkg:xmlData', zhao_ns)
        zhao_result[zhao_path.lstrip('/')] = zhao_etree.tostring(zhao_xml[0], xml_declaration=True, encoding='UTF-8', standalone=True) if zhao_xml is not None else base64.b64decode(zhao_part.find('pkg:binaryData', zhao_ns).text)
        zhao_etree.SubElement(zhao_types, '{http://schemas.openxmlformats.org/package/2006/content-types}Override', PartName=zhao_path, ContentType=zhao_type)
    zhao_result['[Content_Types].xml'] = zhao_etree.tostring(zhao_types, xml_declaration=True, encoding='UTF-8')
    return zhao_result

class zhaoReport:
    def __init__(self, zhao_name):
        self.zhao_name = zhao_name
        self.zhao_parts = zhao_parts(zhao_name)
        self.zhao_original = dict(self.zhao_parts)
        self.zhao_document = zhao_etree.fromstring(self.zhao_parts['word/document.xml'])
        self.zhao_body = self.zhao_document.find('w:body', zhao_ns)
        self.zhao_rels = zhao_etree.fromstring(self.zhao_parts['word/_rels/document.xml.rels'])
        self.zhao_types = zhao_etree.fromstring(self.zhao_parts['[Content_Types].xml'])
        self.zhao_tables = self.zhao_document.xpath('//w:tbl', namespaces=zhao_ns)
        self.zhao_image_count = 0
        self.zhao_image_manifest = []
        self.zhao_base = next((zhao_item for zhao_item in self.zhao_body if zhao_item.tag == zhao_w + 'p' and zhao_text(zhao_item).startswith('（填写要求：150')), None)
        if self.zhao_base is None:
            self.zhao_base = next(zhao_item for zhao_item in self.zhao_body if zhao_item.tag == zhao_w + 'p' and zhao_text(zhao_item) == '首页原图')

    def zhao_p(self, zhao_value, zhao_base=None):
        zhao_base = zhao_base if zhao_base is not None else self.zhao_base
        zhao_paragraph = zhao_element('p')
        zhao_properties = zhao_base.find('w:pPr', zhao_ns)
        if zhao_properties is not None:
            zhao_properties = copy.deepcopy(zhao_properties)
            for zhao_node in zhao_properties.xpath('w:sectPr|w:pageBreakBefore', namespaces=zhao_ns):
                zhao_properties.remove(zhao_node)
            zhao_paragraph.append(zhao_properties)
        zhao_run = zhao_element('r')
        zhao_style = zhao_base.find('w:r/w:rPr', zhao_ns)
        if zhao_style is not None:
            zhao_run.append(copy.deepcopy(zhao_style))
        for zhao_index, zhao_line in enumerate(str(zhao_value).split('\n')):
            if zhao_index:
                zhao_run.append(zhao_element('br'))
            zhao_content = zhao_element('t')
            zhao_content.set('{http://www.w3.org/XML/1998/namespace}space', 'preserve')
            zhao_content.text = zhao_line
            zhao_run.append(zhao_content)
        zhao_paragraph.append(zhao_run)
        return zhao_paragraph

    def zhao_replace(self, zhao_node, zhao_new):
        zhao_parent = zhao_node.getparent()
        zhao_index = zhao_parent.index(zhao_node)
        zhao_parent.remove(zhao_node)
        for zhao_offset, zhao_item in enumerate(zhao_new):
            zhao_parent.insert(zhao_index + zhao_offset, zhao_item)

    def zhao_after(self, zhao_node, zhao_new):
        zhao_parent = zhao_node.getparent()
        zhao_index = zhao_parent.index(zhao_node) + 1
        for zhao_offset, zhao_item in enumerate(zhao_new):
            zhao_parent.insert(zhao_index + zhao_offset, zhao_item)

    def zhao_cell(self, zhao_cell, zhao_value):
        zhao_base = zhao_cell.find('w:p', zhao_ns)
        for zhao_child in list(zhao_cell):
            if zhao_child.tag != zhao_w + 'tcPr':
                zhao_cell.remove(zhao_child)
        zhao_cell.append(self.zhao_p(zhao_value, zhao_base))

    def zhao_table(self, zhao_template, zhao_rows):
        zhao_table = copy.deepcopy(zhao_template)
        zhao_old_rows = zhao_table.findall('w:tr', zhao_ns)
        for zhao_row in zhao_old_rows:
            zhao_table.remove(zhao_row)
        for zhao_index, zhao_values in enumerate(zhao_rows):
            zhao_base_row = zhao_old_rows[0 if zhao_index == 0 else 1]
            zhao_row = copy.deepcopy(zhao_base_row)
            zhao_cells = zhao_row.findall('w:tc', zhao_ns)
            assert len(zhao_cells) == len(zhao_values)
            for zhao_cell, zhao_value in zip(zhao_cells, zhao_values):
                self.zhao_cell(zhao_cell, zhao_value)
            zhao_table.append(zhao_row)
        return zhao_table

    def zhao_image(self, zhao_file, zhao_width=410, zhao_height=420):
        zhao_path = Path(zhao_file)
        if not zhao_path.is_absolute():
            zhao_path = zhao_images / zhao_path
        zhao_bytes = zhao_path.read_bytes()
        with Image.open(io.BytesIO(zhao_bytes)) as zhao_image:
            zhao_size = zhao_image.size
        zhao_scale = min(zhao_width / zhao_size[0], zhao_height / zhao_size[1])
        zhao_cx, zhao_cy = [int(zhao_dimension * zhao_scale * 12700) for zhao_dimension in zhao_size]
        self.zhao_image_count += 1
        zhao_id = 'rIdZhaoReport' + str(self.zhao_image_count)
        zhao_ext = zhao_path.suffix.lower().lstrip('.')
        zhao_target = 'media/zhao-report-' + str(self.zhao_image_count) + '.' + zhao_ext
        self.zhao_parts['word/' + zhao_target] = zhao_bytes
        zhao_etree.SubElement(self.zhao_rels, '{http://schemas.openxmlformats.org/package/2006/relationships}Relationship', Id=zhao_id, Type=zhao_ns['r'] + '/image', Target=zhao_target)
        zhao_type_ns = '{http://schemas.openxmlformats.org/package/2006/content-types}'
        if not any(zhao_node.get('Extension') == zhao_ext for zhao_node in self.zhao_types):
            zhao_etree.SubElement(self.zhao_types, zhao_type_ns + 'Default', Extension=zhao_ext, ContentType='image/jpeg' if zhao_ext in ['jpg', 'jpeg'] else 'image/png')
        zhao_docid = 5000 + self.zhao_image_count
        zhao_xml = f'''<w:r xmlns:w="{zhao_ns['w']}" xmlns:r="{zhao_ns['r']}"><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0"><wp:extent cx="{zhao_cx}" cy="{zhao_cy}"/><wp:docPr id="{zhao_docid}" name="zhao-report-{self.zhao_image_count}" descr="{zhao_path.stem}"/><wp:cNvGraphicFramePr/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="0" name="zhao-report-{self.zhao_image_count}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="{zhao_id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="{zhao_cx}" cy="{zhao_cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>'''
        self.zhao_image_manifest.append({'zhaoFile': str(zhao_path.relative_to(zhao_root)) if zhao_path.is_relative_to(zhao_root) else str(zhao_path), 'zhaoSha256': hashlib.sha256(zhao_bytes).hexdigest(), 'zhaoWidthPoints': round(zhao_cx / 12700, 2), 'zhaoHeightPoints': round(zhao_cy / 12700, 2)})
        return zhao_etree.fromstring(zhao_xml.encode('utf-8'))

    def zhao_fig(self, zhao_files, zhao_caption):
        zhao_files = zhao_files if isinstance(zhao_files, list) else [zhao_files]
        zhao_paragraph = self.zhao_p('')
        zhao_properties = zhao_paragraph.find('w:pPr', zhao_ns)
        if zhao_properties is None:
            zhao_properties = zhao_element('pPr')
            zhao_paragraph.insert(0, zhao_properties)
        for zhao_node in list(zhao_properties):
            if zhao_node.tag in [zhao_w + zhao_key for zhao_key in ['ind', 'spacing', 'jc', 'keepNext']]:
                zhao_properties.remove(zhao_node)
        zhao_properties.append(zhao_element('jc', val='center'))
        zhao_properties.append(zhao_element('spacing', before=80, after=80, line=240, lineRule='auto'))
        zhao_properties.append(zhao_element('keepNext'))
        for zhao_file in zhao_files:
            zhao_paragraph.append(self.zhao_image(zhao_file, 195 if len(zhao_files) == 2 else 410, 405))
        return [zhao_paragraph, self.zhao_p(zhao_caption)]

    def zhao_write(self, zhao_path):
        self.zhao_parts['word/document.xml'] = zhao_etree.tostring(self.zhao_document, xml_declaration=True, encoding='UTF-8', standalone=True)
        self.zhao_parts['word/_rels/document.xml.rels'] = zhao_etree.tostring(self.zhao_rels, xml_declaration=True, encoding='UTF-8', standalone=True)
        self.zhao_parts['[Content_Types].xml'] = zhao_etree.tostring(self.zhao_types, xml_declaration=True, encoding='UTF-8', standalone=True)
        zhao_path.parent.mkdir(parents=True, exist_ok=True)
        with ZipFile(zhao_path, 'w', ZIP_DEFLATED) as zhao_zip:
            for zhao_name, zhao_content in self.zhao_parts.items():
                zhao_zip.writestr(zhao_name, zhao_content)
        zhao_unchanged = [zhao_name for zhao_name, zhao_content in self.zhao_original.items() if self.zhao_parts.get(zhao_name) == zhao_content]
        assert 'word/styles.xml' in zhao_unchanged
        for zhao_name in self.zhao_original:
            if re.match(r'word/(?:header|footer)\d+\.xml$', zhao_name):
                assert zhao_name in zhao_unchanged
        zhao_old = zhao_etree.fromstring(self.zhao_original['word/document.xml'])
        assert [zhao_etree.tostring(zhao_item) for zhao_item in zhao_old.xpath('//w:sectPr', namespaces=zhao_ns)] == [zhao_etree.tostring(zhao_item) for zhao_item in self.zhao_document.xpath('//w:sectPr', namespaces=zhao_ns)]
        zhao_content = zhao_text(self.zhao_document)
        for zhao_bad in ['（填写要求', '粘贴位置', '车主表', 'api/course/save', 'xxx 的模仿', 'mo' + 'ck', '全部撰写完成后']:
            assert zhao_bad not in zhao_content, zhao_bad
        return {'zhaoTemplate': self.zhao_name, 'zhaoOutput': str(zhao_path), 'zhaoImages': self.zhao_image_manifest, 'zhaoOriginalPartsUnchanged': zhao_unchanged, 'zhaoTables': len(self.zhao_document.xpath('//w:tbl', namespaces=zhao_ns)), 'zhaoTextLength': len(zhao_content)}

def zhao_prepare_images():
    for zhao_name in ['database', 'cache', 'logs', 'git', 'unit', 'public-git']:
        zhao_file = zhao_images / ('console-' + zhao_name + '.png')
        with Image.open(zhao_file) as zhao_image:
            zhao_box = (70, 260, 1150, 500) if zhao_name == 'public-git' else (280, 350, min(1330, zhao_image.width), min(935, zhao_image.height))
            zhao_image.crop(zhao_box).save(zhao_images / ('console-' + zhao_name + '-crop.png'))
    zhao_font = ImageFont.truetype('C:/Windows/Fonts/msyh.ttc', 25)
    zhao_title = ImageFont.truetype('C:/Windows/Fonts/msyhbd.ttc', 36)
    zhao_image = Image.new('RGB', (1800, 1190), 'white')
    zhao_draw = ImageDraw.Draw(zhao_image)
    zhao_draw.text((36, 20), '数据库 E-R 关系图（来自当前 MySQL 外键元数据）', font=zhao_title, fill='#242b3a')
    zhao_positions = {'zhao_categories': (30, 150), 'zhao_venues': (30, 430), 'zhao_events': (480, 150), 'zhao_banners': (970, 150), 'zhao_videos': (1410, 150), 'zhao_users': (30, 840), 'zhao_orders': (480, 640), 'zhao_reviews': (970, 640), 'zhao_favorites': (1410, 520), 'zhao_files': (1410, 840)}
    zhao_names = {'zhao_users': '用户', 'zhao_categories': '分类', 'zhao_venues': '场馆', 'zhao_events': '演出 / 电影资料', 'zhao_banners': '轮播', 'zhao_videos': '来源视频', 'zhao_orders': '预约订单', 'zhao_reviews': '流程评价', 'zhao_favorites': '想看收藏', 'zhao_files': '上传文件'}
    for zhao_relation in zhao_facts['zhaoRelations']:
        if zhao_relation['zhaoTable'] not in zhao_positions:
            continue
        zhao_child = zhao_positions[zhao_relation['zhaoTable']]
        zhao_parent = zhao_positions[zhao_relation['zhaoTarget']]
        zhao_start = (zhao_child[0] + 170, zhao_child[1] + 65)
        zhao_end = (zhao_parent[0] + 170, zhao_parent[1] + 65)
        zhao_draw.line([zhao_start, zhao_end], fill='#a1acbc', width=3)
        zhao_draw.ellipse((zhao_start[0] - 7, zhao_start[1] - 7, zhao_start[0] + 7, zhao_start[1] + 7), fill='#ef784e')
    for zhao_table, (zhao_left, zhao_top) in zhao_positions.items():
        zhao_draw.rounded_rectangle((zhao_left, zhao_top, zhao_left + 350, zhao_top + 165), radius=12, fill='#fff3eb', outline='#d0b8a7', width=2)
        zhao_draw.text((zhao_left + 14, zhao_top + 12), zhao_table, font=zhao_font, fill='#2d3747')
        zhao_draw.text((zhao_left + 14, zhao_top + 58), zhao_names[zhao_table], font=zhao_font, fill='#874c35')
        zhao_draw.text((zhao_left + 14, zhao_top + 104), 'PK zhao_id · ' + str(zhao_facts['zhaoCounts'][zhao_table]) + ' 条', font=zhao_font, fill='#4c596b')
    zhao_draw.text((36, 1080), '连线表示实际 FOREIGN KEY；橙点为外键所属子表。视频无强制演出外键，不冒充某艺人现场。', font=zhao_font, fill='#4c596b')
    zhao_draw.text((36, 1120), '另2张历史样例表仅留档，不参与当前业务接口和运营统计；本图不包含 Flyway 元数据表。', font=zhao_font, fill='#4c596b')
    zhao_image.save(zhao_images / 'database-er.png')
    zhao_image = Image.new('RGB', (1700, 770), 'white')
    zhao_draw = ImageDraw.Draw(zhao_image)
    zhao_draw.text((40, 25), '同一项目的前后端分离与分层架构', font=zhao_title, fill='#242b3a')
    for zhao_top, zhao_value in [(120, '移动端：13个独立 HTML 页面 · 公共 CSS · 原生 ES6 · 本地 SVG / 图片 / 视频'), (250, 'fetch + JSON / HTTP 8081 同源 → Controller（校验、JWT、统一响应）'), (380, 'Service（预约事务、权限、缓存、上传、模型代理）→ Mapper / MyBatis-Plus'), (510, 'MySQL：10张当前业务表 / Redis：分类缓存、会话与限流 / 本地图片文件')]:
        zhao_draw.rounded_rectangle((40, zhao_top, 1660, zhao_top + 90), radius=12, fill='#fff3eb', outline='#d0b8a7', width=2)
        zhao_draw.text((70, zhao_top + 28), zhao_value, font=zhao_font, fill='#2d3747')
        if zhao_top < 510:
            zhao_draw.line([(850, zhao_top + 90), (850, zhao_top + 128)], fill='#ef784e', width=5)
    zhao_draw.text((40, 660), '模型调用仅由服务端 HTTPS 代理执行；密钥不进入浏览器。后台6页复用同一API及鉴权。', font=zhao_font, fill='#4c596b')
    zhao_image.save(zhao_images / 'architecture.png')

def zhao_common_facts(zhao_report):
    return [zhao_report.zhao_p('项目口径：两个课程共用同一套源码和同一Java后端。13个前台页面、6个后台页面，统一使用css/zhaoshibo.css；Spring Boot / MyBatis-Plus / MyBatis / MySQL / Redis / JWT / BCrypt，正式入口http://127.0.0.1:8081。历史Node实现仅留在Git历史，不是另一套交付版本。'), zhao_report.zhao_p('数据口径：当前12张zhao表中10张为现行业务表，2张历史样例表不参与接口/运营统计。正式库59条内容=55条有来源/原图档案+4条明确功能验收任务，39场馆、13用户、24预约、12流程评价、36收藏、3轮播、4来源视频。12个测试账号、零金额预约和流程评价已标身份，不能当成实际观众、出票或支付收入。'), zhao_report.zhao_p('本报告页面与代码截图于2026年12月16日本机实际采集；代码图来自Trae CN实际编辑器，终端图为真实执行结果。接口批量、兼容性、还原及AI调用图引用同日已有验证记录并单独注明范围。报告填写期间未新增云端模型调用，未改动正式业务数据。')]

def zhao_advanced():
    zhao_report = zhaoReport('高级网页设计I 三级项目报告2026.doc')
    zhao_cells = zhao_report.zhao_tables[0].xpath('w:tr/w:tc', namespaces=zhao_ns)
    zhao_report.zhao_cell(zhao_cells[1], '24001050205')
    zhao_report.zhao_cell(zhao_cells[3], '赵士渤')
    zhao_values = ['大麦网移动端观演服务系统的模仿与制作', '☑ 给定题目　　□ 自拟题目', '□ PC端　　☑ 移动端', '☑ 全栈（路径A：Spring Boot + MySQL + Redis）', 'Codex CLI；Trae CN用于本次源码截图', '开发助手底层型号未公开；运行时配置智谱glm-4-flash-250414，真实调用证据见2.1.6', zhao_repo + '\n公开Git发布，不等于公网业务部署', '13个（后台6个另计）', '6类：轮播、Tab、搜索过滤、滚动监听、本地存储、表单校验', '3处：CSS过渡、CSS动画、Canvas逐帧', '至少16项前台实际调用；系统契约47项业务HTTP操作、43个路径', '8类对象；演出/分类/场馆/用户等完整CRUD；订单状态流与评价查看/删除另说明', 'JWT/BCrypt、Redis缓存与会话、图片校验上传、预约幂等与事务、真实影像来源、服务端AI问答', '2026年12月14日至2026年12月16日（按现有可追溯开发记录）']
    for zhao_row, zhao_value in zip(zhao_report.zhao_tables[1].findall('w:tr', zhao_ns), zhao_values):
        zhao_report.zhao_cell(zhao_row.findall('w:tc', zhao_ns)[1], zhao_value)
    zhao_report.zhao_after(zhao_report.zhao_tables[1], [zhao_report.zhao_p('班级：计算机24001。选题为大麦网移动端；参考用户提供的首页、影院·场馆、大麦VIP、现场、我的五张原图，保持搜索、五列两行分类、卡片和五栏底导航视觉语言。资料真实性与业务边界优先于复制无法核实的票价、销量、会员承诺。')] + zhao_common_facts(zhao_report))
    zhao_sections = {
        '首页原图': zhao_report.zhao_fig([zhao_source / '首页.jpg', 'home.png'], '图1 首页参考原图（左，用户提供，仅作报告对照）与当前430px移动端实现（右）。搜索框、两行五类、本地SVG、双推广卡及底导航由HTML/CSS实现，未将整张截图用于页面。'),
        '首页实现图': [zhao_report.zhao_p('首页index.html：导航分类与底栏使用assests/fonts本地SVG；推荐、电影和轮播由/api/home等JSON驱动。保留原16张海报档案，未知票价显示“票价待核实”，电影按钮为资料入口，不虚构购票。轮播/Canvas位于推荐区下方，首屏与参考图保持主要层次。')],
        '栏目 / 列表页实现图': zhao_report.zhao_fig(['list.png', 'search.png'], '图2 list.html分类列表与search.html搜索结果。Flex/Grid卡片布局；category/kw/page/size传入接口，空结果、失败和加载状态独立处理。') + [zhao_report.zhao_p('列表点击以detail.html?id=记录ID进入同一详情模板；分类切换重新请求，不通过堆叠静态HTML伪造数据驱动。搜索输入350ms防抖，回车确认；结果总数与分页来自接口。')],
        '内容 / 详情页实现图': zhao_report.zhao_fig('detail.png', '图3 detail.html?id=zhao-public-fayzz-live：URLSearchParams解析id，GET /api/events/{id}载入北京站完整资料。') + [zhao_report.zhao_p('详情比列表增加来源链接、完整介绍、场馆/档期说明、图片用途、预约资格、评价与同类推荐。资料未知或历史档案不开放预约；后端仍核验价格、日期、开放标记与剩余名额。系列历史海报、实际艺人或场馆照片均注明用途，不冒充对应当周海报。')],
        '个人中心（我的）实现图': zhao_report.zhao_fig(['profile.png', 'orders.png'], '图4 个人中心与本人预约页：登录身份为功能验收账号01，2笔预约与3项收藏由数据库接口返回，非实际观众交易。') + [zhao_report.zhao_p('profile.html通过/api/me校验服务器身份；收藏走/api/me/favorites，本人资料/改密重新核验密码，注销删除Redis会话。orders.html支持本人预约列表、状态和取消；完成状态才可提交一次评价，严禁读取他人订单。')],
        '登录 / 注册页实现图': zhao_report.zhao_fig(['login.png', 'register.png'], '图5 两个独立登录、注册页面，真实调用/auth接口，非弹窗或空白占页。') + [zhao_report.zhao_p('前端标签、required、用户名正则、密码长度/邮箱校验与后端Bean Validation共同约束。密码以BCrypt强度12存储。登录JWT保存在sessionStorage，刷新仍由/api/me验真；退出、过期、账号禁用或修改密码后旧凭据失效。管理员无公开默认口令。')],
        '其他页面实现图（如LLM调用）': zhao_report.zhao_fig(['venues.png', 'vip.png'], '图6 影院·场馆venues.html与VIP服务页vip.html。场馆资料由接口读取；VIP为界面和服务入口，未开通付费会员或真实积分兑换。') + zhao_report.zhao_fig(['live.png', 'about.png'], '图7 现场live.html和帮助about.html：现场提供具有来源/授权说明的本地影像、Tab及视频播放；帮助页说明系统功能及真实范围。') + zhao_report.zhao_fig('assistant.png', '图8 assistant.html当前服务状态与问答界面，首页左上Ai为入口；本次截图未发送新模型请求。') + zhao_report.zhao_fig(zhao_root / 'docs/unification-evidence/step-09/zhao-ai-live-1.jpg', '图9 第九项已保存的Java真实模型问答截图（2026-12-16）：实际HTTP200；回答不提供官方出票或支付。不是本次重新调用。') + [zhao_report.zhao_p('LLM用途与实现：服务端读取本机私有密钥，向智谱HTTPS接口发送用户问题与公开目录上下文；前端只调用POST /api/ai/chat。兼容约定JSON和实际纯文本回答，不补造推荐ID，不暴露密钥。此前两轮真实200证据的目录为当时43条，本次已扩为59条，不能将旧调用泛化为当前全目录实测或永久可用。模型名称为配置标签，不补造供应商底层版本。'), zhao_report.zhao_p('13页清单：index、list、search、detail、login、register、profile、orders、venues、vip、live、assistant、about（均为独立.html文件）。管理页admin/下6页不计入前台数量。页面具有viewport、页头、main及页脚/底导航；移动端使用相对宽度、Flex/Grid与统一样式。')],
        '项目目录结构截图': zhao_report.zhao_fig('directory.png', '图10 Trae CN实际项目目录和README。assests保留原拼写，css/js资源分类，backend/java分层；根目录包含README.md和agents.md。') + [zhao_report.zhao_p('命名与规范：自有类名、变量、函数和表名以zhao开头，JavaScript使用const/let、严格比较与addEventListener；HTML/CSS/JS/Markdown头写姓名、学号、日期。第三方SVG符号和标准API不改名。图片/字体/图标/视频本地化，无前端框架、UI库、CSS框架或CDN。源码包排除node_modules、target、运行库、日志及本机密钥。')],
        '提示词记录文件截图': zhao_report.zhao_fig('code-prompt.png', '图11 原生提示词Markdown记录在Trae CN中打开。记录真实用户提示、时间、工具/模型、产出、验证与修改；敏感输入仅脱敏。') + [zhao_report.zhao_p('根文件24001050205-zhaoshibo-prompt.md已累计46条真实记录；历史日期按可核验精度说明，不补造精确发送时刻、模型版本或历史提交。本次报告任务作为第46条追加，截图若先于追加显示45条，仅为同日拍摄先后，不回改旧过程证据。')],
        '数据库表与测试数据截图': zhao_report.zhao_fig('console-database-crop.png', '图12 Trae终端真实只读MySQL查询：12张表行数及公开内容/预约状态，不读取密码散列或私有个人字段。') + zhao_report.zhao_fig('database-er.png', '图13 依据实际information_schema外键元数据绘制的E-R关系图，非伪造Workbench界面。') + [zhao_report.zhao_p('至少5张核心表为用户zhao_users、轮播zhao_banners、内容zhao_events、订单zhao_orders、评价zhao_reviews；另有分类、场馆、收藏、文件、视频。SQL按Flyway V1—V4建表/迁移，外键保护引用，预约/评价通过真实接口入库。安全全表导出来自独立验收库，数量不等同正式库；其账号全部禁用，不交付原口令散列。')],
        '接口测试截图': zhao_report.zhao_fig('swagger.png', '图14 本机Springdoc Swagger页面，实际由当前Java OpenAPI生成；47业务操作，不含4条静态映射。') + zhao_report.zhao_fig(zhao_root / 'docs/unification-evidence/completion/api/zhao-postman-01.jpg', '图15 同日已有实际Postman登录请求HTTP200（临时隔离库，敏感项已遮罩），53次Send覆盖47操作，逐项响应见根接口文档。') + zhao_report.zhao_fig('network-headers.png', '图16 Chrome真实Network请求：/api/events/zhao-public-fayzz-live返回200及application/json，同源URL与详情id一致。') + [zhao_report.zhao_p('统一返回{code,message,data}：成功code=0，失败状态与code一致，失败data=null。本次实际只读复验：未登录管理401、size=0参数400、不存在内容404。上传缺少文件/解析失败400，超5MB413，不支持类型415；上传成功和异常覆盖另有原第7/8项隔离实测，不以Postman缺文件400冒充成功。')],
        '后台管理 / 仪表盘截图': zhao_report.zhao_fig('admin-index.png', '图17 当前正式库后台统计卡片，包含明确功能验收数据。') + zhao_report.zhao_fig('admin-chart.png', '图17-1 实际分类SVG统计图，数据由/api/admin/stat/overview实时聚合，不称ECharts。') + zhao_report.zhao_fig('admin-events.png', '图18 内容管理实际接口列表，搜索、分页、新增、编辑和删除；分类、用户、场馆使用同一鉴权和CRUD框架。') + [zhao_report.zhao_p('8类管理对象：演出、分类、场馆、用户、轮播、视频、订单、评价。前6类具有对应增删改查；订单只能走确认/完成/取消状态机，评价可查看/搜索/分页/删除，不存在独立审核状态，不为凑CRUD破坏交易规则。后台页先验/api/me的管理员角色；服务端每个管理API仍独立鉴权，匿名401、普通用户403。库存行锁、重复请求幂等、完成后唯一评价、外键冲突409均有隔离测试证据。')],
        'Git 提交记录截图': zhao_report.zhao_fig('console-git-crop.png', '图19 本机Git实际提交记录及origin，提交时间不回填，feat/fix/docs与真实功能对应。') + [zhao_report.zhao_p('发布采用指导书允许的“公开Git仓库”路线：' + zhao_repo + '。提交次数大于3；既有匿名Git读取main成功记录和交付包冷启动证据可复查。选择此路线不声称MySQL、Redis或整个系统已部署公网。')],
        '发布网址在线访问截图': [zhao_report.zhao_p('本项目选择Git发布而非公网平台；这里以真实origin/提交截图及匿名Git读取证据说明，实际业务访问地址为http://127.0.0.1:8081。本机地址不是公开发布网址。仓库规范名称zhaoshibo0205被另一仓库占用，用户最新要求暂缓改名，因此保留现名并如实列为需本人/教师确认项。')],
        'AI 工具使用截图': zhao_report.zhao_fig('ai-codex.png', '图20 实际Codex所在VS Code项目窗口及开发结果文档；未把Trae登录欢迎页当成已发生的AI对话。') + zhao_report.zhao_fig('code-errors.png', '图21 AI辅助排查后实际修订的上传异常映射，在Trae CN中截取；结合提示词记录、修复提交及单元测试，说明不是未经验证照搬生成结果。')
    }
    zhao_sections['发布网址在线访问截图'] += zhao_report.zhao_fig('console-public-git-crop.png', '图19-1 当前终端禁用凭据助手及交互后，匿名读取Gitee main实际成功。采集时的引用值不冒称涵盖之后的新提交；本系统仍为本机运行。')
    for zhao_node in list(zhao_report.zhao_body):
        if zhao_node.tag == zhao_w + 'p' and zhao_text(zhao_node) in zhao_sections:
            zhao_report.zhao_replace(zhao_node, zhao_sections[zhao_text(zhao_node)])
    zhao_summary = next(zhao_item for zhao_item in zhao_report.zhao_body if zhao_text(zhao_item) == '三、AI 使用说明与项目总结')
    zhao_report.zhao_after(zhao_summary, [
        zhao_report.zhao_p('一、六类JavaScript交互：①轮播：推荐区域6秒自动切换，点击指示点、播放/暂停及键盘控制；离屏/隐藏停播。②Tab：现场推荐/关注/类型点击切换，更新选中态与列表。③搜索过滤：input事件350ms防抖，回车提交kw并请求分页。④滚动监听：scroll超过180px显示返回顶部，点击回到顶部。⑤本地存储：搜索历史用localStorage读写，登录令牌仅sessionStorage且服务器复核。⑥表单校验：submit时用户名、密码、邮箱及确认项检查，错误提示与后端400对应。以上覆盖轮播、选项卡、搜索、滚动、存储、校验六种类型。'),
        *zhao_report.zhao_fig(['carousel-canvas.png', 'search-history.png'], '图22 轮播/Canvas的实际页面静态帧（左）与搜索历史（右）；静态帧不能代替动画时序测试。'),
        *zhao_report.zhao_fig(['validation.png', 'back-top.png'], '图23 非法表单提示与滚动返回顶部的实际触发结果；未因此创建新账号。'),
        zhao_report.zhao_p('二、三处动效：①推荐卡片transition，支持悬停的设备hover时0.2s ease上移2px，移动端不依赖hover才能访问。②zhao-card-in的CSS animation，载入时0.35s ease淡入上移。③首页Canvas 14粒子requestAnimationFrame逐帧，纵向约60秒一周期、线性时间推进；页面隐藏/离屏暂停，恢复后继续绘制，prefers-reduced-motion关闭连续动画。兼容性脚本已验证触发、停帧与恢复，不靠截图宣称动态过程。'),
        zhao_report.zhao_p('三、前端实际接口举例（至少16项）：GET /api/system、/api/home、/api/categories、/api/events、/api/events/{id}、/api/venues、/api/videos、/api/me、/api/me/favorites、/api/orders、/api/reviews、/api/ai/status；POST /api/auth/login、/api/auth/register、/api/auth/logout、/api/ai/chat、/api/orders、/api/reviews。后台操作另计。列表参数kw/category/page/size和详情id均实传，不把静态资源请求计成业务接口。'),
        *zhao_report.zhao_fig('console-unit-crop.png', '图24 本轮隔离源码副本实际运行zhaoAiProtocolTest：12项、0失败、0错误、0跳过；不写入正式MySQL，也未请求云端。'),
        zhao_report.zhao_p('四、验证与改进：已保存同源码49单元、显式1项完整集成（270细分断言）、Chrome/Edge四宽度191前台检查、30轮播检查、43交互动效检查、50真实配图检查及SQL新库还原证据。本轮额外12项AI响应单元和只读页面/缓存/日志复验，不将历史测试说成本轮全部重跑。原71素材哈希保留，新增12有来源封面后共83份；截图/海报来源仅作课程学习引用，公开可访问不等于已获商业版权。'),
        zhao_report.zhao_p('五、AI使用与收获：使用Codex协助拆解需求、设计数据和接口、生成原生页面、定位上传异常和模型响应兼容问题；通过实际接口、浏览器与隔离数据库测试反复修订。本人提供选题、模板、原图、班级信息并审查方案；本报告内容及代码由AI辅助整理，不虚称本人独立逐行编写或已经完成答辩。理解“前端显示—接口字段—数据库关系—鉴权约束”的完整链路，比单纯还原截图更重要。'),
        zhao_report.zhao_p('六、完成边界与后续：本机功能、测试、源码与配套文档已有实证；没有官方出票/支付授权、真实付费VIP和生产运营承诺。功能验收预约/评价不是观众口碑。本人1—3分钟出镜或语音MP4、最终阅读确认、学校提交和现场答辩仍需本人完成；仓库改名按最新指示暂缓，选题审批与视觉分由教师判断。后续应完善合法业务授权、邮件验证、生产TLS/密钥轮换和运维监控。')
    ])
    return zhao_report.zhao_write(zhao_output / '高级网页设计I/24001050205-赵士渤.docx')

def zhao_web():
    zhao_report = zhaoReport('大作业报告模板.docx')
    zhao_cover = zhao_report.zhao_tables[0].findall('w:tr', zhao_ns)
    for zhao_row, zhao_value in zip(zhao_cover, ['大麦网移动端观演服务系统的设计与实现', '计算机24001', '24001050205', '赵士渤', zhao_repo]):
        zhao_report.zhao_cell(zhao_row.findall('w:tc', zhao_ns)[1], zhao_value)
    zhao_intro = '本项目以大麦网移动端为参考，实现集演出资料、场馆检索、现场影像、用户预约、收藏评价与内容管理于一体的观演服务系统。前台采用HTML5、CSS3和原生JavaScript，后端采用Java17、Spring Boot、MyBatis-Plus/MyBatis、MySQL和Redis，提供JWT登录、BCrypt口令存储、图片上传、统一校验异常、日志及Swagger。数据库含10张当前业务表和2张历史留档表；13个前台页与6个后台页共用47项业务接口。AI辅助开发及服务端问答均保留验证记录，完成列表详情、管理CRUD和预约评价联调。公开资料保留来源，测试预约明确身份，不冒充官方出票和真实经营。'
    zhao_blocks = {
        '后台管理功能：': [zhao_report.zhao_p('后台管理功能：演出、分类、场馆、用户、轮播、视频的列表/搜索/分页与增删改查；订单状态确认、完成和取消，评价查看/搜索/分页/删除；上传PNG/JPEG并记录文件；统计接口聚合当前数据库，原生SVG展示分类数量与业务概览。所有管理接口独立验证管理员角色，不能只靠隐藏按钮。')],
        '前台页面功能（AI 辅助生成）：': [zhao_report.zhao_p('前台页面功能（AI辅助生成并联调）：首页、列表、详情、搜索、影院·场馆、VIP服务、现场、我的、登录、注册、本人预约、AI助手和帮助共13页。JSON驱动卡片；详情通过URL id加载；注册登录、本人资料/改密、收藏、预约/取消、完成后评价均对应Java持久化接口。现场视频说明真实来源与使用范围，不将其他场次影像冒充指定演唱会。')],
        '拓展可选功能：': [zhao_report.zhao_p('拓展功能：服务端HTTPS大模型问答；幂等预约键、数据库事务/行锁和唯一评价；Redis分类缓存、会话注销及原子限流；图片解码重编码、尺寸限制与文件/数据库一致性；资料来源、图片用途和未知价格状态。VIP不包含真实收费开通，支付和官方出票不在系统能力内。')],
        '项目环境搭建、SpringBoot 工程配置': [zhao_report.zhao_p('项目环境搭建、SpringBoot工程配置', None), zhao_report.zhao_p('Maven工程位于backend/java，JDK17，Spring Boot 3.5.15；启动脚本scripts/zhao-start-java.ps1先预检JDK/Maven、私有配置和8081占用，再构建运行。MySQL3306独立库zhao_damai_web；Redis6379使用zhao:web:前缀。本机口令、JWT签名密钥和模型密钥不进入Git、前端或源码包。'), *zhao_report.zhao_fig('code-pom.png', '图4-1 Trae CN中的实际pom.xml：Web/Validation/Redis/MyBatis-Plus/MySQL/Flyway/Springdoc/JWT/JUnit依赖，不引用前端UI框架。'), *zhao_report.zhao_fig('home.png', '图4-2 当前Java8081服务实际首页，资源全部本地；未知票价与来源边界如实显示。')],
        'MyBatis-Plus 整合，核心业务 CRUD 开发': [zhao_report.zhao_p('MyBatis-Plus整合，核心业务CRUD开发'), zhao_report.zhao_p('Mapper继承BaseMapper，配置PaginationInnerInterceptor(DbType.MYSQL)。列表由QueryWrapper白名单实体/列进行LIKE与条件过滤，通过Page返回zhaoList、zhaoTotal及分页字段；新增insert、详情selectById、修改updateById、删除deleteById，外键引用冲突返回409。管理API新增/编辑使用@Valid，受事务保护并在修改分类/内容后清理分类缓存。'), *zhao_report.zhao_fig('code-mapper.png', '图4-3 真实EventMapper与BaseMapper；订单扣减使用事务与必要行锁，不用前端数字替代库存检查。'), *zhao_report.zhao_fig('code-crud.png', '图4-4 实际列表/搜索/分页、详情与通用保存代码，insert/updateById可核对。'), *zhao_report.zhao_fig('admin-events.png', '图4-5 当前后台演出管理列表；分类、场馆、用户另有独立页面，同一Java/MySQL业务。')],
        '统一结果封装、后端参数校验、全局异常处理': [zhao_report.zhao_p('统一结果封装、后端参数校验、全局异常处理'), zhao_report.zhao_p('统一zhaoResult(code,message,data)：成功HTTP200/code0；400校验、401未登录、403越权、404不存在、409业务冲突、413过大文件、415内容类型和503依赖不可用均保留正确HTTP状态，data=null。@Pattern、@Size、@Email等Bean Validation在服务端生效，前端校验不能替代后端。意外500只返回通用提示，不泄露栈/SQL/秘密。'), *zhao_report.zhao_fig('code-result.png', '图4-6 原始统一响应类型代码。'), *zhao_report.zhao_fig('code-validation.png', '图4-7 请求DTO正则/长度/邮箱校验及@Valid调用，实际规则以源文件为准。'), *zhao_report.zhao_fig('code-errors.png', '图4-8 全局异常映射：缺文件或坏multipart400，超大413，错误Content-Type415；修复旧错误500。')],
        '日志记录、Swagger 接口文档配置': [zhao_report.zhao_p('日志记录、Swagger接口文档配置'), zhao_report.zhao_p('OncePerRequestFilter在finally记录method、去除非白名单字符的path、status、elapsedMs，因此鉴权及上传解析提前失败也能记录。日志滚动5MB、保留7期、总上限50MB；不记录Authorization、密码、请求体或用户查询原文。Springdoc从实际映射生成/v3/api-docs和/swagger-ui.html，Bearer授权定义可用于验收，截图不得露出有效JWT。'), *zhao_report.zhao_fig('code-log.png', '图4-9 实际过滤器try/finally及安全HTTP日志字段。'), *zhao_report.zhao_fig('console-logs-crop.png', '图4-10 当前真实日志文件只读白名单截取：401、400、404有记录，不展示私有原始日志全文。'), *zhao_report.zhao_fig('swagger.png', '图4-11 当前本地Swagger页面，列出实际Java接口；不是手工绘制接口列表。')],
        '其他功能实现': [
            zhao_report.zhao_p('其他功能实现'),
            zhao_report.zhao_p('JWT：登录验证BCrypt后签发带用户/会话标识的令牌；签名与时效校验后仍查Redis会话、数据库账号是否启用及口令/角色指纹，禁止只解码JWT即放行。退出删除会话，改密和角色变化使旧指纹失效。前台sessionStorage刷新保留会话，API401统一清除并跳转登录。'),
            *zhao_report.zhao_fig('code-jwt.png', '图4-12 JWT签发/验签实际源代码，密钥从服务端配置注入，不硬编码。'),
            zhao_report.zhao_p('Redis：分类列表GET /api/categories缓存60秒，管理变更清缓存；JWT会话使用独立前缀并有过期时间；限流用Lua原子INCR+EXPIRE。只读复验不FLUSHDB，不展示会话内容。'),
            *zhao_report.zhao_fig('code-cache.png', '图4-13 实际分类缓存读取/未命中回源和60秒TTL代码。'),
            *zhao_report.zhao_fig('console-cache-crop.png', '图4-14 当前Redis PONG、缓存键存在、TTL60秒和第二次分类请求后hits增加1；为当前真实命中，不是预写结果。'),
            zhao_report.zhao_p('文件上传：管理员POST /api/admin/files使用multipart/form-data的zhaoFile字段。PNG/JPEG在5MB内，限制解码像素和尺寸并实际解码、重编码为安全图片，UUID命名，写zhao_files关联上传者；失效/回滚清理磁盘，拒绝SVG/伪装可执行文件。公开文件读取只允许安全命名。合法上传证明来自已有隔离实例，正式库文件0条不代表未实现上传。'),
            *zhao_report.zhao_fig('code-upload.png', '图4-15 真实图片内容校验、重编码和文件持久化代码。'),
            *zhao_report.zhao_fig('upload-evidence.png', '图4-15-1 Trae打开第八项已有实际HTTP证据：合法上传返回200、文件名及大小，隔离实例13:49执行；不是本次新上传，也不是Postman成功截图。'),
            zhao_report.zhao_p('预约与评价：POST /api/orders校验实际日期/已核实价格/开放标记，事务锁定内容并扣减名额；zhaoRequestKey防重试重复扣减；取消按状态归还，拒绝完成后取消。本人已完成订单才可提交一次评价，提交后由评价列表读取；当前无独立审核状态，管理员可搜索/查看/删除。实际验收24笔零金额预约和12条流程评价不是官方票务/支付。'),
            *zhao_report.zhao_fig('orders.png', '图4-16 真实入库功能验收账号的本人预约列表，与管理端数据一致。')
        ]
    }
    zhao_instruction = {
        '（填写要求：150-300字': [zhao_report.zhao_p(zhao_intro)],
        '（填写要求：梳理': [],
        '（填写要求：描述接口稳定性': [zhao_report.zhao_p('稳定性要求：所有分页/筛选参数有边界，业务错误状态稳定，未知字段和非法ID不能继续写库；MySQL外键与事务保证数据一致，Redis故障返回503而不伪装空成功。安全要求：服务端鉴权、BCrypt口令、最小公开字段、上传解码验证、私有配置忽略Git、日志脱敏。易用性要求：移动布局、语义化按钮/标签、加载/空/失败提示、键盘可操作和减少动态偏好；本地资源不依赖CDN。生产部署还需TLS、独立密钥轮换和业务授权，当前仅作课程本机系统。')],
        '（填写要求：描述前后端分离': [zhao_report.zhao_p('同源HTTP8081提供静态前台和REST JSON。Controller负责路由/校验/统一响应，Service负责权限、预约事务、缓存与业务规则，Mapper负责MyBatis-Plus/MyBatis访问MySQL；Redis提供缓存/会话/限流，文件在本地受控目录。前端通过fetch异步读取JSON并创建DOM节点，不在HTML写死演出卡片，修改数据库不必改页面结构。'), *zhao_report.zhao_fig('architecture.png', '图3-1 与实际目录/依赖对应的系统架构图。')],
        '至少 5 张核心': [zhao_report.zhao_p('数据库采用InnoDB、utf8mb4，全部自有表/字段zhao前缀。当前实际12张zhao表，其中10张参与业务、2张历史留档不作为运营数据。Flyway V1—V4按顺序建表迁移；正式库与安全提交导出库分别记录，禁止混用行数。下列五张核心业务表列出当前MySQL实际字段、类型及主键/非空约束，其余实体见根数据库文档。')],
        '在此处粘贴数据库': zhao_report.zhao_fig('database-er.png', '图3-2 当前MySQL外键元数据导出的E-R关系示意图；连线来自实际约束，不虚构关联。') + zhao_report.zhao_fig('console-database-crop.png', '图3-3 Trae终端实际只读表数量、记录数与公开资料示例；未打开任何密码散列。') + [zhao_report.zhao_p('关系：分类/场馆→内容；用户/内容→订单；订单/用户/内容→评价；内容→轮播；用户/内容→收藏；用户→文件。视频表保存来源、授权/使用说明与实际本地文件名，不强制关联某个演出。当前业务数量：用户13、分类13、场馆39、内容59、轮播3、订单24、评价12、收藏36、文件0、视频4；历史样例订单12/评价6只留档。导出SQL为隔离验收库（56内容、40场馆、3禁用账号等），不是上述正式库数据。')],
        '（填写要求：填写系统主要接口': [zhao_report.zhao_p('统一前缀/api，JSON响应{code,message,data}。当前OpenAPI含47个业务HTTP操作、43个路径，排除4条静态映射；管理泛型路径按实体复用，不将八个实体重复灌水计接口数。以下为实际契约清单及代表性请求/响应，完整47项参数与保存响应见24001050205-zhaoshibo-interface.md和本地Postman集合。')],
        '（填写要求：阐述后端': [],
        '（填写要求，如实填写': [],
        'AI 在需求分析': [zhao_report.zhao_p('需求与设计：使用Codex协助对照两份指导书、拆解13页/后台模块和实体关系，再以Java模型、Flyway SQL和实际OpenAPI逐项核对，不沿用早期Node契约。根提示词记录已46条，包含日期/时间精度、工具和未知底层型号说明、完整脱敏提示、产出与验证修改；本次代码图使用Trae CN，不冒称早期全部通过Trae开发。')],
        'AI 辅助后端代码': [zhao_report.zhao_p('后端辅助：生成控制器/DTO/Mapper等初稿后，针对上传异常误报500、认证/解析失败漏记日志、库存幂等和评价重复约束补测与修订。用真实MySQL/Redis临时实例与JUnit验证，而非把静态代码检查当运行成功。本人提供需求、资料与审批；不能声称本人独立逐行编写，答辩前应自行阅读并运行这些核心代码。')],
        'AI 生成前台页面过程': [zhao_report.zhao_p('前台辅助：根据五张参考原图生成原生页面，保留本地SVG与assests素材，再核对zhao字段、URL id、表单必填、401、未知价格和视频来源。首页左上Ai进入assistant.html，Java服务端HTTPS代理智谱配置模型glm-4-flash-250414，不把密钥下发浏览器；第九项两轮真实HTTP200已有截图，当前报告不新消耗云端额度。')],
        'AI 辅助排查 Bug': [zhao_report.zhao_p('排错与验证：记录修复前502/错误状态/溢出截图，对照堆栈的安全摘要、请求状态及源码定位；针对JSON/纯文本模型回答、上传解析和低宽度溢出增补回归，不覆盖失败历史。AI可能给出不符合实际的字段、占位图片或过度承诺，因此对新增12封面改用来源图片，写明系列宣传图/照片用途，不以AI插画冒充真实演出海报。'), *zhao_report.zhao_fig('code-prompt.png', '图5-1 Trae中真实提示词文件，结合Git提交和测试记录可追溯AI辅助修改。'), *zhao_report.zhao_fig(zhao_root / 'docs/unification-evidence/step-09/zhao-ai-live-1.jpg', '图5-2 第九项已保存Java真实模型回答HTTP200（同日，非本次新调用），回答明确不提供官方出票。')],
        '（填写要求：描述前端页面如何': [zhao_report.zhao_p('联调链路：以detail.html?id=zhao-public-fayzz-live为例，URLSearchParams读取id，GET /api/events/{id}得到完整内容，原生DOM呈现标题/价格核实状态/来源，再请求reviews与同类events。fetch共用包装处理加载、失败和401；Bearer JWT仅附在同源API，跳转失败按错误处理。管理端表单字段与Java DTO一致，列表新增/编辑后刷新真实接口。'), zhao_report.zhao_p('跨域：本项目静态页与API均127.0.0.1:8081，同源不需要开放CORS；代码不使用宽松*来掩盖跨域问题，也不推荐file://直接打开。接口200的code0与JSON字段在Network核对，未登录401并跳登录，普通用户403。统计图读取真实聚合API，不写死卡片数字。'), *zhao_report.zhao_fig('network-headers.png', '图6-1 实际Chrome Network：带详情id的接口URL、GET、HTTP200、JSON与no-store响应头；公开请求无JWT泄漏。'), *zhao_report.zhao_fig('detail.png', '图6-2 同一id渲染出的详情页，海报与公开资料对应，未知价格没有误显示为免费。'), *zhao_report.zhao_fig('admin-index.png', '图6-3 同一MySQL数据驱动管理统计；正式库59内容/39场馆/13用户/24预约/12流程评价。')],
        '（填写要求：使用 Postman/Swagger': [zhao_report.zhao_p('测试策略：先JUnit边界再真实HTTP，再浏览器与新库还原；所有增删改查/上传/订单测试仅在隔离MySQL/Redis和本轮临时上传目录执行，正式库校验和/原素材/本机密钥保持不变。原验证包含49单元及显式1个集成测试、270细分断言（不是270个JUnit方法），Postman53次Send覆盖47操作，191项双浏览器四宽度前台检查、30轮播及43交互动效检查。'), *zhao_report.zhao_fig('code-unit.png', '图7-1 实际JUnit zhaoAiProtocolTest源码，覆盖结构化/纯文本回答及异常边界。'), *zhao_report.zhao_fig('console-unit-crop.png', '图7-2 本轮在隔离源码副本重新执行单个测试文件：Tests run12，Failures0，Errors0，Skipped0，BUILD SUCCESS；不等于本轮重跑全部49单元。'), *zhao_report.zhao_fig(zhao_root / 'docs/unification-evidence/completion/api/zhao-postman-01.jpg', '图7-3 已保存真实Postman登录Send结果HTTP200，临时隔离实例，凭据遮罩。'), zhao_report.zhao_p('代表用例与结果：①合法登录200，刷新/api/me成功，注销后旧JWT401；②匿名管理401/普通身份403；③分页size=0和非法DTO400；④关联删除409；⑤合法图片上传200并落盘入库，缺文件/坏multipart400，过大413，类型415；⑥订单重复请求不重复扣减、超额拒绝、取消归还、完成后唯一评价；⑦分类缓存命中/变更清除与Redis依赖故障503；⑧Chrome和Edge在320/390/560/1280宽度检查内容与横向溢出；⑨安全SQL恢复后同JAR启动、八实体与12来源封面哈希读取通过。'), zhao_report.zhao_p('本轮只读复验实际结果：/api/admin/events未登录401，/api/events?size=0返回400，缺失id返回404；日志有对应状态，Redis键存在且TTL60秒，第二次分类请求命中数+1。截图与证据目录分别标明历史/当前，不以隔离AI未配置503或Postman缺文件400当成功。')],
        '（填写要求：列举真实': [zhao_report.zhao_p('问题1 上传异常状态码。现象：缺文件/坏multipart等被通用处理误报500。原因：Spring专用异常未被细分捕获，部分异常发生在参数解析阶段。排查：实际缺字段、无boundary、超限与错误Content-Type请求，比对HTTP和统一JSON。方案：全局分别映射400/413/415，补JSON结构和状态一致性回归，合法二进制上传另验落盘/数据库，不仅验证错误分支。'), zhao_report.zhao_p('问题2 安全日志漏记。现象：鉴权401或上传解析失败时缺少HTTP日志。原因：仅控制器或拦截器尾部记录，未覆盖提前退出。方案：安全过滤器的finally记录方法/安全路径/最终状态/耗时，限制字段并保留滚动日志；追加实际401、400、413等状态的存在性验证，禁止输出密码/JWT。'), zhao_report.zhao_p('问题3 大模型响应兼容。现象：真实请求曾返回502，现有上游响应结构与严格预期不完全一致。排查：保留失败证据，不因未保存的首轮上游原文而杜撰唯一原因；用后续实际回答与协议用例核对。方案：兼容约定JSON、answer别名及纯文本；有界解析/超时、无效推荐ID过滤、禁止构造推荐卡。修改后Java两次真实200已记录，后续仍可能受配额/网络影响。'), zhao_report.zhao_p('问题4 封面与真实资料不一致。现象：新增资料曾使用通用插画，不能证明为真实对应海报。方案：查公开官方/剧院/厂牌页面，保留逐条来源、图片用途和哈希，替换12封面，核对详情；仅有场馆/艺人照片或系列历史海报时明确说明，未知价格/库存不开售。保留原71素材，数据库备份后按稳定ID更新，不清库覆盖。'), zhao_report.zhao_p('问题5 两课程版本分裂和页面字段漂移。方案：统一8081入口、原生前台与Java接口，不再维护独立Node运行版；导出/还原/源码包均以当前契约校验。正式私有库与安全提交测试库数量分开，不能用导出库56条内容替代正式59条截图。')],
        '（填写要求：不少于 150 字': [zhao_report.zhao_p('本次项目将移动端页面还原与Java Web系统合并在一套工程中。通过Controller、Service、Mapper分层，我认识到页面不只是静态效果，列表筛选、URL详情、登录身份、预约状态和评价权限都必须与数据库约束一致。MyBatis-Plus简化通用CRUD，但库存并发、幂等请求和状态流转仍需事务与明确业务规则。Redis既可缓存分类，也参与会话注销和限流；JWT签名成功不代表账号永远有效。上传解析异常、日志提前退出和模型回答结构等问题说明，代码能够编译并不等于功能已经正确，必须结合单元、接口、真实浏览器和独立还原测试。AI显著提高初稿和排错效率，但来源图片、字段匹配及安全边界不能盲信生成结果。本报告如实披露AI辅助与测试数据身份，最终由本人阅读、理解并答辩。当前尚无官方出票支付、真实付费会员与公网生产运营能力，后续应完善合法业务授权、邮箱验证、TLS、密钥轮换和监控。本人演示视频与学校最终提交仍需另外完成；仓库改名按最新授权暂缓，不虚报教师验收或分数。')]
    }
    zhao_instruction['（填写要求：描述前端页面如何'] += zhao_report.zhao_fig('admin-chart.png', '图6-4 当前真实SVG分类统计图，包含13分类及零值/功能验收口径，数值来自统计API。')
    zhao_instruction['（填写要求：使用 Postman/Swagger'] += zhao_report.zhao_fig(zhao_root / 'docs/unification-evidence/step-08/zhao-postman-validation.png', '图7-4 第八项已有实际Postman非法page=0返回400，错误code和HTTP一致；非本次再次发送。')
    for zhao_node in list(zhao_report.zhao_body):
        if zhao_node.tag != zhao_w + 'p':
            continue
        zhao_value = zhao_text(zhao_node)
        if zhao_value in zhao_blocks:
            if zhao_value not in ['后台管理功能：', '前台页面功能（AI 辅助生成）：', '拓展可选功能：']:
                zhao_blocks[zhao_value][0] = copy.deepcopy(zhao_node)
            zhao_report.zhao_replace(zhao_node, zhao_blocks[zhao_value])
            continue
        zhao_match = next((zhao_key for zhao_key in zhao_instruction if zhao_value.startswith(zhao_key)), None)
        if zhao_match:
            zhao_report.zhao_replace(zhao_node, zhao_instruction[zhao_match])
        elif zhao_value in ['例：', '（附关键代码截图、运行截图）', '（可增加更多问题）', '全部撰写完成后，请将以上填写要求删除。'] or zhao_value.startswith('问题 2：') or zhao_value.startswith('解决方案：'):
            zhao_report.zhao_replace(zhao_node, [])
        elif zhao_value.startswith('表1 车主表') or zhao_value.startswith('（样例）表2'):
            zhao_report.zhao_replace(zhao_node, [])
    zhao_labels = {'zhao_id': '主键', 'zhao_username': '登录名', 'zhao_email': '联系邮箱', 'zhao_display_name': '显示名', 'zhao_password_hash': '口令散列', 'zhao_role': '角色', 'zhao_active': '启用', 'zhao_created_at': '创建时间', 'zhao_title': '标题/快照', 'zhao_image': '本地封面', 'zhao_event_id': '内容外键', 'zhao_user_id': '用户外键', 'zhao_order_id': '订单外键', 'zhao_sort': '排序', 'zhao_category': '分类外键', 'zhao_venue_id': '场馆外键', 'zhao_kind': '内容类型', 'zhao_tag': '标签', 'zhao_price': '金额/资料价', 'zhao_city': '城市', 'zhao_venue': '场所名', 'zhao_date': '实际日期', 'zhao_description': '完整介绍', 'zhao_badge': '徽标文案', 'zhao_stock': '系统预约名额', 'zhao_sale_enabled': '允许系统预约', 'zhao_source_url': '公开来源', 'zhao_source_note': '来源/用途说明', 'zhao_source_schedule': '来源档期原文', 'zhao_price_known': '价格已核实', 'zhao_quantity': '预约数量', 'zhao_amount': '订单金额', 'zhao_status': '状态', 'zhao_request_key': '幂等请求键', 'zhao_updated_at': '更新时间', 'zhao_rating': '评分', 'zhao_content': '评价内容', 'zhao_visible': '审核可见', 'zhao_total': '合计金额', 'zhao_unit_price': '单价快照'}
    zhao_db_nodes = []
    for zhao_index, (zhao_table, zhao_name) in enumerate([('zhao_users', '用户'), ('zhao_banners', '轮播'), ('zhao_events', '演出/电影资料'), ('zhao_orders', '预约订单'), ('zhao_reviews', '评价')], 1):
        zhao_db_nodes.append(zhao_report.zhao_p('表3-' + str(zhao_index) + ' ' + zhao_name + '表 ' + zhao_table))
        zhao_rows = [['字段名', '名称', '数据类型', '约束']]
        for zhao_field in zhao_facts['zhaoSchema']:
            if zhao_field['zhaoTable'] != zhao_table:
                continue
            zhao_constraints = ('PK；' if zhao_field['zhaoKey'] == 'PRI' else 'UNIQUE；' if zhao_field['zhaoKey'] == 'UNI' else 'INDEX；' if zhao_field['zhaoKey'] else '') + ('NOT NULL' if zhao_field['zhaoNull'] == 'NO' else '可空')
            zhao_rows.append([zhao_field['zhaoColumn'], zhao_labels.get(zhao_field['zhaoColumn'], '业务字段'), zhao_field['zhaoType'], zhao_constraints])
        zhao_db_nodes.append(zhao_report.zhao_table(zhao_report.zhao_tables[1], zhao_rows))
    zhao_report.zhao_replace(zhao_report.zhao_tables[1], zhao_db_nodes)
    zhao_api_nodes = []
    zhao_operations = []
    for zhao_path, zhao_methods in zhao_facts['zhaoApiSpec']['paths'].items():
        if not zhao_path.startswith('/api/'):
            continue
        for zhao_method, zhao_operation in zhao_methods.items():
            if zhao_method in ['get', 'post', 'put', 'delete']:
                zhao_operations.append((zhao_method.upper(), zhao_path, zhao_operation))
    assert len(zhao_operations) == 47
    zhao_rows = [['方法', '路径', '功能', '鉴权']]
    for zhao_method, zhao_path, zhao_operation in sorted(zhao_operations, key=lambda zhao_value: (zhao_value[1], zhao_value[0])):
        zhao_auth = '管理员' if '/admin/' in zhao_path else '本人登录' if '/me' in zhao_path or '/orders' in zhao_path or zhao_path.endswith('/logout') or zhao_method == 'POST' and zhao_path == '/api/reviews' else '公开/限流'
        zhao_rows.append([zhao_method, zhao_path, zhao_operation.get('summary', ''), zhao_auth])
    zhao_api_nodes += [zhao_report.zhao_p('表3-6 全部47项业务HTTP操作（不把静态资源映射计入）'), zhao_report.zhao_table(zhao_report.zhao_tables[1], zhao_rows)]
    zhao_api_template = zhao_report.zhao_tables[2]
    for zhao_index, zhao_operation_name in enumerate(['GET /api/events', 'GET /api/events/{zhaoId}', 'GET /api/events/search', 'POST /api/orders', 'POST /api/admin/events', 'POST /api/admin/files'], 7):
        zhao_example = next(zhao_item for zhao_item in zhao_facts['zhaoSavedApiExamples'] if zhao_item['zhaoOperation'] == zhao_operation_name)
        zhao_api_nodes.append(zhao_report.zhao_p('表3-' + str(zhao_index) + ' ' + zhao_operation_name + ' 实际请求/响应示例（隔离验收库）'))
        zhao_table = copy.deepcopy(zhao_api_template)
        zhao_rows = zhao_table.findall('w:tr', zhao_ns)
        zhao_description = next(zhao_value.get('summary', '') for zhao_method, zhao_path, zhao_value in zhao_operations if zhao_method + ' ' + zhao_path == zhao_operation_name)
        zhao_reply = copy.deepcopy(zhao_example['zhaoResponse'])
        if isinstance(zhao_reply.get('data'), dict):
            zhao_data = zhao_reply['data']
            if 'zhaoList' in zhao_data:
                zhao_reply['data'] = {zhao_key: zhao_data[zhao_key] for zhao_key in ['zhaoTotal', 'zhaoPage', 'zhaoSize'] if zhao_key in zhao_data}
                zhao_reply['data']['zhaoList'] = [{zhao_key: zhao_item[zhao_key] for zhao_key in ['zhaoId', 'zhaoTitle', 'zhaoPrice', 'zhaoPriceKnown'] if zhao_key in zhao_item} for zhao_item in zhao_data['zhaoList'][:1]]
            else:
                zhao_reply['data'] = {zhao_key: zhao_data[zhao_key] for zhao_key in ['zhaoId', 'zhaoTitle', 'zhaoPriceKnown', 'zhaoSaleEnabled', 'zhaoQuantity', 'zhaoAmount', 'zhaoStatus', 'zhaoFilename', 'zhaoSize'] if zhao_key in zhao_data}
        zhao_parameters = [['page', '否', 'integer', '查询页码，正整数'], ['size', '否', 'integer', '每页条数，有上限校验'], ['kw', '否', 'string', '关键词匹配标题等字段'], ['category', '否', 'string', '分类ID过滤']]
        if '{zhaoId}' in zhao_operation_name:
            zhao_parameters = [['zhaoId', '是', 'string', '路径参数，按ID查询完整内容']]
        elif zhao_example['zhaoMethod'] == 'POST' and zhao_operation_name != 'POST /api/admin/files':
            zhao_parameters = [[zhao_key, '按DTO', 'boolean' if isinstance(zhao_value, bool) else 'number' if isinstance(zhao_value, (int, float)) else 'string', str(zhao_value)] for zhao_key, zhao_value in list(zhao_example['zhaoRequest'].items())[:4]]
        elif zhao_operation_name == 'POST /api/admin/files':
            zhao_parameters = [['zhaoFile', '是', 'binary', 'PNG/JPEG ≤5MB'], ['Content-Type', '是', 'header', 'multipart/form-data，须含boundary'], ['Authorization', '是', 'header', '管理员Bearer，禁止展示有效值']]
        zhao_parameters += [['—', '—', '—', '无其他示例参数；完整约束见接口文档']] * (4 - len(zhao_parameters))
        zhao_values = [
            ['功能说明', zhao_description], ['URL地址', 'http://127.0.0.1:8081' + zhao_example['zhaoRoute']], ['请求方式', zhao_example['zhaoMethod']],
            ['参数说明', '是否必须', '类型', '描述'],
            *zhao_parameters,
            ['返回参数', 'JSON：code、message、data；失败data=null'],
            ['返回示例', '实际HTTP ' + str(zhao_example['zhaoStatus']) + '；data字段节选，完整保存响应见根接口文档。\n' + json.dumps(zhao_reply, ensure_ascii=False, indent=2)]
        ]
        for zhao_row, zhao_value in zip(zhao_rows, zhao_values):
            for zhao_cell, zhao_cell_value in zip(zhao_row.findall('w:tc', zhao_ns), zhao_value):
                zhao_report.zhao_cell(zhao_cell, zhao_cell_value)
        zhao_api_nodes.append(zhao_table)
        if zhao_example['zhaoMethod'] == 'POST' and zhao_operation_name != 'POST /api/admin/files':
            zhao_api_nodes += [zhao_report.zhao_p('上表对应的实际完整请求JSON（隔离验收库，非正式演出/交易）：'), zhao_report.zhao_p(json.dumps(zhao_example['zhaoRequest'], ensure_ascii=False, indent=2))]
    zhao_report.zhao_replace(zhao_api_template, zhao_api_nodes)
    return zhao_report.zhao_write(zhao_output / 'Web架构技术/24001050205赵士渤-项目报告.docx')

def zhao_main():
    zhao_prepare_images()
    zhao_reports = [zhao_advanced(), zhao_web()]
    zhao_manifest = {'zhaoMeta': {'zhaoAuthor': '赵士渤', 'zhaoStudentId': '24001050205', 'zhaoClass': '计算机24001', 'zhaoDate': '2026-12-16'}, 'zhaoReports': zhao_reports, 'zhaoCloudCallsThisTask': 0, 'zhaoOwnVideo': 'not supplied; not generated from stock footage'}
    (zhao_work / 'zhao-report-build.json').write_text(json.dumps(zhao_manifest, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps([{'zhaoOutput': zhao_item['zhaoOutput'], 'zhaoImages': len(zhao_item['zhaoImages']), 'zhaoTables': zhao_item['zhaoTables'], 'zhaoTextLength': zhao_item['zhaoTextLength']} for zhao_item in zhao_reports], ensure_ascii=False))

if __name__ == '__main__':
    zhao_main()
