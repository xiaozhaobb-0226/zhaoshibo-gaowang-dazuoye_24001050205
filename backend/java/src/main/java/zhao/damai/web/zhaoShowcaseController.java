// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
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
    public zhaoShowcaseController(zhaoVideoMapper zhaoVideos) {
        this.zhaoVideos = zhaoVideos;
    }
    @Operation(summary = "有来源及授权说明的本地真实演出影像")
    @GetMapping("/api/videos") public zhaoResult zhaoVideos(@RequestParam Map<String,String> zhaoParams) {
        return zhaoResult.zhaoOk(zhaoCatalog.zhaoPage(zhaoVideos, new QueryWrapper<zhaoVideo>().eq("zhao_active", true).orderByAsc("zhao_sort", "zhao_id"), zhaoParams));
    }
}
