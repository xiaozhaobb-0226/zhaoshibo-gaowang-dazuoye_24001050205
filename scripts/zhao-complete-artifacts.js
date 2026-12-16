// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoAssert = require('node:assert/strict');
const { zhaoRoot, zhaoShanghaiDate } = require('./zhao-data-utils');
async function zhaoRun() {
  const zhaoEvidence = JSON.parse(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'docs/unification-evidence/completion/api/zhao-api-examples.json'), 'utf8'));
  const zhaoApi = await (await fetch('http://127.0.0.1:8081/v3/api-docs')).json();
  const zhaoItems = [], zhaoSections = [];
  const zhaoSchema = zhaoValue => zhaoValue?.$ref ? zhaoApi.components.schemas[zhaoValue.$ref.split('/').at(-1)] : zhaoValue;
  const zhaoFields = zhaoValue => {
    const zhaoResolved = zhaoSchema(zhaoValue);
    return Object.entries(zhaoResolved?.properties || {}).map(([zhaoName, zhaoProperty]) => ({ zhaoName, zhaoRequired: zhaoResolved.required?.includes(zhaoName) || false, zhaoType: zhaoProperty.type || zhaoProperty.$ref?.split('/').at(-1) || 'object', zhaoRule: JSON.stringify(Object.fromEntries(Object.entries(zhaoProperty).filter(([zhaoKey]) => !['type', 'description'].includes(zhaoKey)))) }));
  };
  for (const [zhaoRoute, zhaoMethods] of Object.entries(zhaoApi.paths).filter(([zhaoName]) => zhaoName.startsWith('/api/')).sort()) {
    for (const [zhaoMethod, zhaoDefinition] of Object.entries(zhaoMethods).filter(([zhaoName]) => /^(get|post|put|delete)$/u.test(zhaoName))) {
      const zhaoOperation = zhaoMethod.toUpperCase() + ' ' + zhaoRoute;
      const zhaoExample = zhaoEvidence.zhaoExamples.find(zhaoValue => zhaoValue.zhaoOperation === zhaoOperation);
      zhaoAssert.ok(zhaoExample, '缺少真实软件请求：' + zhaoOperation);
      const zhaoBody = zhaoExample.zhaoRequest ? structuredClone(zhaoExample.zhaoRequest) : null;
      if (zhaoBody) for (const zhaoKey of Object.keys(zhaoBody)) if (/password/iu.test(zhaoKey)) zhaoBody[zhaoKey] = '{{' + zhaoKey + '}}';
      const zhaoRequest = { method: zhaoMethod.toUpperCase(), header: [], auth: zhaoExample.zhaoRole === 'public' ? { type: 'noauth' } : { type: 'bearer', bearer: [{ key: 'token', value: '{{zhaoToken}}', type: 'string' }] }, url: '{{zhaoBaseUrl}}' + zhaoExample.zhaoRoute, description: zhaoDefinition.summary + '。该示例实际来自隔离验收，不在正式8081批量执行；先创建所依赖实体并替换返回ID，账号口令仅在本机填写。' };
      if (zhaoRoute === '/api/admin/files') zhaoRequest.body = { mode: 'formdata', formdata: [{ key: 'zhaoFile', type: 'file', src: '{{zhaoUploadFile}}' }] };
      else if (zhaoBody) { zhaoRequest.header.push({ key: 'Content-Type', value: 'application/json' }); zhaoRequest.body = { mode: 'raw', raw: JSON.stringify(zhaoBody, null, 2), options: { raw: { language: 'json' } } }; }
      const zhaoSaved = { name: '实际Postman隔离响应（已脱敏）', originalRequest: zhaoRequest, status: zhaoExample.zhaoStatus === 200 ? 'OK' : 'Service Unavailable', code: zhaoExample.zhaoStatus, header: [{ key: 'Content-Type', value: 'application/json' }], body: JSON.stringify(zhaoExample.zhaoResponse, null, 2) };
      zhaoItems.push({ name: zhaoOperation, request: zhaoRequest, response: [zhaoSaved] });
      const zhaoParameters = (zhaoDefinition.parameters || []).map(zhaoParameter => '| ' + zhaoParameter.name + ' | ' + zhaoParameter.in + ' | ' + Boolean(zhaoParameter.required) + ' | `' + JSON.stringify(zhaoParameter.schema || {}) + '` |');
      const zhaoRequestSchema = zhaoDefinition.requestBody?.content?.['application/json']?.schema;
      const zhaoBodyRows = zhaoFields(zhaoRequestSchema).map(zhaoField => '| ' + zhaoField.zhaoName + ' | JSON ' + zhaoField.zhaoType + ' | ' + zhaoField.zhaoRequired + ' | `' + zhaoField.zhaoRule.replaceAll('|', '\\|') + '` |');
      zhaoSections.push('### ' + String(zhaoItems.length).padStart(2, '0') + ' ' + zhaoOperation + '\n\n' + (zhaoDefinition.summary || '') + '；权限：' + zhaoExample.zhaoRole + '。\n\n' + (zhaoParameters.length || zhaoBodyRows.length ? '| 参数 | 位置/类型 | 必填 | 约束 |\n| --- | --- | --- | --- |\n' + [...zhaoParameters, ...zhaoBodyRows].join('\n') + '\n\n' : '参数：无额外业务参数；需JWT的接口使用Bearer请求头。\n\n') + '**实际请求**：`' + zhaoExample.zhaoMethod + ' ' + zhaoExample.zhaoRoute + '`\n\n```json\n' + JSON.stringify(zhaoExample.zhaoRequest, null, 2) + '\n```\n\n**实际响应 HTTP ' + zhaoExample.zhaoStatus + '**：\n\n```json\n' + JSON.stringify(zhaoExample.zhaoResponse, null, 2) + '\n```\n\n截图：`docs/unification-evidence/completion/api/' + zhaoExample.zhaoScreenshot + '`。' + (zhaoRoute === '/api/admin/files' ? '请求为multipart/form-data，本次Postman未绑定文件字节，实际为缺文件400负例；成功二进制HTTP200见下方补充，不能混淆。' : '') + (zhaoRoute === '/api/ai/chat' ? '本次隔离实例无密钥，503为实际失败边界，不是成功LLM调用；成功Java问答另见第9项真实证据。' : ''));
      if (zhaoRoute === '/api/admin/files') {
        const zhaoUpload = JSON.parse(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'docs/unification-evidence/completion/api/zhao-upload-success.json'), 'utf8'));
        zhaoItems.at(-1).response.push({ name: '实际二进制HTTP上传成功（不是Postman成功截图）', originalRequest: zhaoRequest, status: 'OK', code: 200, header: [{ key: 'Content-Type', value: 'application/json' }], body: JSON.stringify(zhaoUpload.zhaoResponse, null, 2) });
        zhaoSections[zhaoSections.length - 1] += '\n\n补充实际HTTP成功上传：multipart字段`zhaoFile`为本地JPEG字节，服务端重编码PNG并入库；这不是上述软件400的成功证明。响应如下：\n\n```json\n' + JSON.stringify(zhaoUpload.zhaoResponse, null, 2) + '\n```';
      }
    }
  }
  zhaoAssert.equal(zhaoItems.length, 47);
  const zhaoGuard = ["const zhaoBase = pm.variables.get('zhaoBaseUrl') || '';", "const zhaoLocal = /^http:\\/\\/(127[.]0[.]0[.]1|localhost):[0-9]+\\/?$/.test(zhaoBase);", "if (!zhaoLocal || (pm.request.method !== 'GET' && (pm.variables.get('zhaoAllowWrites') !== 'true' || /:8081\\/?$/.test(zhaoBase))) || pm.request.url.toString().includes('/api/ai/chat')) { pm.execution.skipRequest(); throw new Error('Use a disposable local backend; writes and all cloud AI calls are protected.'); }"];
  const zhaoCollection = { zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: zhaoShanghaiDate(), zhaoScope: '47 actual individual Postman operations; examples redacted; not a dependency-aware sequential collection runner' }, info: { name: '赵士渤大麦47接口及实际响应', schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json', description: '完整参数/请求/响应见根接口文档附录。47条均已有真实桌面软件请求证据；集合按契约排列不是可无条件顺序运行的业务脚本。先在独立库建立依赖实体并换实际ID/日期，口令只在本机变量填入。默认禁止写；8081写和云端AI始终禁止。' }, variable: [{ key: 'zhaoBaseUrl', value: 'http://127.0.0.1:8081' }, { key: 'zhaoAllowWrites', value: 'false' }, ...['zhaoToken', 'zhaoUploadFile', 'zhaoPassword', 'zhaoCurrentPassword', 'zhaoNewPassword', 'zhaoConfirmPassword'].map(zhaoKey => ({ key: zhaoKey, value: '' }))], event: [{ listen: 'prerequest', script: { type: 'text/javascript', exec: zhaoGuard } }], item: zhaoItems };
  zhaoFs.writeFileSync(zhaoPath.join(zhaoRoot, 'docs/zhao-unified.postman_collection.json'), JSON.stringify(zhaoCollection, null, 2) + '\n');
  const zhaoDocument = zhaoPath.join(zhaoRoot, '24001050205-zhaoshibo-interface.md');
  const zhaoHeading = '## 11. 全47操作逐项请求、参数与真实响应';
  const zhaoCurrent = zhaoFs.readFileSync(zhaoDocument, 'utf8').split(zhaoHeading)[0].trimEnd();
  zhaoFs.writeFileSync(zhaoDocument, zhaoCurrent + '\n\n' + zhaoHeading + '\n\n2026-12-16使用实际安装的Postman轻量桌面客户端逐项Send；透明本机记录代理原样转发到同源码独立Spring Boot/MySQL/Redis，非浏览器响应夹具。敏感请求/登录响应截图遮罩，JSON口令/JWT脱敏。依赖建立/状态推进可能额外请求，但唯一操作覆盖按47计。不是集合运行器或本轮云端模型成功证明。\n\n' + zhaoSections.join('\n\n') + '\n');
  console.log('已生成47个非空请求/实际响应示例及逐项文档，不覆盖历史证据。');
}
if (require.main === module) zhaoRun().catch(zhaoError => { console.error(zhaoError.message); process.exitCode = 1; });
module.exports = { zhaoRun };
