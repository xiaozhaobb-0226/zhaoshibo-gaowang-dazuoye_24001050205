// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
package zhao.damai.model;

import jakarta.validation.constraints.*;

public final class zhaoRequests {
    public record zhaoProfileEdit(
        @NotBlank @Size(min = 2, max = 32) String zhaoDisplayName,
        @NotBlank @Email @Size(max = 100) String zhaoEmail,
        @NotBlank @Size(min = 8, max = 72) String zhaoCurrentPassword) {}
    public record zhaoPasswordChange(
        @NotBlank @Size(min = 8, max = 72) String zhaoCurrentPassword,
        @NotBlank @Pattern(regexp = "(?=.{8,72}$)(?=.*[A-Za-z])(?=.*[0-9])[\\x21-\\x7e]+") String zhaoNewPassword,
        @NotBlank @Size(min = 8, max = 72) String zhaoConfirmPassword) {}
    public record zhaoLogin(@NotBlank @Size(max = 32) String zhaoUsername,
                            @NotBlank @Size(min = 8, max = 72) String zhaoPassword) {}
    public record zhaoRegister(
        @NotBlank @Pattern(regexp = "[A-Za-z][A-Za-z0-9_]{3,31}") String zhaoUsername,
        @NotBlank @Pattern(regexp = "(?=.{8,72}$)(?=.*[A-Za-z])(?=.*[0-9])[\\x21-\\x7e]+") String zhaoPassword,
        @NotBlank @Email @Size(max = 100) String zhaoEmail,
        @NotBlank @Size(min = 2, max = 32) String zhaoDisplayName) {}
    public record zhaoUserEdit(
        @NotBlank @Pattern(regexp = "[A-Za-z][A-Za-z0-9_]{3,31}") String zhaoUsername,
        @Size(max = 72) String zhaoPassword,
        @NotBlank @Email @Size(max = 100) String zhaoEmail,
        @NotBlank @Size(min = 2, max = 32) String zhaoDisplayName,
        @NotBlank @Pattern(regexp = "user|admin") String zhaoRole,
        @NotNull Boolean zhaoActive) {}
    public record zhaoOrderCreate(@NotBlank @Size(max = 64) String zhaoEventId,
                                  @Min(1) @Max(6) int zhaoQuantity,
                                  @NotBlank @Pattern(regexp = "[a-zA-Z0-9_-]{16,64}") String zhaoRequestKey,
                                  @NotNull @Size(max = 500) String zhaoNote) {}
    public record zhaoOrderStatus(@NotBlank @Pattern(regexp = "confirmed|completed|cancelled") String zhaoStatus) {}
    public record zhaoReviewCreate(@NotBlank @Size(max = 64) String zhaoOrderId,
                                   @Min(1) @Max(5) int zhaoRating,
                                   @NotBlank @Size(min = 2, max = 1000) String zhaoContent) {}
    public record zhaoFavoriteCreate(@NotBlank @Size(max = 64) String zhaoEventId) {}
    public record zhaoAiHistory(@NotBlank @Pattern(regexp = "user|assistant") String zhaoRole,
                                @NotBlank @Size(max = 3000) String zhaoContent) {}
    public record zhaoAiMessage(@NotBlank @Size(max = 1000) String zhaoMessage,
                                @Size(max = 8) java.util.List<@NotNull @jakarta.validation.Valid zhaoAiHistory> zhaoHistory) {}
}
