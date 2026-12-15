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
        zhaoUser.zhaoUsername = zhaoBody.zhaoUsername(); zhaoUser.zhaoEmail = zhaoBody.zhaoEmail().trim(); zhaoUser.zhaoDisplayName = zhaoBody.zhaoDisplayName().trim();
        zhaoRequire(zhaoUser.zhaoDisplayName.length() >= 2, 400, "昵称至少2个字符");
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
    private zhaoUser zhaoAccount(HttpServletRequest zhaoRequest, String zhaoCurrentPassword) {
        zhaoUser zhaoSessionUser = zhaoSecurity.zhaoUser(zhaoRequest);
        zhaoSecurity.zhaoLimit("account:" + zhaoSessionUser.zhaoId, 20, 900);
        zhaoUser zhaoUser = zhaoUsers.zhaoLock(zhaoSessionUser.zhaoId);
        zhaoRequire(zhaoUser != null && Boolean.TRUE.equals(zhaoUser.zhaoActive), 401, "账号不可用");
        zhaoRequire(zhaoSecurity.zhaoFingerprint(zhaoUser).equals(zhaoSecurity.zhaoFingerprint(zhaoSessionUser)), 401, "账号已更新，请重新登录");
        zhaoRequire(zhaoPasswords.matches(zhaoCurrentPassword, zhaoUser.zhaoPasswordHash), 403, "当前密码不正确，资料未修改");
        return zhaoUser;
    }
    @Operation(summary = "修改本人昵称和联系邮箱，验证当前密码；不代表邮箱已验证")
    @io.swagger.v3.oas.annotations.security.SecurityRequirement(name = "zhaoBearer")
    @PutMapping("/api/me/profile") @Transactional
    public zhaoResult zhaoProfile(@Valid @RequestBody zhaoProfileEdit zhaoBody, HttpServletRequest zhaoRequest) {
        zhaoUser zhaoUser = zhaoAccount(zhaoRequest, zhaoBody.zhaoCurrentPassword());
        String zhaoDisplayName = zhaoBody.zhaoDisplayName().trim(); zhaoRequire(zhaoDisplayName.length() >= 2, 400, "昵称至少2个字符");
        zhaoUser.zhaoDisplayName = zhaoDisplayName; zhaoUser.zhaoEmail = zhaoBody.zhaoEmail().trim();
        zhaoUsers.updateById(zhaoUser); return zhaoResult.zhaoOk(zhaoUsers.selectById(zhaoUser.zhaoId));
    }
    @Operation(summary = "验证旧密码修改本人密码，所有旧JWT因密码指纹变化失效")
    @io.swagger.v3.oas.annotations.security.SecurityRequirement(name = "zhaoBearer")
    @PutMapping("/api/me/password") @Transactional
    public zhaoResult zhaoPassword(@Valid @RequestBody zhaoPasswordChange zhaoBody, HttpServletRequest zhaoRequest) {
        zhaoUser zhaoUser = zhaoAccount(zhaoRequest, zhaoBody.zhaoCurrentPassword());
        zhaoRequire(zhaoBody.zhaoNewPassword().equals(zhaoBody.zhaoConfirmPassword()), 400, "两次输入的新密码不一致");
        zhaoRequire(!zhaoPasswords.matches(zhaoBody.zhaoNewPassword(), zhaoUser.zhaoPasswordHash), 400, "新密码不能与当前密码相同");
        zhaoUser.zhaoPasswordHash = zhaoPasswords.encode(zhaoBody.zhaoNewPassword()); zhaoUsers.updateById(zhaoUser);
        return zhaoResult.zhaoOk(Map.of("zhaoPasswordChanged", true, "zhaoReloginRequired", true));
    }
}
