// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
package zhao.damai.web;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.web.bind.annotation.*;
import zhao.damai.mapper.*;
import zhao.damai.model.zhaoEntities.*;
import zhao.damai.service.zhaoCatalog;
import java.util.*;

@RestController
public class zhaoShowcaseController {
    private final zhaoVideoMapper zhaoVideos;
    private final zhaoSampleOrderMapper zhaoOrders;
    private final zhaoSampleReviewMapper zhaoReviews;
    public zhaoShowcaseController(zhaoVideoMapper zhaoVideos, zhaoSampleOrderMapper zhaoOrders, zhaoSampleReviewMapper zhaoReviews) {
        this.zhaoVideos = zhaoVideos; this.zhaoOrders = zhaoOrders; this.zhaoReviews = zhaoReviews;
    }
    @Operation(summary = "有来源及授权说明的本地真实演出影像")
    @GetMapping("/api/videos") public zhaoResult zhaoVideos(@RequestParam Map<String,String> zhaoParams) {
        return zhaoResult.zhaoOk(zhaoCatalog.zhaoPage(zhaoVideos, new QueryWrapper<zhaoVideo>().eq("zhao_active", true).orderByAsc("zhao_sort", "zhao_id"), zhaoParams));
    }
    @Operation(summary = "独立课程订单样例，非当前用户真实订单")
    @GetMapping("/api/examples/orders") public zhaoResult zhaoOrders(@RequestParam Map<String,String> zhaoParams) {
        return zhaoResult.zhaoOk(zhaoCatalog.zhaoPage(zhaoOrders, new QueryWrapper<zhaoSampleOrder>().orderByAsc("zhao_id"), zhaoParams));
    }
    @Operation(summary = "独立课程评价样例，不计入真实活动口碑")
    @GetMapping("/api/examples/reviews") public zhaoResult zhaoReviews(@RequestParam Map<String,String> zhaoParams) {
        Map<String,Object> zhaoPage = new LinkedHashMap<>(zhaoCatalog.zhaoPage(zhaoReviews, new QueryWrapper<zhaoSampleReview>().orderByAsc("zhao_id"), zhaoParams));
        @SuppressWarnings("unchecked") List<zhaoSampleReview> zhaoList = (List<zhaoSampleReview>) zhaoPage.get("zhaoList");
        zhaoPage.put("zhaoList", zhaoList.stream().map(zhaoReview -> {
            zhaoSampleOrder zhaoOrder = zhaoOrders.selectById(zhaoReview.zhaoOrderId);
            return Map.of("zhaoId", zhaoReview.zhaoId, "zhaoOrderId", zhaoReview.zhaoOrderId, "zhaoRating", zhaoReview.zhaoRating,
                "zhaoContent", zhaoReview.zhaoContent, "zhaoAuthor", zhaoOrder.zhaoParticipant, "zhaoTitle", zhaoOrder.zhaoTitle, "zhaoSample", true);
        }).toList());
        return zhaoResult.zhaoOk(zhaoPage);
    }
}
