# 姓名：赵士渤；学号：24001050205；时间：2026-12-16
import hashlib
import json
import shutil
from datetime import datetime
from pathlib import Path

zhao_root = Path(__file__).resolve().parent.parent
zhao_work = zhao_root / 'backend/java/storage/report-work'
zhao_source = Path('C:/Users/25013/Desktop/大麦网/报告成品')
zhao_target = Path('C:/Users/25013/Desktop/24001050205-赵士渤')
zhao_audit = json.loads((zhao_work / 'zhao-report-audit.json').read_text(encoding='utf-8'))
zhao_manifest_path = zhao_target / 'delivery-manifest.json'
zhao_manifest = json.loads(zhao_manifest_path.read_text(encoding='utf-8-sig'))
zhao_files = []
for zhao_index, zhao_report in enumerate(zhao_audit['zhaoReports']):
    zhao_folder = '高级网页设计I' if zhao_index == 0 else 'Web架构技术'
    for zhao_type in ['Docx', 'Pdf']:
        zhao_name = zhao_report['zhao' + zhao_type]
        zhao_from = zhao_source / zhao_folder / zhao_name
        zhao_relative = Path(zhao_name) if zhao_index == 0 else Path(zhao_folder) / zhao_name
        zhao_to = zhao_target / zhao_relative
        zhao_hash = hashlib.sha256(zhao_from.read_bytes()).hexdigest()
        assert zhao_hash == zhao_report['zhao' + zhao_type + 'Sha256'], '报告已编辑，须重新验证后交付'
        assert zhao_to.resolve().is_relative_to(zhao_target.resolve()), '禁止复制到交付目录之外'
        zhao_to.parent.mkdir(parents=True, exist_ok=True)
        if zhao_to.exists() and hashlib.sha256(zhao_to.read_bytes()).hexdigest() != zhao_hash:
            zhao_backup = zhao_root / 'backend/java/storage/deliveries' / ('report-replaced-' + datetime.now().strftime('%Y%m%d-%H%M%S-%f') + '-' + zhao_name)
            shutil.copy2(zhao_to, zhao_backup)
        shutil.copy2(zhao_from, zhao_to)
        assert hashlib.sha256(zhao_to.read_bytes()).hexdigest() == zhao_hash
        zhao_files.append({'zhaoName': zhao_relative.as_posix(), 'zhaoBytes': zhao_to.stat().st_size, 'zhaoSha256': zhao_hash, 'zhaoPages': zhao_report['zhaoPages']})
zhao_manifest['zhaoReportFiles'] = zhao_files
zhao_manifest['zhaoReportsIncluded'] = True
zhao_manifest['zhaoPersonalVideoIncluded'] = False
zhao_manifest['zhaoReportsAndPersonalVideoIncluded'] = False
zhao_manifest['zhaoReportScope'] = 'Two original-template reports in DOCX/PDF delivered outside source ZIP; personal video still pending.'
zhao_manifest_path.write_text(json.dumps(zhao_manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps({'zhaoDeliveredReports': len(zhao_files), 'zhaoTarget': str(zhao_target), 'zhaoPersonalVideoIncluded': False}, ensure_ascii=False))
