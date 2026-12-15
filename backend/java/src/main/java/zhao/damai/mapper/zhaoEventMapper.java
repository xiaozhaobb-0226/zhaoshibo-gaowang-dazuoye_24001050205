// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
package zhao.damai.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import zhao.damai.model.zhaoEntities.zhaoEvent;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Param;

public interface zhaoEventMapper extends BaseMapper<zhaoEvent> {
    @Select("SELECT * FROM zhao_events WHERE zhao_id = #{zhaoId} FOR UPDATE")
    zhaoEvent zhaoLock(@Param("zhaoId") String zhaoId);
}
