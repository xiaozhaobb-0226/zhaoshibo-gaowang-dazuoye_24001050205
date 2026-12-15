// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoChild = require('node:child_process');
const zhaoAssert = require('node:assert/strict');
const zhaoRoot = zhaoPath.resolve(__dirname, '..'), zhaoOutput = zhaoPath.join(zhaoRoot, 'backend/java/storage/deliveries');
const zhaoStamp = new Date().toISOString().replace(/[:.]/gu, '-'), zhaoStage = zhaoPath.join(zhaoOutput, 'zhao-report-work-' + zhaoStamp);
const zhaoBase = zhaoPath.join(zhaoOutput, '24001050205-zhaoshibo-report-draft-' + zhaoStamp);
const zhaoEscape = (zhaoText) => zhaoText.replace(/[&<>"']/gu, (zhaoCharacter) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[zhaoCharacter]);
const zhaoWrite = (zhaoName, zhaoText) => { const zhaoFile = zhaoPath.join(zhaoStage, zhaoName); zhaoFs.mkdirSync(zhaoPath.dirname(zhaoFile), { recursive: true }); zhaoFs.writeFileSync(zhaoFile, zhaoText, 'utf8'); };
const zhaoParagraph = (zhaoText, zhaoStyle = 'Normal') => '<w:p><w:pPr><w:pStyle w:val="' + zhaoStyle + '"/></w:pPr><w:r><w:t xml:space="preserve">' + zhaoEscape(zhaoText) + '</w:t></w:r></w:p>';

async function zhaoBuild() {
  zhaoFs.mkdirSync(zhaoOutput, { recursive: true });
  const zhaoBody = [], zhaoHtml = [], zhaoRelationships = [];
  let zhaoImageCount = 0;
  for (const zhaoLine of zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'docs/project-report.md'), 'utf8').split(/\r?\n/gu)) {
    if (!zhaoLine.trim() || zhaoLine.startsWith('<!--')) continue;
    const zhaoHeading = zhaoLine.match(/^(#{1,3})\s+(.+)$/u), zhaoImage = zhaoLine.match(/^!\[([^\]]+)\]\(([^)]+)\)$/u);
    if (zhaoHeading) { const zhaoLevel = zhaoHeading[1].length; zhaoBody.push(zhaoParagraph(zhaoHeading[2], 'Heading' + zhaoLevel)); zhaoHtml.push('<h' + zhaoLevel + '>' + zhaoEscape(zhaoHeading[2]) + '</h' + zhaoLevel + '>'); }
    else if (zhaoImage) {
      const zhaoFullImagePath = zhaoPath.resolve(zhaoRoot, 'docs', zhaoImage[2]); zhaoAssert.ok(zhaoFullImagePath.startsWith(zhaoRoot + zhaoPath.sep));
      const zhaoViewportPath = zhaoFullImagePath.replace(/\.png$/u, '-viewport.png');
      const zhaoImagePath = zhaoFs.existsSync(zhaoViewportPath) ? zhaoViewportPath : zhaoFullImagePath;
      const zhaoBuffer = zhaoFs.readFileSync(zhaoImagePath); zhaoAssert.equal(zhaoBuffer.subarray(1, 4).toString('ascii'), 'PNG');
      zhaoImageCount += 1; const zhaoId = String(zhaoImageCount), zhaoRatio = zhaoBuffer.readUInt32BE(20) / zhaoBuffer.readUInt32BE(16);
      const zhaoWidth = Math.min(245, 490 / zhaoRatio) * 12700, zhaoHeight = zhaoWidth * zhaoRatio;
      zhaoFs.mkdirSync(zhaoPath.join(zhaoStage, 'word/media'), { recursive: true }); zhaoFs.writeFileSync(zhaoPath.join(zhaoStage, 'word/media/zhao-image-' + zhaoId + '.png'), zhaoBuffer);
      zhaoRelationships.push('<Relationship Id="zhaoImage' + zhaoId + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/zhao-image-' + zhaoId + '.png"/>');
      const zhaoExtent = 'cx="' + Math.round(zhaoWidth) + '" cy="' + Math.round(zhaoHeight) + '"';
      zhaoBody.push('<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline><wp:extent ' + zhaoExtent + '/><wp:docPr id="' + zhaoId + '" name="zhaoScreenshot' + zhaoId + '"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="' + zhaoId + '" name="zhaoScreenshot' + zhaoId + '"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="zhaoImage' + zhaoId + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext ' + zhaoExtent + '/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>', zhaoParagraph(zhaoImage[1], 'Caption'));
      zhaoHtml.push('<figure><img alt="' + zhaoEscape(zhaoImage[1]) + '" src="data:image/png;base64,' + zhaoBuffer.toString('base64') + '"><figcaption>' + zhaoEscape(zhaoImage[1]) + '</figcaption></figure>');
    } else { const zhaoText = zhaoLine.replace(/`/gu, ''); zhaoBody.push(zhaoParagraph(zhaoText)); zhaoHtml.push('<p>' + zhaoEscape(zhaoText) + '</p>'); }
  }
  zhaoAssert.equal(zhaoImageCount, 13, '报告须包含13个前台页的真实截图');
  zhaoWrite('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>');
  zhaoWrite('_rels/.rels', '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="zhaoDocument" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  zhaoWrite('word/_rels/document.xml.rels', '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="zhaoStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' + zhaoRelationships.join('') + '</Relationships>');
  zhaoWrite('word/styles.xml', '<?xml version="1.0" encoding="UTF-8"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:eastAsia="Microsoft YaHei"/><w:sz w:val="22"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="140" w:line="340" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>' + [1, 2, 3].map((zhaoLevel) => '<w:style w:type="paragraph" w:styleId="Heading' + zhaoLevel + '"><w:name w:val="heading ' + zhaoLevel + '"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="220" w:after="180"/><w:outlineLvl w:val="' + (zhaoLevel - 1) + '"/></w:pPr><w:rPr><w:b/><w:color w:val="864F37"/><w:sz w:val="' + (40 - zhaoLevel * 4) + '"/></w:rPr></w:style>').join('') + '<w:style w:type="paragraph" w:styleId="Caption"><w:name w:val="Caption"/><w:basedOn w:val="Normal"/><w:pPr><w:jc w:val="center"/></w:pPr><w:rPr><w:color w:val="777777"/><w:sz w:val="18"/></w:rPr></w:style></w:styles>');
  zhaoWrite('word/document.xml', '<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>' + zhaoBody.join('') + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1080" w:right="1080" w:bottom="1080" w:left="1080" w:header="360" w:footer="360"/></w:sectPr></w:body></w:document>');
  const zhaoZipCommand = 'Add-Type -AssemblyName System.IO.Compression; Add-Type -AssemblyName System.IO.Compression.FileSystem; $zhaoZip=[IO.Compression.ZipFile]::Open($env:ZHAO_REPORT_DOCX,[IO.Compression.ZipArchiveMode]::Create); try { Get-ChildItem -LiteralPath $env:ZHAO_REPORT_STAGE -Recurse -File | ForEach-Object { $zhaoName=$_.FullName.Substring($env:ZHAO_REPORT_STAGE.Length+1).Replace([char]92,[char]47); [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zhaoZip,$_.FullName,$zhaoName) | Out-Null } } finally { $zhaoZip.Dispose() }';
  const zhaoZip = zhaoChild.spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', zhaoZipCommand], { env: { ...process.env, ZHAO_REPORT_STAGE: zhaoStage, ZHAO_REPORT_DOCX: zhaoBase + '.docx' }, windowsHide: true, timeout: 30000, encoding: 'utf8' });
  zhaoAssert.equal(zhaoZip.status, 0, 'DOCX打包失败');
  const { chromium: zhaoChromium } = require(process.env.ZHAO_PLAYWRIGHT_MODULE || 'playwright');
  const zhaoBrowser = await zhaoChromium.launch({ executablePath: process.env.LOCALAPPDATA + '/Google/Chrome/Application/chrome.exe', headless: true });
  let zhaoPages;
  try {
    const zhaoPage = await zhaoBrowser.newPage();
    await zhaoPage.setContent('<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>赵士渤大麦项目报告稿</title><style>@page{size:A4;margin:18mm}body{font:11pt/1.8 "Microsoft YaHei",sans-serif;color:#29232b}h1{font-size:23pt;color:#864f37}h2{font-size:16pt;color:#864f37;break-after:avoid}h3{font-size:13pt;break-after:avoid}p{overflow-wrap:anywhere;text-align:justify}figure{break-inside:avoid;text-align:center;margin:20px 0}img{max-width:65%;max-height:170mm;object-fit:contain}figcaption{font-size:9pt;color:#777}</style><body>' + zhaoHtml.join('') + '</body></html>');
    await zhaoPage.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((zhaoImage) => zhaoImage.decode())); });
    const zhaoPdf = await zhaoPage.pdf({ path: zhaoBase + '.pdf', format: 'A4', printBackground: true }); zhaoPages = (zhaoPdf.toString('latin1').match(/\/Type\s*\/Page\b/gu) || []).length;
  } finally { await zhaoBrowser.close(); }
  zhaoFs.writeFileSync(zhaoBase + '.json', JSON.stringify({ zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: '2026-12-15' }, zhaoDraft: true, zhaoImages: zhaoImageCount, zhaoPdfPages: zhaoPages, zhaoDocx: zhaoPath.basename(zhaoBase) + '.docx', zhaoPdf: zhaoPath.basename(zhaoBase) + '.pdf', zhaoPersonalReviewRequired: true }, null, 2) + '\n');
  console.log('Draft DOCX/PDF: ' + zhaoBase + '; screenshots: ' + zhaoImageCount + '; PDF pages: ' + zhaoPages + '. Personal template review and video remain required.');
}
zhaoBuild().catch((zhaoError) => { console.error(zhaoError.message); process.exitCode = 1; });
