// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
package zhao.damai.web;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import zhao.damai.mapper.zhaoUserMapper;
import zhao.damai.model.zhaoEntities.zhaoUser;
import zhao.damai.model.zhaoRequests.*;
import zhao.damai.security.*;
import java.time.*;
import java.util.*;
import static zhao.damai.web.zhaoFailure.zhaoRequire;

@RestController
public class zhaoAuthController {
    private final zhaoUserMapper zhaoUsers;
    private final BCryptPasswordEncoder zhaoPasswords;
    private final zhaoJwt zhaoJwt;
    private final zhaoSecurity zhaoSecurity;
    private final StringRedisTemplate zhaoRedis;
    private final String zhaoDummy;
    public zhaoAuthController(zhaoUserMapper zhaoUsers, BCryptPasswordEncoder zhaoPasswords, zhaoJwt zhaoJwt, zhaoSecurity zhaoSecurity, StringRedisTemplate zhaoRedis) {
        this.zhaoUsers = zhaoUsers; this.zhaoPasswords = zhaoPasswords; this.zhaoJwt = zhaoJwt; this.zhaoSecurity = zhaoSecurity; this.zhaoRedis = zhaoRedis; this.zhaoDummy = zhaoPasswords.encode(UUID.randomUUID().toString());
    }
    @Operation(summary = "注册普通用户")
    @PostMapping("/api/auth/register") @Transactional
    public zhaoResult zhaoRegister(@Valid @RequestBody zhaoRegister zhaoBody, HttpServletRequest zhaoRequest) {
        zhaoSecurity.zhaoLimit("auth:" + zhaoRequest.getRemoteAddr(), 40, 900);
        zhaoUser zhaoUser = new zhaoUser();
        zhaoUser.zhaoUsername = zhaoBody.zhaoUsername(); zhaoUser.zhaoEmail = zhaoBody.zhaoEmail(); zhaoUser.zhaoDisplayName = zhaoBody.zhaoDisplayName();
        zhaoUser.zhaoPasswordHash = zhaoPasswords.encode(zhaoBody.zhaoPassword()); zhaoUser.zhaoCreatedAt = LocalDateTime.now();
        zhaoUsers.insert(zhaoUser);
        return zhaoResult.zhaoOk(zhaoUser);
    }
    @Operation(summary = "登录并建立Redis会话，返回JWT")
    @PostMapping("/api/auth/login")
    public zhaoResult zhaoLogin(@Valid @RequestBody zhaoLogin zhaoBody, HttpServletRequest zhaoRequest) {
        zhaoSecurity.zhaoLimit("auth:" + zhaoRequest.getRemoteAddr(), 40, 900);
        zhaoUser zhaoUser = zhaoUsers.selectOne(new QueryWrapper<zhaoUser>().eq("zhao_username", zhaoBody.zhaoUsername()));
        boolean zhaoValid = zhaoPasswords.matches(zhaoBody.zhaoPassword(), zhaoUser == null ? zhaoDummy : zhaoUser.zhaoPasswordHash);
        zhaoRequire(zhaoUser != null && Boolean.TRUE.equals(zhaoUser.zhaoActive) && zhaoValid, 401, "用户名或密码错误");
        String zhaoSession = UUID.randomUUID().toString();
        Instant zhaoExpires = Instant.now().plus(Duration.ofHours(8));
        zhaoRedis.opsForValue().set("zhao:web:session:" + zhaoSession, zhaoSecurity.zhaoFingerprint(zhaoUser), Duration.ofHours(8));
        return zhaoResult.zhaoOk(Map.of("zhaoToken", zhaoJwt.zhaoIssue(zhaoUser.zhaoId, zhaoSession, zhaoExpires), "zhaoExpiresAt", zhaoExpires.toEpochMilli(), "zhaoUser", zhaoUser));
    }
    @Operation(summary = "注销当前JWT会话")
    @io.swagger.v3.oas.annotations.security.SecurityRequirement(name = "zhaoBearer")
    @PostMapping("/api/auth/logout")
    public zhaoResult zhaoLogout(HttpServletRequest zhaoRequest) {
        zhaoSecurity.zhaoUser(zhaoRequest); zhaoRedis.delete("zhao:web:session:" + zhaoRequest.getAttribute("zhaoSessionId"));
        return zhaoResult.zhaoOk(Map.of("zhaoLoggedOut", true));
    }
    @Operation(summary = "获取当前用户")
    @io.swagger.v3.oas.annotations.security.SecurityRequirement(name = "zhaoBearer")
    @GetMapping("/api/me")
    public zhaoResult zhaoMe(HttpServletRequest zhaoRequest) { return zhaoResult.zhaoOk(zhaoSecurity.zhaoUser(zhaoRequest)); }
}
