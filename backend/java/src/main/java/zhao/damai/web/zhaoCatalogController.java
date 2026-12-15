// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
package zhao.damai.web;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.web.bind.annotation.*;
import zhao.damai.service.zhaoCatalog;
import zhao.damai.model.zhaoEntities.*;
import zhao.damai.mapper.zhaoReviewMapper;
import zhao.damai.mapper.zhaoUserMapper;
import java.util.*;
import static zhao.damai.web.zhaoFailure.zhaoRequire;

@RestController
public class zhaoCatalogController {
    @org.springframework.beans.factory.annotation.Value("${zhao.examples-enabled:false}") private boolean zhaoExamplesEnabled;
    private final zhaoCatalog zhaoCatalog;
    private final zhaoReviewMapper zhaoReviews;
    private final zhaoUserMapper zhaoUsers;
    public zhaoCatalogController(zhaoCatalog zhaoCatalog, zhaoReviewMapper zhaoReviews, zhaoUserMapper zhaoUsers) { this.zhaoCatalog = zhaoCatalog; this.zhaoReviews = zhaoReviews; this.zhaoUsers = zhaoUsers; }
    @Operation(summary = "系统运行方式和业务范围")
    @GetMapping("/api/system") public zhaoResult zhaoSystem() { return zhaoResult.zhaoOk(Map.of("zhaoPlatform", "java", "zhaoStorage", "MySQL", "zhaoExamplesEnabled", zhaoExamplesEnabled, "zhaoNotice", "本系统存储用户实际录入的数据和预约订单，不对接官方出票或支付；旧教学资料不自动导入。")); }
    @Operation(summary = "首页演出、电影及轮播数据")
    @GetMapping("/api/home") public zhaoResult zhaoHome() { return zhaoResult.zhaoOk(zhaoCatalog.zhaoHome()); }
    @Operation(summary = "分类列表，Redis缓存60秒")
    @GetMapping("/api/categories") public zhaoResult zhaoCategories() { return zhaoResult.zhaoOk(Map.of("zhaoList", zhaoCatalog.zhaoCategories())); }
    @Operation(summary = "演出列表及关键词搜索、筛选、分页")
    @GetMapping({"/api/events", "/api/events/search"})
    public zhaoResult zhaoEvents(@RequestParam Map<String,String> zhaoParams) { return zhaoResult.zhaoOk(zhaoCatalog.zhaoEvents(zhaoParams)); }
    @Operation(summary = "按URL编号查询完整内容")
    @GetMapping("/api/events/{zhaoId}") public zhaoResult zhaoEvent(@PathVariable String zhaoId) { return zhaoResult.zhaoOk(zhaoCatalog.zhaoEvent(zhaoId)); }
    @Operation(summary = "启用的轮播图")
    @GetMapping("/api/banners") public zhaoResult zhaoBanners() { return zhaoResult.zhaoOk(Map.of("zhaoList", zhaoCatalog.zhaoBanners.selectList(new QueryWrapper<zhaoBanner>().eq("zhao_active", true).orderByAsc("zhao_sort", "zhao_id")))); }
    @Operation(summary = "场馆列表及搜索分页")
    @GetMapping({"/api/venues", "/api/venues/search"})
    public zhaoResult zhaoVenues(@RequestParam Map<String,String> zhaoParams) {
        QueryWrapper<zhaoVenue> zhaoQuery = new QueryWrapper<>();
        for (String zhaoKey : List.of("type", "city", "district", "brand")) {
            String zhaoValue = zhaoCatalog.zhaoText(zhaoParams, zhaoKey);
            if (!zhaoValue.isEmpty()) zhaoQuery.eq("zhao_" + zhaoKey, zhaoValue);
        }
        String zhaoKeyword = zhaoCatalog.zhaoText(zhaoParams, "kw");
        if (!zhaoKeyword.isEmpty()) zhaoQuery.and(zhaoPart -> zhaoPart.like("zhao_name", zhaoKeyword).or().like("zhao_address", zhaoKeyword));
        return zhaoResult.zhaoOk(zhaoCatalog.zhaoPage(zhaoCatalog.zhaoVenues, zhaoQuery.orderByAsc("zhao_id"), zhaoParams));
    }
    @Operation(summary = "场馆详情")
    @GetMapping("/api/venues/{zhaoId}") public zhaoResult zhaoVenue(@PathVariable String zhaoId) {
        zhaoVenue zhaoVenue = zhaoCatalog.zhaoVenues.selectById(zhaoId); zhaoRequire(zhaoVenue != null, 404, "场馆不存在"); return zhaoResult.zhaoOk(zhaoVenue);
    }
    @Operation(summary = "真实已完成订单的评价列表")
    @GetMapping("/api/reviews") public zhaoResult zhaoReviews(@RequestParam Map<String,String> zhaoParams) {
        QueryWrapper<zhaoReview> zhaoQuery = new QueryWrapper<>();
        String zhaoEvent = zhaoCatalog.zhaoText(zhaoParams, "event");
        if (!zhaoEvent.isEmpty()) zhaoQuery.eq("zhao_event_id", zhaoEvent);
        Map<String,Object> zhaoPage = new LinkedHashMap<>(zhaoCatalog.zhaoPage(zhaoReviews, zhaoQuery.orderByDesc("zhao_created_at").orderByAsc("zhao_id"), zhaoParams));
        @SuppressWarnings("unchecked") List<zhaoReview> zhaoList = (List<zhaoReview>) zhaoPage.get("zhaoList");
        zhaoPage.put("zhaoList", zhaoList.stream().map(zhaoReview -> {
            zhaoUser zhaoUser = zhaoUsers.selectById(zhaoReview.zhaoUserId);
            zhaoEvent zhaoItem = zhaoCatalog.zhaoEvents.selectById(zhaoReview.zhaoEventId);
            return Map.of("zhaoId", zhaoReview.zhaoId, "zhaoEventId", zhaoReview.zhaoEventId, "zhaoAuthor", zhaoUser == null ? "账号已注销" : zhaoUser.zhaoDisplayName,
                "zhaoRating", zhaoReview.zhaoRating, "zhaoContent", zhaoReview.zhaoContent, "zhaoCreatedAt", zhaoReview.zhaoCreatedAt,
                "zhaoTitle", zhaoItem == null ? "内容已移除" : zhaoItem.zhaoTitle, "zhaoImage", zhaoItem == null ? "" : zhaoItem.zhaoImage);
        }).toList());
        return zhaoResult.zhaoOk(zhaoPage);
    }
}
