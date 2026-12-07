/*
  文件：admin/js/dashboard.js
  功能：仪表盘：拉取统计接口数据，渲染统计卡片与 ECharts 图表，数据不写死
  作者：zhaoshibo
  学号：24001050205
  创建时间：2026-12-07
*/

import { zhaoAdminStart, zhaoAdminApi, zhaoAdminToast, zhaoAdminEscape } from './admin-common.js';

const ZHAO_PRIMARY = '#ff2d55';
let zhaoCharts = [];

/**
 * 将 2026-12-07 格式化为 12-07
 */
function zhaoShortDate(zhaoValue) {
  const zhaoMatched = String(zhaoValue || '').match(/^\d{4}-(\d{2}-\d{2})/);
  return zhaoMatched ? zhaoMatched[1] : String(zhaoValue || '');
}

function zhaoInitCharts(zhaoData) {
  const zhaoOrderTrend = zhaoData.orderTrend || [];
  const zhaoCategorySales = zhaoData.categorySales || [];
  const zhaoUserGrowth = zhaoData.userGrowth || [];

  // 图 1：近 7 天订单趋势（柱状：订单数；折线：销售额）
  const zhaoTrendEl = document.querySelector('#zhaoChartTrend');
  if (zhaoTrendEl && window.echarts) {
    const zhaoChart = window.echarts.init(zhaoTrendEl);
    zhaoChart.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { data: ['订单数', '销售额(元)'], top: 0, right: 10 },
      grid: { left: 40, right: 50, top: 40, bottom: 30 },
      xAxis: { type: 'category', data: zhaoOrderTrend.map((i) => zhaoShortDate(i.date)), axisLabel: { color: '#6b7280' } },
      yAxis: [
        { type: 'value', name: '订单数', axisLabel: { color: '#6b7280' }, splitLine: { lineStyle: { color: '#f0f0f0' } } },
        { type: 'value', name: '销售额', axisLabel: { color: '#6b7280' }, splitLine: { show: false } }
      ],
      series: [
        {
          name: '订单数',
          type: 'bar',
          data: zhaoOrderTrend.map((i) => i.count),
          itemStyle: { color: ZHAO_PRIMARY, borderRadius: [4, 4, 0, 0] },
          barWidth: 18
        },
        {
          name: '销售额(元)',
          type: 'line',
          yAxisIndex: 1,
          smooth: true,
          data: zhaoOrderTrend.map((i) => i.amount),
          itemStyle: { color: '#2080f0' },
          lineStyle: { width: 2 }
        }
      ]
    });
    zhaoCharts.push(zhaoChart);
  }

  // 图 2：各分类销量占比（饼图）
  const zhaoCategoryEl = document.querySelector('#zhaoChartCategory');
  if (zhaoCategoryEl && window.echarts) {
    const zhaoChart = window.echarts.init(zhaoCategoryEl);
    const zhaoPieData = zhaoCategorySales.map((i) => ({ name: i.name, value: Number(i.amount) || 0 }));
    const zhaoHasData = zhaoPieData.some((i) => i.value > 0);
    zhaoChart.setOption({
      tooltip: { trigger: 'item', formatter: '{b}: ¥{c} ({d}%)' },
      legend: { bottom: 0, type: 'scroll' },
      series: [
        {
          name: '分类销售额',
          type: 'pie',
          radius: ['40%', '68%'],
          center: ['50%', '45%'],
          avoidLabelOverlap: true,
          itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
          label: { formatter: '{b}\n{d}%', fontSize: 11 },
          data: zhaoHasData ? zhaoPieData : [{ name: '暂无数据', value: 1, itemStyle: { color: '#e5e7eb' } }]
        }
      ]
    });
    zhaoCharts.push(zhaoChart);
  }

  // 图 3：近 7 天新增用户（折线面积）
  const zhaoUserEl = document.querySelector('#zhaoChartUser');
  if (zhaoUserEl && window.echarts) {
    const zhaoChart = window.echarts.init(zhaoUserEl);
    zhaoChart.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: 40, right: 20, top: 24, bottom: 30 },
      xAxis: { type: 'category', boundaryGap: false, data: zhaoUserGrowth.map((i) => zhaoShortDate(i.date)), axisLabel: { color: '#6b7280' } },
      yAxis: { type: 'value', name: '新增用户', axisLabel: { color: '#6b7280' }, splitLine: { lineStyle: { color: '#f0f0f0' } } },
      series: [
        {
          name: '新增用户',
          type: 'line',
          smooth: true,
          data: zhaoUserGrowth.map((i) => i.count),
          itemStyle: { color: '#18a058' },
          areaStyle: { color: 'rgba(24,160,88,0.15)' },
          lineStyle: { width: 2 }
        }
      ]
    });
    zhaoCharts.push(zhaoChart);
  }
}

