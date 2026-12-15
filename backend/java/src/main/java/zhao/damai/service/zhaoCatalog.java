// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
package zhao.damai.service;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.*;
import zhao.damai.mapper.*;
import zhao.damai.model.zhaoEntities.*;
import java.time.Duration;
import java.util.*;
import static zhao.damai.web.zhaoFailure.zhaoRequire;

@Service
public class zhaoCatalog {
    public final zhaoEventMapper zhaoEvents;
    public final zhaoCategoryMapper zhaoCategories;
    public final zhaoVenueMapper zhaoVenues;
    public final zhaoBannerMapper zhaoBanners;
    private final StringRedisTemplate zhaoRedis;
    private final ObjectMapper zhaoJson;
    public zhaoCatalog(zhaoEventMapper zhaoEvents, zhaoCategoryMapper zhaoCategories, zhaoVenueMapper zhaoVenues, zhaoBannerMapper zhaoBanners, StringRedisTemplate zhaoRedis, ObjectMapper zhaoJson) {
        this.zhaoEvents = zhaoEvents; this.zhaoCategories = zhaoCategories; this.zhaoVenues = zhaoVenues; this.zhaoBanners = zhaoBanners; this.zhaoRedis = zhaoRedis; this.zhaoJson = zhaoJson;
    }
    public static int zhaoNumber(Map<String,String> zhaoParams, String zhaoKey, int zhaoDefault, int zhaoMax) {
        String zhaoValue = zhaoParams.get(zhaoKey);
        if (zhaoValue == null) return zhaoDefault;
        zhaoRequire(zhaoValue.matches("[1-9][0-9]{0,6}"), 400, zhaoKey + "必须为正整数");
        int zhaoNumber = Integer.parseInt(zhaoValue);
        zhaoRequire(zhaoNumber <= zhaoMax, 400, zhaoKey + "超过范围");
        return zhaoNumber;
    }
    public static String zhaoText(Map<String,String> zhaoParams, String zhaoKey) {
        String zhaoText = zhaoParams.getOrDefault(zhaoKey, "").trim();
        zhaoRequire(zhaoText.length() <= 60, 400, "筛选参数过长");
        return zhaoText;
    }
    public static <T> Map<String,Object> zhaoPage(BaseMapper<T> zhaoMapper, QueryWrapper<T> zhaoQuery, Map<String,String> zhaoParams) {
        int zhaoPage = zhaoNumber(zhaoParams, "page", 1, 1000000), zhaoSize = zhaoNumber(zhaoParams, "size", 6, 50);
        Page<T> zhaoResult = zhaoMapper.selectPage(new Page<>(zhaoPage, zhaoSize), zhaoQuery);
        return Map.of("zhaoList", zhaoResult.getRecords(), "zhaoTotal", zhaoResult.getTotal(), "zhaoPage", zhaoPage, "zhaoSize", zhaoSize);
    }
    public Map<String,Object> zhaoEvents(Map<String,String> zhaoParams) {
        QueryWrapper<zhaoEvent> zhaoQuery = new QueryWrapper<>();
        String zhaoKind = zhaoParams.getOrDefault("kind", "event");
        zhaoRequire(Set.of("event", "movie", "all").contains(zhaoKind), 400, "内容类型无效");
        if (!zhaoKind.equals("all")) zhaoQuery.eq("zhao_kind", zhaoKind);
        for (String zhaoKey : List.of("category", "city", "venue")) {
            String zhaoValue = zhaoText(zhaoParams, zhaoKey);
            if (!zhaoValue.isEmpty()) zhaoQuery.eq(zhaoKey.equals("venue") ? "zhao_venue_id" : "zhao_" + zhaoKey, zhaoValue);
        }
        String zhaoKeyword = zhaoText(zhaoParams, "kw");
        if (!zhaoKeyword.isEmpty()) zhaoQuery.and(zhaoPart -> zhaoPart.like("zhao_title", zhaoKeyword).or().like("zhao_description", zhaoKeyword).or().like("zhao_city", zhaoKeyword));
        java.math.BigDecimal zhaoMin = null, zhaoMax = null;
        for (String zhaoPrice : List.of("minPrice", "maxPrice")) if (zhaoParams.containsKey(zhaoPrice)) {
            String zhaoValue = zhaoParams.get(zhaoPrice);
            zhaoRequire(zhaoValue.matches("[0-9]{1,7}(\\.[0-9]{1,2})?"), 400, "价格筛选无效");
            java.math.BigDecimal zhaoAmount = new java.math.BigDecimal(zhaoValue);
            zhaoRequire(zhaoAmount.compareTo(new java.math.BigDecimal("1000000")) <= 0, 400, "价格超出范围");
            if (zhaoPrice.equals("minPrice")) { zhaoMin = zhaoAmount; zhaoQuery.ge("zhao_price", zhaoAmount); }
            else { zhaoMax = zhaoAmount; zhaoQuery.le("zhao_price", zhaoAmount); }
        }
        zhaoRequire(zhaoMin == null || zhaoMax == null || zhaoMin.compareTo(zhaoMax) <= 0, 400, "最低价不能高于最高价");
        if (zhaoMin != null || zhaoMax != null || zhaoParams.getOrDefault("sort", "").equals("price")) zhaoQuery.eq("zhao_price_known", true);
        String zhaoSort = zhaoParams.getOrDefault("sort", "recommended");
        zhaoRequire(Set.of("recommended", "price", "date").contains(zhaoSort), 400, "排序参数无效");
        if (zhaoSort.equals("price")) zhaoQuery.orderByAsc("zhao_price");
        if (zhaoSort.equals("date")) zhaoQuery.orderByAsc("zhao_date");
        zhaoQuery.orderByDesc("zhao_created_at").orderByAsc("zhao_id");
        return zhaoPage(zhaoEvents, zhaoQuery, zhaoParams);
    }
    public Object zhaoCategories() {
        String zhaoCached = zhaoRedis.opsForValue().get("zhao:web:categories");
        if (zhaoCached != null) try { return zhaoJson.readValue(zhaoCached, List.class); } catch (Exception zhaoError) { zhaoRedis.delete("zhao:web:categories"); }
        List<zhaoCategory> zhaoList = zhaoCategories.selectList(new QueryWrapper<zhaoCategory>().orderByAsc("zhao_sort", "zhao_id"));
        try { zhaoRedis.opsForValue().set("zhao:web:categories", zhaoJson.writeValueAsString(zhaoList), Duration.ofSeconds(60)); }
        catch (com.fasterxml.jackson.core.JsonProcessingException zhaoError) { throw new IllegalStateException("分类序列化失败"); }
        return zhaoList;
    }
    public void zhaoEvict() {
        if (TransactionSynchronizationManager.isSynchronizationActive()) TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override public void afterCommit() { zhaoRedis.delete("zhao:web:categories"); }
        });
        else zhaoRedis.delete("zhao:web:categories");
    }
    public zhaoEvent zhaoEvent(String zhaoId) {
        zhaoEvent zhaoEvent = zhaoEvents.selectById(zhaoId);
        zhaoRequire(zhaoEvent != null, 404, "内容不存在");
        return zhaoEvent;
    }
    public Map<String,Object> zhaoHome() {
        List<zhaoEvent> zhaoAll = zhaoEvents.selectList(new QueryWrapper<zhaoEvent>().orderByDesc("zhao_created_at").last("LIMIT 100"));
        List<String> zhaoCities = zhaoAll.stream().map(zhaoEvent -> zhaoEvent.zhaoCity).filter(zhaoCity -> !zhaoCity.isBlank()).distinct().toList();
        Map<String,String> zhaoCategoryIds = new LinkedHashMap<>();
        zhaoCategories.selectList(null).forEach(zhaoCategory -> zhaoCategoryIds.put(zhaoCategory.zhaoName, zhaoCategory.zhaoId));
        return Map.of("zhaoPlatform", "java", "zhaoEvents", zhaoAll.stream().filter(zhaoEvent -> zhaoEvent.zhaoKind.equals("event")).toList(),
            "zhaoMovies", zhaoAll.stream().filter(zhaoEvent -> zhaoEvent.zhaoKind.equals("movie")).toList(), "zhaoCities", zhaoCities.isEmpty() ? List.of("大连") : zhaoCities,
            "zhaoCategoryIds", zhaoCategoryIds, "zhaoPromotions", Map.of("zhaoTicketId", "", "zhaoSaleId", ""),
            "zhaoBanners", zhaoBanners.selectList(new QueryWrapper<zhaoBanner>().eq("zhao_active", true).orderByAsc("zhao_sort", "zhao_id")));
    }
}
