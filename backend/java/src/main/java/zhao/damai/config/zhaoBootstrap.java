// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
package zhao.damai.config;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import zhao.damai.mapper.zhaoUserMapper;
import zhao.damai.model.zhaoEntities.zhaoUser;
import java.time.LocalDateTime;

@Component
public class zhaoBootstrap implements ApplicationRunner {
    private final zhaoUserMapper zhaoUsers;
    private final BCryptPasswordEncoder zhaoPasswords;
    private final StringRedisTemplate zhaoRedis;
    @Value("${zhao.bootstrap.username:}") private String zhaoUsername;
    @Value("${zhao.bootstrap.password:}") private String zhaoPassword;
    public zhaoBootstrap(zhaoUserMapper zhaoUsers, BCryptPasswordEncoder zhaoPasswords, StringRedisTemplate zhaoRedis) { this.zhaoUsers = zhaoUsers; this.zhaoPasswords = zhaoPasswords; this.zhaoRedis = zhaoRedis; }
    @Override @Transactional public void run(ApplicationArguments zhaoArguments) {
        try (var zhaoConnection = zhaoRedis.getConnectionFactory().getConnection()) { zhaoConnection.ping(); }
        if (zhaoUsers.selectCount(new QueryWrapper<zhaoUser>().eq("zhao_role", "admin")) > 0) return;
        if (!zhaoUsername.matches("[A-Za-z][A-Za-z0-9_]{3,31}") || !zhaoPassword.matches("(?=.{8,72}$)(?=.*[A-Za-z])(?=.*[0-9])[\\x21-\\x7e]+"))
            throw new IllegalStateException("尚无管理员，请先运行本机初始化脚本配置管理员账号");
        zhaoUser zhaoUser = new zhaoUser();
        zhaoUser.zhaoUsername = zhaoUsername; zhaoUser.zhaoDisplayName = "项目管理员";
        zhaoUser.zhaoRole = "admin"; zhaoUser.zhaoPasswordHash = zhaoPasswords.encode(zhaoPassword); zhaoUser.zhaoCreatedAt = LocalDateTime.now();
        zhaoUsers.insert(zhaoUser);
    }
}
