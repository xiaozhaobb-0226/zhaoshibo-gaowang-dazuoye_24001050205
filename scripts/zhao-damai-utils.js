// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';
const zhaoAssert = require('node:assert/strict');

function zhaoJsonp(zhaoText) {
  const zhaoMatch = zhaoText.match(/^\s*(?:\/\*[\s\S]*?\*\/\s*)?[A-Za-z_$][A-Za-z0-9_$]*\s*\(([\s\S]*)\)\s*;?\s*$/);
  zhaoAssert.ok(zhaoMatch, '公开页面数据不是预期的JSONP格式');
  return JSON.parse(zhaoMatch[1]);
}

function zhaoStartDate(zhaoSchedule) {
  const zhaoMatch = zhaoSchedule.match(/\b(\d{4})[.-](\d{2})[.-](\d{2})\b/);
  if (!zhaoMatch) return null;
  const zhaoIso = zhaoMatch.slice(1, 4).join('-');
  const zhaoDate = new Date(zhaoIso + 'T00:00:00Z');
  return Number.isFinite(zhaoDate.getTime()) && zhaoDate.toISOString().slice(0, 10) === zhaoIso ? zhaoIso : null;
}

function zhaoPrice(zhaoRange) {
  zhaoAssert.match(zhaoRange, /^\d+(?:\.\d{1,2})?(?:\s*[-~]\s*\d+(?:\.\d{1,2})?)?$/u, '来源价格区间无效，不推测价格');
  const zhaoValue = Number(zhaoRange.split(/[-~]/u)[0].trim());
  zhaoAssert.ok(zhaoValue >= 0 && zhaoValue <= 1000000);
  return zhaoValue;
}

function zhaoImageType(zhaoBytes) {
  if (zhaoBytes.length > 8 && zhaoBytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'png';
  if (zhaoBytes.length > 3 && zhaoBytes[0] === 255 && zhaoBytes[1] === 216 && zhaoBytes[2] === 255) return 'jpg';
  if (zhaoBytes.length > 12 && zhaoBytes.subarray(0, 4).toString() === 'RIFF' && zhaoBytes.subarray(8, 12).toString() === 'WEBP') return 'webp';
  throw new Error('海报响应不是PNG/JPEG/WebP图片，不保存错误页或验证码');
}

function zhaoPrivateProperty(zhaoText, zhaoName) {
  const zhaoLine = zhaoText.split(/\r?\n/u).find((zhaoLine) => zhaoLine.startsWith(zhaoName + '='));
  zhaoAssert.ok(zhaoLine, '本机配置缺少所需属性，请在本机补充，不要把密码发到聊天中');
  return zhaoLine.slice(zhaoName.length + 1).replace(/\\([\\:= ])/gu, '$1');
}

function zhaoCategory(zhaoName, zhaoTitle) {
  if (zhaoName === '儿童亲子') return ['family', '儿童亲子'];
  if (zhaoName === '体育比赛') return ['sport', '体育赛事'];
  if (zhaoName === '话剧歌剧') return /舞蹈作品|舞剧|芭蕾/u.test(zhaoTitle) ? ['dance', '舞蹈舞剧'] : ['theater', '话剧音乐剧'];
  if (zhaoName === '演唱会') return ['concert', '演唱会'];
  throw new Error('未识别的来源栏目，不擅自归类');
}

module.exports = { zhaoJsonp, zhaoStartDate, zhaoPrice, zhaoImageType, zhaoPrivateProperty, zhaoCategory };
