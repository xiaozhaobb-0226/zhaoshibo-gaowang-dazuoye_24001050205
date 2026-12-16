// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
package zhao.damai.service;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import zhao.damai.mapper.*;
import zhao.damai.model.zhaoEntities.*;
import zhao.damai.model.zhaoRequests.*;
import java.time.LocalDateTime;
import java.math.BigDecimal;
import static zhao.damai.web.zhaoFailure.zhaoRequire;

@Service
public class zhaoOrders {
    private final zhaoOrderMapper zhaoOrders;
    private final zhaoEventMapper zhaoEvents;
    private final zhaoReviewMapper zhaoReviews;
    public zhaoOrders(zhaoOrderMapper zhaoOrders, zhaoEventMapper zhaoEvents, zhaoReviewMapper zhaoReviews) { this.zhaoOrders = zhaoOrders; this.zhaoEvents = zhaoEvents; this.zhaoReviews = zhaoReviews; }
    @Transactional public zhaoOrder zhaoCreate(String zhaoUserId, zhaoOrderCreate zhaoBody) {
        zhaoEvent zhaoEvent = zhaoEvents.zhaoLock(zhaoBody.zhaoEventId());
        zhaoRequire(zhaoEvent != null, 404, "内容不存在");
        zhaoOrder zhaoExisting = zhaoOrders.selectOne(new QueryWrapper<zhaoOrder>().eq("zhao_user_id", zhaoUserId).eq("zhao_request_key", zhaoBody.zhaoRequestKey()));
        if (zhaoExisting != null) {
            zhaoRequire(zhaoExisting.zhaoEventId.equals(zhaoBody.zhaoEventId()) && zhaoExisting.zhaoQuantity == zhaoBody.zhaoQuantity() && zhaoExisting.zhaoNote.equals(zhaoBody.zhaoNote()), 409, "重复请求标识已用于其他内容");
            return zhaoExisting;
        }
        zhaoRequire(Boolean.TRUE.equals(zhaoEvent.zhaoSaleEnabled), 409, "此内容未开放本系统预约");
        zhaoRequire(Boolean.TRUE.equals(zhaoEvent.zhaoPriceKnown), 409, "此内容价格尚未核实");
        zhaoRequire(zhaoEvent.zhaoDate != null && !zhaoEvent.zhaoDate.isBefore(java.time.LocalDate.now()), 409, "此内容已过期或尚未公布日期");
        zhaoRequire(zhaoEvent.zhaoStock >= zhaoBody.zhaoQuantity(), 409, "本系统可预约名额不足");
        zhaoEvent.zhaoStock -= zhaoBody.zhaoQuantity(); zhaoEvents.updateById(zhaoEvent);
        zhaoOrder zhaoOrder = new zhaoOrder();
        zhaoOrder.zhaoUserId = zhaoUserId; zhaoOrder.zhaoEventId = zhaoEvent.zhaoId; zhaoOrder.zhaoTitle = zhaoEvent.zhaoTitle; zhaoOrder.zhaoImage = zhaoEvent.zhaoImage;
        zhaoOrder.zhaoQuantity = zhaoBody.zhaoQuantity(); zhaoOrder.zhaoUnitPrice = zhaoEvent.zhaoPrice; zhaoOrder.zhaoAmount = zhaoEvent.zhaoPrice.multiply(BigDecimal.valueOf(zhaoBody.zhaoQuantity()));
        zhaoOrder.zhaoStatus = "submitted"; zhaoOrder.zhaoRequestKey = zhaoBody.zhaoRequestKey(); zhaoOrder.zhaoNote = zhaoBody.zhaoNote();
        zhaoOrder.zhaoCreatedAt = LocalDateTime.now(); zhaoOrder.zhaoUpdatedAt = zhaoOrder.zhaoCreatedAt; zhaoOrders.insert(zhaoOrder);
        return zhaoOrder;
    }
    @Transactional public zhaoOrder zhaoChange(String zhaoId, String zhaoUserId, boolean zhaoAdmin, String zhaoStatus) {
        zhaoOrder zhaoOrder = zhaoOrders.zhaoLock(zhaoId);
        zhaoRequire(zhaoOrder != null && (zhaoAdmin || zhaoOrder.zhaoUserId.equals(zhaoUserId)), 404, "订单不存在");
        if (zhaoOrder.zhaoStatus.equals(zhaoStatus)) return zhaoOrder;
        boolean zhaoAllowed = zhaoStatus.equals("cancelled") ? zhaoOrder.zhaoStatus.equals("submitted") || (zhaoAdmin && zhaoOrder.zhaoStatus.equals("confirmed"))
            : zhaoAdmin && ((zhaoStatus.equals("confirmed") && zhaoOrder.zhaoStatus.equals("submitted")) || (zhaoStatus.equals("completed") && zhaoOrder.zhaoStatus.equals("confirmed")));
        zhaoRequire(zhaoAllowed, 409, "订单状态不允许此操作");
        if (zhaoStatus.equals("cancelled")) {
            zhaoEvent zhaoEvent = zhaoEvents.zhaoLock(zhaoOrder.zhaoEventId);
            zhaoEvent.zhaoStock += zhaoOrder.zhaoQuantity; zhaoEvents.updateById(zhaoEvent);
        }
        zhaoOrder.zhaoStatus = zhaoStatus; zhaoOrder.zhaoUpdatedAt = LocalDateTime.now(); zhaoOrders.updateById(zhaoOrder);
        return zhaoOrder;
    }
    @Transactional public zhaoReview zhaoReview(String zhaoUserId, zhaoReviewCreate zhaoBody) {
        String zhaoContent = zhaoBody.zhaoContent().trim();
        zhaoRequire(zhaoContent.length() >= 2 && zhaoContent.length() <= 1000, 400, "评价去除首尾空白后须2-1000字");
        zhaoOrder zhaoOrder = zhaoOrders.zhaoLock(zhaoBody.zhaoOrderId());
        zhaoRequire(zhaoOrder != null && zhaoOrder.zhaoUserId.equals(zhaoUserId), 404, "订单不存在");
        zhaoRequire(zhaoOrder.zhaoStatus.equals("completed"), 409, "只有已完成的本人预约订单可以评价");
        zhaoReview zhaoReview = new zhaoReview(); zhaoReview.zhaoOrderId = zhaoOrder.zhaoId; zhaoReview.zhaoUserId = zhaoUserId; zhaoReview.zhaoEventId = zhaoOrder.zhaoEventId;
        zhaoReview.zhaoRating = zhaoBody.zhaoRating(); zhaoReview.zhaoContent = zhaoContent; zhaoReview.zhaoCreatedAt = LocalDateTime.now();
        zhaoReviews.insert(zhaoReview); return zhaoReview;
    }
}
