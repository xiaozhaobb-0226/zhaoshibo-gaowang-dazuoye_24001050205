// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
package zhao.damai.security;

public final class zhaoAccess {
    private zhaoAccess() {}
    public static boolean zhaoNeedsUser(String zhaoPath, String zhaoMethod) {
        return zhaoPath.equals("/api/me") || zhaoPath.startsWith("/api/me/")
            || zhaoPath.equals("/api/auth/logout") || zhaoPath.equals("/api/orders") || zhaoPath.startsWith("/api/orders/")
            || (zhaoPath.equals("/api/reviews") && !zhaoMethod.equals("GET") && !zhaoMethod.equals("HEAD"));
    }
}
