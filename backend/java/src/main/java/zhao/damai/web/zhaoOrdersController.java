// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
package zhao.damai.web;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import zhao.damai.mapper.*;
import zhao.damai.model.zhaoEntities.*;
import zhao.damai.model.zhaoRequests.*;
import zhao.damai.security.zhaoSecurity;
import zhao.damai.service.*;
import java.util.*;
import static zhao.damai.web.zhaoFailure.zhaoRequire;

@RestController
@io.swagger.v3.oas.annotations.security.SecurityRequirement(name = "zhaoBearer")
public class zhaoOrdersController {
    private final zhaoSecurity zhaoSecurity;
    private final zhaoOrders zhaoService;
    private final zhaoOrderMapper zhaoOrders;
    private final zhaoFavoriteMapper zhaoFavorites;
    private final zhaoEventMapper zhaoEvents;
    public zhaoOrdersController(zhaoSecurity zhaoSecurity, zhaoOrders zhaoService, zhaoOrderMapper zhaoOrders, zhaoFavoriteMapper zhaoFavorites, zhaoEventMapper zhaoEvents) { this.zhaoSecurity = zhaoSecurity; this.zhaoService = zhaoService; this.zhaoOrders = zhaoOrders; this.zhaoFavorites = zhaoFavorites; this.zhaoEvents = zhaoEvents; }
    @Operation(summary = "创建实际预约订单，事务扣减名额，幂等重试")
    @PostMapping("/api/orders") public zhaoResult zhaoCreate(@Valid @RequestBody zhaoOrderCreate zhaoBody, HttpServletRequest zhaoRequest) {
        zhaoUser zhaoUser = zhaoSecurity.zhaoUser(zhaoRequest); zhaoSecurity.zhaoLimit("order:" + zhaoUser.zhaoId, 30, 60);
        return zhaoResult.zhaoOk(zhaoService.zhaoCreate(zhaoUser.zhaoId, zhaoBody));
    }
    @Operation(summary = "本人订单列表、搜索和分页")
    @GetMapping("/api/orders") public zhaoResult zhaoList(@RequestParam Map<String,String> zhaoParams, HttpServletRequest zhaoRequest) {
        QueryWrapper<zhaoOrder> zhaoQuery = new QueryWrapper<zhaoOrder>().eq("zhao_user_id", zhaoSecurity.zhaoUser(zhaoRequest).zhaoId);
        String zhaoKeyword = zhaoCatalog.zhaoText(zhaoParams, "kw");
        if (!zhaoKeyword.isEmpty()) zhaoQuery.like("zhao_title", zhaoKeyword);
        return zhaoResult.zhaoOk(zhaoCatalog.zhaoPage(zhaoOrders, zhaoQuery.orderByDesc("zhao_created_at").orderByAsc("zhao_id"), zhaoParams));
    }
    @Operation(summary = "本人订单详情，防止越权读取")
    @GetMapping("/api/orders/{zhaoId}") public zhaoResult zhaoDetail(@PathVariable String zhaoId, HttpServletRequest zhaoRequest) {
        zhaoUser zhaoUser = zhaoSecurity.zhaoUser(zhaoRequest); zhaoOrder zhaoOrder = zhaoOrders.selectById(zhaoId);
        zhaoRequire(zhaoOrder != null && zhaoOrder.zhaoUserId.equals(zhaoUser.zhaoId), 404, "订单不存在"); return zhaoResult.zhaoOk(zhaoOrder);
    }
    @Operation(summary = "取消本人待确认订单并归还名额")
    @PostMapping("/api/orders/{zhaoId}/cancel") public zhaoResult zhaoCancel(@PathVariable String zhaoId, HttpServletRequest zhaoRequest) { return zhaoResult.zhaoOk(zhaoService.zhaoChange(zhaoId, zhaoSecurity.zhaoUser(zhaoRequest).zhaoId, false, "cancelled")); }
    @Operation(summary = "对本人已完成订单提交一次评价")
    @PostMapping("/api/reviews") public zhaoResult zhaoReview(@Valid @RequestBody zhaoReviewCreate zhaoBody, HttpServletRequest zhaoRequest) { return zhaoResult.zhaoOk(zhaoService.zhaoReview(zhaoSecurity.zhaoUser(zhaoRequest).zhaoId, zhaoBody)); }
    @Operation(summary = "本人想看收藏")
    @GetMapping("/api/me/favorites") public zhaoResult zhaoFavorites(HttpServletRequest zhaoRequest) {
        List<String> zhaoIds = zhaoFavorites.selectList(new QueryWrapper<zhaoFavorite>().eq("zhao_user_id", zhaoSecurity.zhaoUser(zhaoRequest).zhaoId)).stream().map(zhaoFavorite -> zhaoFavorite.zhaoEventId).toList();
        List<zhaoEvent> zhaoList = zhaoIds.isEmpty() ? List.of() : zhaoEvents.selectByIds(zhaoIds);
        return zhaoResult.zhaoOk(Map.of("zhaoList", zhaoList, "zhaoTotal", zhaoList.size()));
    }
    @Operation(summary = "添加想看收藏")
    @PostMapping("/api/me/favorites") @Transactional public zhaoResult zhaoFavorite(@Valid @RequestBody zhaoFavoriteCreate zhaoBody, HttpServletRequest zhaoRequest) {
        zhaoUser zhaoUser = zhaoSecurity.zhaoUser(zhaoRequest); zhaoRequire(zhaoEvents.selectById(zhaoBody.zhaoEventId()) != null, 404, "内容不存在");
        QueryWrapper<zhaoFavorite> zhaoQuery = new QueryWrapper<zhaoFavorite>().eq("zhao_user_id", zhaoUser.zhaoId).eq("zhao_event_id", zhaoBody.zhaoEventId());
        if (zhaoFavorites.selectCount(zhaoQuery) == 0) { zhaoFavorite zhaoFavorite = new zhaoFavorite(); zhaoFavorite.zhaoUserId = zhaoUser.zhaoId; zhaoFavorite.zhaoEventId = zhaoBody.zhaoEventId(); zhaoFavorites.insert(zhaoFavorite); }
        return zhaoResult.zhaoOk(Map.of("zhaoFavorited", true));
    }
    @Operation(summary = "取消本人想看收藏")
    @DeleteMapping("/api/me/favorites/{zhaoId}") public zhaoResult zhaoUnfavorite(@PathVariable String zhaoId, HttpServletRequest zhaoRequest) {
        zhaoFavorites.delete(new QueryWrapper<zhaoFavorite>().eq("zhao_user_id", zhaoSecurity.zhaoUser(zhaoRequest).zhaoId).eq("zhao_event_id", zhaoId)); return zhaoResult.zhaoOk(Map.of("zhaoFavorited", false));
    }
}
