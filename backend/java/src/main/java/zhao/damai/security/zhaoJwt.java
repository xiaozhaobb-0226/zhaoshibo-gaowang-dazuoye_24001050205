// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
package zhao.damai.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import javax.crypto.SecretKey;
import java.time.Instant;
import java.util.*;

@Component
public class zhaoJwt {
    private final SecretKey zhaoKey;
    public zhaoJwt(@Value("${zhao.jwt-secret}") String zhaoSecret) {
        try { zhaoKey = Keys.hmacShaKeyFor(Base64.getDecoder().decode(zhaoSecret)); }
        catch (Exception zhaoError) { throw new IllegalStateException("请先运行 scripts/zhao-setup-java.ps1 配置至少32字节的JWT密钥"); }
    }
    public String zhaoIssue(String zhaoUserId, String zhaoSessionId, Instant zhaoExpires) {
        return Jwts.builder().issuer("zhao-damai-web").subject(zhaoUserId).id(zhaoSessionId)
            .issuedAt(new Date()).expiration(Date.from(zhaoExpires)).signWith(zhaoKey).compact();
    }
    public Claims zhaoParse(String zhaoToken) {
        return Jwts.parser().verifyWith(zhaoKey).requireIssuer("zhao-damai-web").build().parseSignedClaims(zhaoToken).getPayload();
    }
}
