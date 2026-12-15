// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
package zhao.damai.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import zhao.damai.model.zhaoEntities.zhaoOrder;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Param;

public interface zhaoOrderMapper extends BaseMapper<zhaoOrder> {
    @Select("SELECT * FROM zhao_orders WHERE zhao_id = #{zhaoId} FOR UPDATE")
    zhaoOrder zhaoLock(@Param("zhaoId") String zhaoId);
}
