// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
package zhao.damai.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import zhao.damai.model.zhaoEntities.zhaoUser;

public interface zhaoUserMapper extends BaseMapper<zhaoUser> {
    @org.apache.ibatis.annotations.Select("SELECT * FROM zhao_users WHERE zhao_id = #{zhaoId} FOR UPDATE")
    zhaoUser zhaoLock(@org.apache.ibatis.annotations.Param("zhaoId") String zhaoId);
}
