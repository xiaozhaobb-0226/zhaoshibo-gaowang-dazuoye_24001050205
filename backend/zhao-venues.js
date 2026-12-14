// 姓名：赵士渤；学号：24001050205；时间：2026-12-14
const zhaoFs = require('node:fs/promises');
const zhaoPath = require('node:path');

function zhaoReply(zhaoRequest, zhaoResponse, zhaoStatus, zhaoData, zhaoMessage = 'ok') {
  zhaoResponse.writeHead(zhaoStatus, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  zhaoResponse.end(zhaoRequest.method === 'HEAD' ? undefined : JSON.stringify({ code: zhaoStatus === 200 ? 0 : zhaoStatus, message: zhaoMessage, data: zhaoData }));
}

async function zhaoHandleVenues(zhaoRequest, zhaoResponse, zhaoUrl) {
  if (!zhaoUrl.pathname.startsWith('/api/venues')) return false;
  const zhaoData = JSON.parse(await zhaoFs.readFile(zhaoPath.join(__dirname, 'data', 'zhao-venues.json'), 'utf8'));
  const zhaoParams = zhaoUrl.searchParams;
  const zhaoType = zhaoParams.get('type') || 'cinema';
  const zhaoCity = zhaoParams.get('city') || '大连';
  if (!['cinema', 'venue'].includes(zhaoType) || !zhaoData.zhaoCities.includes(zhaoCity)) {
    zhaoReply(zhaoRequest, zhaoResponse, 400, null, '城市或类型参数无效');
    return true;
  }
  const zhaoCityItems = zhaoData.zhaoVenues.filter((zhaoItem) => zhaoItem.zhaoCity === zhaoCity && zhaoItem.zhaoType === zhaoType);
  if (zhaoUrl.pathname === '/api/venues/options') {
    zhaoReply(zhaoRequest, zhaoResponse, 200, { zhaoCities: zhaoData.zhaoCities, zhaoDistricts: [...new Set(zhaoCityItems.map((zhaoItem) => zhaoItem.zhaoDistrict))], zhaoCinemaBrands: [...new Set(zhaoCityItems.map((zhaoItem) => zhaoItem.zhaoBrand))], zhaoServices: [...new Set(zhaoCityItems.flatMap((zhaoItem) => zhaoItem.zhaoServices))], zhaoBrands: zhaoData.zhaoBrands, zhaoLocation: zhaoData.zhaoLocations[zhaoCity] || `${zhaoCity}（演示位置）`, zhaoNotice: zhaoData.zhaoMeta.zhaoNotice });
    return true;
  }
  if (zhaoUrl.pathname === '/api/venues' || zhaoUrl.pathname === '/api/venues/search') {
    const zhaoPage = Number(zhaoParams.get('page') || 1);
    const zhaoSize = Number(zhaoParams.get('size') || 4);
    const zhaoSort = zhaoParams.get('sort') || 'recommended';
    const zhaoKeyword = (zhaoParams.get('kw') || '').trim().toLocaleLowerCase();
    if (!Number.isSafeInteger(zhaoPage) || zhaoPage < 1 || !Number.isSafeInteger(zhaoSize) || zhaoSize < 1 || zhaoSize > 20 || !['recommended', 'distance', 'price'].includes(zhaoSort) || zhaoKeyword.length > 60) {
      zhaoReply(zhaoRequest, zhaoResponse, 400, null, '分页、排序或搜索参数无效');
      return true;
    }
    const zhaoServices = (zhaoParams.get('services') || '').split(',').filter(Boolean);
    const zhaoList = zhaoCityItems.filter((zhaoItem) => (!zhaoParams.get('district') || zhaoItem.zhaoDistrict === zhaoParams.get('district')) && (!zhaoParams.get('brand') || zhaoItem.zhaoBrand === zhaoParams.get('brand')) && zhaoServices.every((zhaoService) => zhaoItem.zhaoServices.includes(zhaoService)) && `${zhaoItem.zhaoName} ${zhaoItem.zhaoAddress} ${zhaoItem.zhaoBrand}`.toLocaleLowerCase().includes(zhaoKeyword));
    if (zhaoSort === 'distance') zhaoList.sort((zhaoFirst, zhaoSecond) => zhaoFirst.zhaoDistance - zhaoSecond.zhaoDistance);
    if (zhaoSort === 'price') zhaoList.sort((zhaoFirst, zhaoSecond) => zhaoFirst.zhaoPrice - zhaoSecond.zhaoPrice);
    if (zhaoSort === 'recommended') zhaoList.sort((zhaoFirst, zhaoSecond) => Number(Boolean(zhaoSecond.zhaoRecommended)) - Number(Boolean(zhaoFirst.zhaoRecommended)));
    zhaoReply(zhaoRequest, zhaoResponse, 200, { zhaoList: zhaoList.slice((zhaoPage - 1) * zhaoSize, zhaoPage * zhaoSize), zhaoTotal: zhaoList.length, zhaoPage, zhaoSize });
    return true;
  }
  const zhaoId = decodeURIComponent(zhaoUrl.pathname.slice('/api/venues/'.length));
  const zhaoItem = zhaoData.zhaoVenues.find((zhaoEntry) => zhaoEntry.zhaoId === zhaoId);
  zhaoReply(zhaoRequest, zhaoResponse, zhaoItem ? 200 : 404, zhaoItem || null, zhaoItem ? 'ok' : '影院或场馆不存在');
  return true;
}

module.exports = { zhaoHandleVenues };
