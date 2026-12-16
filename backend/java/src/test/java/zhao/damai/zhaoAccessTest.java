// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
package zhao.damai;

import org.junit.jupiter.api.Test;
import zhao.damai.security.zhaoAccess;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;

class zhaoAccessTest {
    @Test void zhaoPrivateRoutesRequireIdentityBeforeBodyValidation() {
        for (String zhaoPath : List.of("/api/me", "/api/me/profile", "/api/me/password", "/api/me/favorites", "/api/me/favorites/{zhaoId}", "/api/orders", "/api/orders/{zhaoId}", "/api/orders/{zhaoId}/cancel", "/api/auth/logout"))
            for (String zhaoMethod : List.of("GET", "POST", "PUT", "DELETE", "HEAD")) assertTrue(zhaoAccess.zhaoNeedsUser(zhaoPath, zhaoMethod));
        assertTrue(zhaoAccess.zhaoNeedsUser("/api/reviews", "POST"));
    }
    @Test void zhaoPublicRoutesAndPrefixLookalikesRemainPublic() {
        for (String zhaoPath : List.of("/api/system", "/api/auth/login", "/api/auth/register", "/api/home", "/api/events", "/api/mechanics", "/api/orders-public"))
            assertFalse(zhaoAccess.zhaoNeedsUser(zhaoPath, "GET"));
        assertFalse(zhaoAccess.zhaoNeedsUser("/api/reviews", "GET"));
        assertFalse(zhaoAccess.zhaoNeedsUser("/api/reviews", "HEAD"));
    }
}
