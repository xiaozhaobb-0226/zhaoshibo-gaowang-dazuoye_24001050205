// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
package zhao.damai.web;

public class zhaoFailure extends RuntimeException {
    public final int zhaoStatus;
    public zhaoFailure(int zhaoStatus, String zhaoMessage) {
        super(zhaoMessage);
        this.zhaoStatus = zhaoStatus;
    }
    public static void zhaoRequire(boolean zhaoCondition, int zhaoStatus, String zhaoMessage) {
        if (!zhaoCondition) throw new zhaoFailure(zhaoStatus, zhaoMessage);
    }
}
