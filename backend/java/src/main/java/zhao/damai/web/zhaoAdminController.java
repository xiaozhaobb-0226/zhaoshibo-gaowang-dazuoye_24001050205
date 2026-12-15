// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
package zhao.damai.web;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.UpdateWrapper;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import zhao.damai.mapper.*;
import zhao.damai.model.zhaoEntities.*;
import zhao.damai.model.zhaoRequests.*;
import zhao.damai.security.zhaoSecurity;
import zhao.damai.service.*;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.*;
import static zhao.damai.web.zhaoFailure.zhaoRequire;

@RestController
@RequestMapping("/api/admin")
@io.swagger.v3.oas.annotations.security.SecurityRequirement(name = "zhaoBearer")
public class zhaoAdminController {
    private final zhaoCatalog zhaoCatalog;
    private final zhaoUserMapper zhaoUsers;
    private final zhaoOrderMapper zhaoOrders;
    private final zhaoReviewMapper zhaoReviews;
    private final zhaoVideoMapper zhaoVideos;
    private final zhaoSampleOrderMapper zhaoSampleOrders;
    private final zhaoSampleReviewMapper zhaoSampleReviews;
    private final zhaoOrders zhaoOrderService;
    private final zhaoSecurity zhaoSecurity;
    private final BCryptPasswordEncoder zhaoPasswords;
    private final zhaoFiles zhaoFiles;
    @org.springframework.beans.factory.annotation.Value("${zhao.root}") private String zhaoRoot;
    public zhaoAdminController(zhaoCatalog zhaoCatalog, zhaoUserMapper zhaoUsers, zhaoOrderMapper zhaoOrders, zhaoReviewMapper zhaoReviews, zhaoVideoMapper zhaoVideos, zhaoSampleOrderMapper zhaoSampleOrders, zhaoSampleReviewMapper zhaoSampleReviews, zhaoOrders zhaoOrderService, zhaoSecurity zhaoSecurity, BCryptPasswordEncoder zhaoPasswords, zhaoFiles zhaoFiles) {
        this.zhaoCatalog = zhaoCatalog; this.zhaoUsers = zhaoUsers; this.zhaoOrders = zhaoOrders; this.zhaoReviews = zhaoReviews; this.zhaoOrderService = zhaoOrderService; this.zhaoSecurity = zhaoSecurity; this.zhaoPasswords = zhaoPasswords; this.zhaoFiles = zhaoFiles;
        this.zhaoVideos = zhaoVideos; this.zhaoSampleOrders = zhaoSampleOrders; this.zhaoSampleReviews = zhaoSampleReviews;
    }
    private BaseMapper<?> zhaoMapper(String zhaoEntity) {
        return switch (zhaoEntity) {
            case "events" -> zhaoCatalog.zhaoEvents;
            case "categories" -> zhaoCatalog.zhaoCategories;
            case "venues" -> zhaoCatalog.zhaoVenues;
            case "banners" -> zhaoCatalog.zhaoBanners;
            case "users" -> zhaoUsers;
            case "orders" -> zhaoOrders;
            case "reviews" -> zhaoReviews;
            case "videos" -> zhaoVideos;
            case "sample-orders" -> zhaoSampleOrders;
            case "sample-reviews" -> zhaoSampleReviews;
            default -> throw new zhaoFailure(404, "管理实体不存在");
        };
    }
    @Operation(summary = "后台实体列表、搜索与MyBatis-Plus分页")
    @GetMapping("/{zhaoEntity}")
    @SuppressWarnings({"rawtypes", "unchecked"})
    public zhaoResult zhaoList(@PathVariable String zhaoEntity, @RequestParam Map<String,String> zhaoParams) {
        QueryWrapper zhaoQuery = new QueryWrapper(); String zhaoKeyword = zhaoCatalog.zhaoText(zhaoParams, "kw");
        if (!zhaoKeyword.isEmpty()) {
            String zhaoColumn = switch(zhaoEntity) { case "events", "banners", "orders", "videos", "sample-orders" -> "zhao_title"; case "users" -> "zhao_username"; case "reviews", "sample-reviews" -> "zhao_content"; default -> "zhao_name"; };
            zhaoQuery.like(zhaoColumn, zhaoKeyword);
        }
        zhaoQuery.orderByAsc("zhao_id");
        return zhaoResult.zhaoOk(zhaoCatalog.zhaoPage((BaseMapper) zhaoMapper(zhaoEntity), zhaoQuery, zhaoParams));
    }
    @Operation(summary = "后台读取实体完整信息")
    @GetMapping("/{zhaoEntity}/{zhaoId}") public zhaoResult zhaoDetail(@PathVariable String zhaoEntity, @PathVariable String zhaoId) {
        Object zhaoItem = zhaoMapper(zhaoEntity).selectById(zhaoId); zhaoRequire(zhaoItem != null, 404, "记录不存在"); return zhaoResult.zhaoOk(zhaoItem);
    }
    private <T extends zhaoRecord> zhaoResult zhaoSave(BaseMapper<T> zhaoMapper, T zhaoItem, String zhaoId) {
        if (zhaoId == null) zhaoMapper.insert(zhaoItem);
        else { zhaoRequire(zhaoMapper.selectById(zhaoId) != null, 404, "记录不存在"); zhaoRequire(zhaoItem.zhaoId == null || zhaoItem.zhaoId.equals(zhaoId), 400, "不能修改记录ID"); zhaoItem.zhaoId = zhaoId; zhaoMapper.updateById(zhaoItem); }
        zhaoCatalog.zhaoEvict(); return zhaoResult.zhaoOk(zhaoMapper.selectById(zhaoItem.zhaoId));
    }
    private void zhaoEventCheck(zhaoEvent zhaoItem) {
        zhaoRequire(zhaoCatalog.zhaoCategories.selectById(zhaoItem.zhaoCategory) != null, 400, "分类不存在");
        if (zhaoItem.zhaoVenueId != null && zhaoItem.zhaoVenueId.isBlank()) zhaoItem.zhaoVenueId = null;
        zhaoRequire(zhaoItem.zhaoVenueId == null || zhaoCatalog.zhaoVenues.selectById(zhaoItem.zhaoVenueId) != null, 400, "关联场馆不存在");
        zhaoRequire(!Boolean.TRUE.equals(zhaoItem.zhaoSaleEnabled) || zhaoItem.zhaoDate != null, 400, "开放预约前须填写实际活动日期");
        zhaoRequire(!Boolean.TRUE.equals(zhaoItem.zhaoSaleEnabled) || Boolean.TRUE.equals(zhaoItem.zhaoPriceKnown), 400, "价格未核实的内容不能开放预约");
        zhaoFiles.zhaoCheck(zhaoItem.zhaoImage);
    }
    @Operation(summary = "新增有来源信息的演出内容")
    @PostMapping("/events") @Transactional public zhaoResult zhaoAddEvent(@Valid @RequestBody zhaoEvent zhaoItem) { zhaoEventCheck(zhaoItem); zhaoItem.zhaoCreatedAt = LocalDateTime.now(); return zhaoSave(zhaoCatalog.zhaoEvents, zhaoItem, null); }
    private void zhaoVideoCheck(zhaoVideo zhaoItem) {
        zhaoFiles.zhaoCheck(zhaoItem.zhaoPoster);
        zhaoRequire(java.nio.file.Files.isRegularFile(java.nio.file.Path.of(zhaoRoot, "assests", "videos", zhaoItem.zhaoFilename)), 400, "本地视频文件不存在");
    }
    @Operation(summary = "新增具有来源与授权的本地视频")
    @PostMapping("/videos") @Transactional public zhaoResult zhaoAddVideo(@Valid @RequestBody zhaoVideo zhaoItem) { zhaoVideoCheck(zhaoItem); return zhaoSave(zhaoVideos, zhaoItem, null); }
    @Operation(summary = "编辑本地视频资料")
    @PutMapping("/videos/{zhaoId}") @Transactional public zhaoResult zhaoEditVideo(@PathVariable String zhaoId, @Valid @RequestBody zhaoVideo zhaoItem) { zhaoVideoCheck(zhaoItem); return zhaoSave(zhaoVideos, zhaoItem, zhaoId); }
    @Operation(summary = "新增独立课程订单样例，不写入真实订单")
    @PostMapping("/sample-orders") @Transactional public zhaoResult zhaoAddSampleOrder(@Valid @RequestBody zhaoSampleOrder zhaoItem) { return zhaoSave(zhaoSampleOrders, zhaoItem, null); }
    @Operation(summary = "编辑独立课程订单样例")
    @PutMapping("/sample-orders/{zhaoId}") @Transactional public zhaoResult zhaoEditSampleOrder(@PathVariable String zhaoId, @Valid @RequestBody zhaoSampleOrder zhaoItem) {
        zhaoRequire(zhaoItem.zhaoStatus.equals("completed") || zhaoSampleReviews.selectCount(new QueryWrapper<zhaoSampleReview>().eq("zhao_order_id", zhaoId)) == 0, 409, "已有样例评价的样例订单须保持已完成");
        return zhaoSave(zhaoSampleOrders, zhaoItem, zhaoId);
    }
    private void zhaoSampleReviewCheck(zhaoSampleReview zhaoItem) {
        zhaoSampleOrder zhaoOrder = zhaoSampleOrders.selectById(zhaoItem.zhaoOrderId);
        zhaoRequire(zhaoOrder != null && zhaoOrder.zhaoStatus.equals("completed"), 400, "样例评价须关联已完成的样例订单，不得关联真实订单");
    }
    @Operation(summary = "新增明确标记的课程评价样例")
    @PostMapping("/sample-reviews") @Transactional public zhaoResult zhaoAddSampleReview(@Valid @RequestBody zhaoSampleReview zhaoItem) { zhaoSampleReviewCheck(zhaoItem); return zhaoSave(zhaoSampleReviews, zhaoItem, null); }
    @Operation(summary = "编辑课程评价样例")
    @PutMapping("/sample-reviews/{zhaoId}") @Transactional public zhaoResult zhaoEditSampleReview(@PathVariable String zhaoId, @Valid @RequestBody zhaoSampleReview zhaoItem) { zhaoSampleReviewCheck(zhaoItem); return zhaoSave(zhaoSampleReviews, zhaoItem, zhaoId); }
    @Operation(summary = "编辑内容，按行锁与订单名额操作互斥")
    @PutMapping("/events/{zhaoId}") @Transactional public zhaoResult zhaoEditEvent(@PathVariable String zhaoId, @Valid @RequestBody zhaoEvent zhaoItem) {
        zhaoRequire(zhaoCatalog.zhaoEvents.zhaoLock(zhaoId) != null, 404, "内容不存在"); zhaoEventCheck(zhaoItem);
        zhaoCatalog.zhaoEvents.update(null, new UpdateWrapper<zhaoEvent>().eq("zhao_id", zhaoId).set("zhao_venue_id", zhaoItem.zhaoVenueId).set("zhao_date", zhaoItem.zhaoDate));
        return zhaoSave(zhaoCatalog.zhaoEvents, zhaoItem, zhaoId);
    }
    @Operation(summary = "新增分类")
    @PostMapping("/categories") @Transactional public zhaoResult zhaoAddCategory(@Valid @RequestBody zhaoCategory zhaoItem) { return zhaoSave(zhaoCatalog.zhaoCategories, zhaoItem, null); }
    @Operation(summary = "编辑分类并清除Redis缓存")
    @PutMapping("/categories/{zhaoId}") @Transactional public zhaoResult zhaoEditCategory(@PathVariable String zhaoId, @Valid @RequestBody zhaoCategory zhaoItem) { return zhaoSave(zhaoCatalog.zhaoCategories, zhaoItem, zhaoId); }
    @Operation(summary = "新增有来源的真实场馆")
    @PostMapping("/venues") @Transactional public zhaoResult zhaoAddVenue(@Valid @RequestBody zhaoVenue zhaoItem) { return zhaoSave(zhaoCatalog.zhaoVenues, zhaoItem, null); }
    @Operation(summary = "编辑场馆")
    @PutMapping("/venues/{zhaoId}") @Transactional public zhaoResult zhaoEditVenue(@PathVariable String zhaoId, @Valid @RequestBody zhaoVenue zhaoItem) { return zhaoSave(zhaoCatalog.zhaoVenues, zhaoItem, zhaoId); }
    private void zhaoBannerCheck(zhaoBanner zhaoItem) { zhaoFiles.zhaoCheck(zhaoItem.zhaoImage); zhaoCatalog.zhaoEvent(zhaoItem.zhaoEventId); }
    @Operation(summary = "新增轮播图")
    @PostMapping("/banners") @Transactional public zhaoResult zhaoAddBanner(@Valid @RequestBody zhaoBanner zhaoItem) { zhaoBannerCheck(zhaoItem); return zhaoSave(zhaoCatalog.zhaoBanners, zhaoItem, null); }
    @Operation(summary = "编辑轮播图")
    @PutMapping("/banners/{zhaoId}") @Transactional public zhaoResult zhaoEditBanner(@PathVariable String zhaoId, @Valid @RequestBody zhaoBanner zhaoItem) { zhaoBannerCheck(zhaoItem); return zhaoSave(zhaoCatalog.zhaoBanners, zhaoItem, zhaoId); }
    private zhaoResult zhaoUserSave(String zhaoId, zhaoUserEdit zhaoBody, HttpServletRequest zhaoRequest) {
        zhaoUser zhaoUser = zhaoId == null ? new zhaoUser() : zhaoUsers.selectById(zhaoId); zhaoRequire(zhaoUser != null, 404, "用户不存在");
        zhaoRequire(!Objects.equals(zhaoSecurity.zhaoAdmin(zhaoRequest).zhaoId, zhaoId) || (zhaoBody.zhaoActive() && zhaoBody.zhaoRole().equals("admin")), 409, "不能禁用或降级当前管理员");
        if (zhaoBody.zhaoPassword() != null && !zhaoBody.zhaoPassword().isBlank()) {
            zhaoRequire(zhaoBody.zhaoPassword().matches("(?=.{8,72}$)(?=.*[A-Za-z])(?=.*[0-9])[\\x21-\\x7e]+"), 400, "密码须8-72位且包含字母和数字");
            zhaoUser.zhaoPasswordHash = zhaoPasswords.encode(zhaoBody.zhaoPassword());
        } else zhaoRequire(zhaoId != null, 400, "新用户必须设置密码");
        zhaoUser.zhaoUsername = zhaoBody.zhaoUsername(); zhaoUser.zhaoEmail = zhaoBody.zhaoEmail(); zhaoUser.zhaoDisplayName = zhaoBody.zhaoDisplayName(); zhaoUser.zhaoRole = zhaoBody.zhaoRole(); zhaoUser.zhaoActive = zhaoBody.zhaoActive();
        if (zhaoId == null) zhaoUser.zhaoCreatedAt = LocalDateTime.now();
        return zhaoSave(zhaoUsers, zhaoUser, zhaoId);
    }
    @Operation(summary = "管理员新增用户，BCrypt密码存储")
    @PostMapping("/users") @Transactional public zhaoResult zhaoAddUser(@Valid @RequestBody zhaoUserEdit zhaoBody, HttpServletRequest zhaoRequest) { return zhaoUserSave(null, zhaoBody, zhaoRequest); }
    @Operation(summary = "编辑用户及角色状态")
    @PutMapping("/users/{zhaoId}") @Transactional public zhaoResult zhaoEditUser(@PathVariable String zhaoId, @Valid @RequestBody zhaoUserEdit zhaoBody, HttpServletRequest zhaoRequest) { return zhaoUserSave(zhaoId, zhaoBody, zhaoRequest); }
    @Operation(summary = "删除可删除实体，引用约束保护业务数据")
    @DeleteMapping("/{zhaoEntity}/{zhaoId}") @Transactional public zhaoResult zhaoDelete(@PathVariable String zhaoEntity, @PathVariable String zhaoId, HttpServletRequest zhaoRequest) {
        zhaoRequire(!zhaoEntity.equals("orders"), 409, "订单采用取消状态保留审计记录，不能物理删除");
        zhaoRequire(!zhaoEntity.equals("users") || !zhaoSecurity.zhaoAdmin(zhaoRequest).zhaoId.equals(zhaoId), 409, "不能删除当前管理员");
        zhaoRequire(zhaoMapper(zhaoEntity).deleteById(zhaoId) == 1, 404, "记录不存在"); zhaoCatalog.zhaoEvict(); return zhaoResult.zhaoOk(Map.of("zhaoDeleted", true));
    }
    @Operation(summary = "确认、完成或取消真实预约订单")
    @PutMapping("/orders/{zhaoId}/status") public zhaoResult zhaoOrderStatus(@PathVariable String zhaoId, @Valid @RequestBody zhaoOrderStatus zhaoBody, HttpServletRequest zhaoRequest) { return zhaoResult.zhaoOk(zhaoOrderService.zhaoChange(zhaoId, zhaoSecurity.zhaoAdmin(zhaoRequest).zhaoId, true, zhaoBody.zhaoStatus())); }
    @Operation(summary = "表单分类、场馆、内容和本地图片选项")
    @GetMapping("/options") public zhaoResult zhaoOptions() throws IOException {
        return zhaoResult.zhaoOk(Map.of("zhaoCategories", zhaoCatalog.zhaoCategories.selectList(null), "zhaoVenues", zhaoCatalog.zhaoVenues.selectList(null),
            "zhaoEvents", zhaoCatalog.zhaoEvents.selectList(null).stream().map(zhaoEvent -> Map.of("zhaoId", zhaoEvent.zhaoId, "zhaoName", zhaoEvent.zhaoTitle)).toList(), "zhaoImages", zhaoFiles.zhaoImages()));
    }
    @Operation(summary = "上传图片：内容校验、重编码、UUID命名")
    @PostMapping(value = "/files", consumes = "multipart/form-data") public zhaoResult zhaoUpload(@RequestPart("zhaoFile") MultipartFile zhaoFile, HttpServletRequest zhaoRequest) throws IOException { return zhaoResult.zhaoOk(zhaoFiles.zhaoUpload(zhaoFile, zhaoSecurity.zhaoAdmin(zhaoRequest).zhaoId)); }
    @Operation(summary = "数据库聚合统计，驱动前台仪表盘")
    @GetMapping("/stat/overview") public zhaoResult zhaoStats() {
        List<Map<String,Object>> zhaoCategories = zhaoCatalog.zhaoCategories.selectList(new QueryWrapper<zhaoCategory>().orderByAsc("zhao_sort")).stream().map(zhaoCategory -> {
            Map<String,Object> zhaoCount = new LinkedHashMap<>(); zhaoCount.put("zhaoId", zhaoCategory.zhaoId); zhaoCount.put("zhaoName", zhaoCategory.zhaoName);
            zhaoCount.put("zhaoCount", zhaoCatalog.zhaoEvents.selectCount(new QueryWrapper<zhaoEvent>().eq("zhao_category", zhaoCategory.zhaoId))); return zhaoCount;
        }).toList();
        return zhaoResult.zhaoOk(Map.of("zhaoTotals", Map.of("zhaoEvents", zhaoCatalog.zhaoEvents.selectCount(null), "zhaoCategories", zhaoCatalog.zhaoCategories.selectCount(null), "zhaoUsers", zhaoUsers.selectCount(null), "zhaoVenues", zhaoCatalog.zhaoVenues.selectCount(null), "zhaoOrders", zhaoOrders.selectCount(null), "zhaoReviews", zhaoReviews.selectCount(null)), "zhaoCategories", zhaoCategories));
    }
}
