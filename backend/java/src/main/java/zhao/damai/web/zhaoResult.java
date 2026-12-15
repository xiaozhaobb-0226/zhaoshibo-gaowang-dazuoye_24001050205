// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
package zhao.damai.web;

public record zhaoResult(int code, String message, Object data) {
    public static zhaoResult zhaoOk(Object zhaoData) { return new zhaoResult(0, "ok", zhaoData); }
}
