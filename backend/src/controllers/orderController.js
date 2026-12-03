// 文件：src/controllers/orderController.js
// 作者：zhaoshibo
// 学号：24001050205
// 创建时间：2026-12-03
// 功能：订单控制器，包含创建订单（服务端计算金额）、我的订单分页列表与订单详情

import { zhaoDb } from '../db/db.js';
import { zhaoSend, zhaoFail } from '../utils/response.js';
import {
  zhaoGetPagination,
  zhaoIsInt,
  zhaoIsNonEmptyString,
  zhaoRound2,
  zhaoToInt
} from '../utils/validate.js';

// 订单查询公共字段（联表演出标题与封面）
const ZHAO_ORDER_SELECT = `
  SELECT o.id, o.order_no AS orderNo, o.user_id AS userId, o.show_id AS showId,
         s.title AS showTitle, s.cover, s.city, s.venue,
         o.session_time AS sessionTime, o.ticket_type AS ticketType,
         o.quantity, o.unit_price AS unitPrice, o.amount, o.status,
         o.created_at AS createdAt
  FROM shibo_orders o
  JOIN shibo_shows s ON s.id = o.show_id
`;

/**
 * 生成订单号：ZS + 时间戳 + 3 位随机数
 */
function zhaoMakeOrderNo() {
  return `ZS${Date.now()}${String(Math.floor(Math.random() * 900) + 100)}`;
}

/**
 * POST /api/orders 创建订单（单价取演出最低价，金额由服务端计算）
 */
export function zhaoCreateOrder(zhaoReq, zhaoRes) {
  const {
    showId: zhaoShowIdInput,
    sessionTime: zhaoSessionTimeInput,
    ticketType: zhaoTicketTypeInput,
    quantity: zhaoQuantityInput
  } = zhaoReq.body || {};

  if (!zhaoIsInt(zhaoShowIdInput) || Number(zhaoShowIdInput) <= 0) {
    return zhaoFail(zhaoRes, 400, '演出 ID 不合法');
  }
  if (!zhaoIsNonEmptyString(zhaoSessionTimeInput)) {
    return zhaoFail(zhaoRes, 400, '请选择场次时间');
  }
  if (!zhaoIsNonEmptyString(zhaoTicketTypeInput) || zhaoTicketTypeInput.trim().length > 50) {
    return zhaoFail(zhaoRes, 400, '请选择票档');
  }
  if (!zhaoIsInt(zhaoQuantityInput) || Number(zhaoQuantityInput) < 1 || Number(zhaoQuantityInput) > 6) {
    return zhaoFail(zhaoRes, 400, '每笔订单购票数量需为 1-6 张');
  }

  const zhaoShow = zhaoDb
    .prepare('SELECT id, title, status, price_min AS priceMin FROM shibo_shows WHERE id = ?')
    .get(Number(zhaoShowIdInput));
  if (!zhaoShow || zhaoShow.status !== 1) {
    return zhaoFail(zhaoRes, 404, '演出不存在或已下架');
  }

  const zhaoQuantity = Number(zhaoQuantityInput);
  const zhaoUnitPrice = zhaoRound2(zhaoShow.priceMin);
  const zhaoAmount = zhaoRound2(zhaoUnitPrice * zhaoQuantity);

  let zhaoOrderNo = zhaoMakeOrderNo();
  // 极小概率重复时重新生成
  while (zhaoDb.prepare('SELECT id FROM shibo_orders WHERE order_no = ?').get(zhaoOrderNo)) {
    zhaoOrderNo = zhaoMakeOrderNo();
  }

  const zhaoResult = zhaoDb
    .prepare(
      'INSERT INTO shibo_orders (order_no, user_id, show_id, session_time, ticket_type, quantity, unit_price, amount, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    )
    .run(
      zhaoOrderNo,
      zhaoReq.zhaoUser.id,
      zhaoShow.id,
      zhaoSessionTimeInput.trim(),
      zhaoTicketTypeInput.trim(),
      zhaoQuantity,
      zhaoUnitPrice,
      zhaoAmount,
      'pending'
    );

  const zhaoOrder = zhaoDb
    .prepare(`${ZHAO_ORDER_SELECT} WHERE o.id = ?`)
    .get(Number(zhaoResult.lastInsertRowid));

  return zhaoSend(zhaoRes, zhaoOrder, '下单成功');
}

/**
 * GET /api/orders 当前用户订单分页列表
 */
export function zhaoListMyOrders(zhaoReq, zhaoRes) {
  const { zhaoPage, zhaoSize, zhaoOffset } = zhaoGetPagination(zhaoReq.query, 8);

  const zhaoTotal = zhaoDb
    .prepare('SELECT COUNT(*) AS total FROM shibo_orders WHERE user_id = ?')
    .get(zhaoReq.zhaoUser.id).total;

  const zhaoList = zhaoDb
    .prepare(
      `${ZHAO_ORDER_SELECT} WHERE o.user_id = ? ORDER BY o.created_at DESC, o.id DESC LIMIT ? OFFSET ?`
    )
    .all(zhaoReq.zhaoUser.id, zhaoSize, zhaoOffset);

  return zhaoSend(zhaoRes, { total: zhaoTotal, page: zhaoPage, size: zhaoSize, list: zhaoList }, '获取我的订单成功');
}

/**
 * GET /api/orders/:id 订单详情，仅限本人查看
 */
export function zhaoGetOrderDetail(zhaoReq, zhaoRes) {
  const zhaoOrderId = zhaoToInt(zhaoReq.params.id, 0);
  if (zhaoOrderId <= 0) {
    return zhaoFail(zhaoRes, 400, '订单 ID 不合法');
  }

  const zhaoOrder = zhaoDb.prepare(`${ZHAO_ORDER_SELECT} WHERE o.id = ?`).get(zhaoOrderId);
  if (!zhaoOrder) {
    return zhaoFail(zhaoRes, 404, '订单不存在');
  }
  if (zhaoOrder.userId !== zhaoReq.zhaoUser.id) {
    return zhaoFail(zhaoRes, 403, '无权查看他人订单');
  }

  return zhaoSend(zhaoRes, zhaoOrder, '获取订单详情成功');
}