function zhaoRenderStats(zhaoTotals) {
  const zhaoBox = document.querySelector('#zhaoStatBox');
  if (!zhaoBox) return;
  const zhaoCards = [
    { label: '用户总数', value: zhaoTotals.users, icon: 'ri-user-line', cls: 'zhao-stat__icon--blue' },
    { label: '演出总数', value: zhaoTotals.shows, icon: 'ri-ticket-line', cls: 'zhao-stat__icon--red' },
    { label: '订单总数', value: zhaoTotals.orders, icon: 'ri-file-list-3-line', cls: 'zhao-stat__icon--orange' },
    { label: '累计销售额(元)', value: zhaoTotals.sales, icon: 'ri-money-cny-circle-line', cls: 'zhao-stat__icon--green' }
  ];
  zhaoBox.innerHTML = zhaoCards
    .map(
      (c) => `
      <div class="zhao-stat">
        <div class="zhao-stat__icon ${c.cls}"><i class="${c.icon}"></i></div>
        <div>
          <div class="zhao-stat__num">${zhaoAdminEscape(c.value)}</div>
          <div class="zhao-stat__label">${c.label}</div>
        </div>
      </div>`
    )
    .join('');
}

async function zhaoInit() {
  const zhaoResult = await zhaoAdminStart('dashboard');
  if (!zhaoResult) return;
  const { content } = zhaoResult;

  content.innerHTML = `
    <div class="zhao-stats" id="zhaoStatBox">
      ${[1, 2, 3, 4].map(() => '<div class="zhao-stat"><div class="zhao-stat__icon zhao-stat__icon--gray"><i class="ri-loader-4-line"></i></div><div><div class="zhao-stat__num">-</div><div class="zhao-stat__label">加载中…</div></div></div>').join('')}
    </div>
    <div class="zhao-card-box">
      <div class="zhao-card-box__head"><h3 class="zhao-card-box__title"><i class="ri-line-chart-line"></i>近 7 天订单趋势</h3></div>
      <div class="zhao-chart" id="zhaoChartTrend"></div>
    </div>
    <div class="zhao-charts" style="margin-top:16px;">
      <div class="zhao-card-box">
        <div class="zhao-card-box__head"><h3 class="zhao-card-box__title"><i class="ri-pie-chart-line"></i>各分类销售额占比</h3></div>
        <div class="zhao-chart" id="zhaoChartCategory"></div>
      </div>
      <div class="zhao-card-box">
        <div class="zhao-card-box__head"><h3 class="zhao-card-box__title"><i class="ri-user-add-line"></i>近 7 天新增用户</h3></div>
        <div class="zhao-chart" id="zhaoChartUser"></div>
      </div>
    </div>`;

  try {
    const zhaoData = await zhaoAdminApi('/api/admin/stats');
    zhaoRenderStats(zhaoData.totals || {});
    zhaoInitCharts(zhaoData);
  } catch (zhaoError) {
    zhaoAdminToast(zhaoError.message || '统计数据加载失败', 'error');
  }
}

window.addEventListener('resize', () => {
  zhaoCharts.forEach((c) => c && c.resize());
});

zhaoInit();
