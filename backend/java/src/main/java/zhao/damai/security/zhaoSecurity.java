// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
package zhao.damai.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.stereotype.Service;
import zhao.damai.mapper.zhaoUserMapper;
import zhao.damai.model.zhaoEntities.zhaoUser;
import zhao.damai.web.zhaoFailure;
import java.util.List;
import static zhao.damai.web.zhaoFailure.zhaoRequire;

@Service
public class zhaoSecurity {
    private final zhaoJwt zhaoJwt;
    private final StringRedisTemplate zhaoRedis;
    private final zhaoUserMapper zhaoUsers;
    public zhaoSecurity(zhaoJwt zhaoJwt, StringRedisTemplate zhaoRedis, zhaoUserMapper zhaoUsers) {
        this.zhaoJwt = zhaoJwt; this.zhaoRedis = zhaoRedis; this.zhaoUsers = zhaoUsers;
    }
    public zhaoUser zhaoUser(HttpServletRequest zhaoRequest) {
        zhaoUser zhaoCached = (zhaoUser) zhaoRequest.getAttribute("zhaoUser");
        if (zhaoCached != null) return zhaoCached;
        String zhaoHeader = zhaoRequest.getHeader("Authorization");
        zhaoRequire(zhaoHeader != null && zhaoHeader.startsWith("Bearer ") && zhaoHeader.length() < 2048, 401, "请先登录");
        Claims zhaoClaims;
        try { zhaoClaims = zhaoJwt.zhaoParse(zhaoHeader.substring(7)); }
        catch (JwtException | IllegalArgumentException zhaoError) { throw new zhaoFailure(401, "登录已过期，请重新登录"); }
        String zhaoSession = zhaoRedis.opsForValue().get("zhao:web:session:" + zhaoClaims.getId());
        zhaoUser zhaoUser = zhaoUsers.selectById(zhaoClaims.getSubject());
        zhaoRequire(zhaoUser != null && Boolean.TRUE.equals(zhaoUser.zhaoActive), 401, "账号不可用");
        zhaoRequire(zhaoFingerprint(zhaoUser).equals(zhaoSession), 401, "会话已注销或账号已更新，请重新登录");
        zhaoRequest.setAttribute("zhaoUser", zhaoUser);
        zhaoRequest.setAttribute("zhaoSessionId", zhaoClaims.getId());
        return zhaoUser;
    }
    public zhaoUser zhaoAdmin(HttpServletRequest zhaoRequest) {
        zhaoUser zhaoUser = zhaoUser(zhaoRequest);
        zhaoRequire("admin".equals(zhaoUser.zhaoRole), 403, "需要管理员权限");
        return zhaoUser;
    }
    public void zhaoLimit(String zhaoKey, int zhaoMaximum, int zhaoSeconds) {
        String zhaoLua = "local zhaoCount=redis.call('INCR',KEYS[1]); if zhaoCount==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]); end; return zhaoCount";
        Long zhaoCount = zhaoRedis.execute(new DefaultRedisScript<>(zhaoLua, Long.class), List.of("zhao:web:limit:" + zhaoKey), String.valueOf(zhaoSeconds));
        zhaoRequire(zhaoCount != null && zhaoCount <= zhaoMaximum, 429, "请求过于频繁，请稍后重试");
    }
    public static String zhaoFingerprint(zhaoUser zhaoUser) {
        try {
            byte[] zhaoBytes = java.security.MessageDigest.getInstance("SHA-256").digest((zhaoUser.zhaoId + ":" + zhaoUser.zhaoPasswordHash + ":" + zhaoUser.zhaoRole).getBytes(java.nio.charset.StandardCharsets.UTF_8));
            return java.util.HexFormat.of().formatHex(zhaoBytes);
        } catch (java.security.NoSuchAlgorithmException zhaoError) { throw new IllegalStateException("SHA-256不可用"); }
    }
}
