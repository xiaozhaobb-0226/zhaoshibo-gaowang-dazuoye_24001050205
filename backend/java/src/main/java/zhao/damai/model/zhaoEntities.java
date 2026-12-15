// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
package zhao.damai.model;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public final class zhaoEntities {
    @TableName("zhao_videos")
    public static class zhaoVideo extends zhaoRecord {
        @NotBlank @Size(max = 200) public String zhaoTitle;
        @NotBlank @Size(max = 4000) public String zhaoDescription;
        @NotBlank @Pattern(regexp = "zhao-[a-z0-9-]+\\.mp4") public String zhaoFilename;
        @NotBlank @Pattern(regexp = "zhao-[a-z0-9-]+\\.(jpg|png|webp)") public String zhaoPoster;
        @NotBlank @Size(max = 1000) @Pattern(regexp = "https://[^\\s]+") public String zhaoSourceUrl;
        @NotBlank @Size(max = 200) public String zhaoCreator;
        @NotBlank @Size(max = 200) public String zhaoLicense;
        @NotBlank @Size(max = 1000) @Pattern(regexp = "https://[^\\s]+") public String zhaoLicenseUrl;
        @NotNull public Boolean zhaoActive = true;
        @NotNull @Min(0) @Max(10000) public Integer zhaoSort = 0;
    }
    @TableName("zhao_sample_orders")
    public static class zhaoSampleOrder extends zhaoRecord {
        @NotBlank @Size(max = 200) public String zhaoTitle;
        @NotBlank @Size(max = 60) public String zhaoParticipant;
        @NotNull @Min(1) @Max(6) public Integer zhaoQuantity;
        @NotNull @DecimalMin("0") @DecimalMax("1000000") @Digits(integer = 7, fraction = 2) public BigDecimal zhaoUnitPrice;
        @NotBlank @Pattern(regexp = "submitted|confirmed|completed|cancelled") public String zhaoStatus;
        @NotBlank @Size(max = 500) public String zhaoNote;
        @com.fasterxml.jackson.annotation.JsonProperty(value = "zhaoSample", access = com.fasterxml.jackson.annotation.JsonProperty.Access.READ_ONLY)
        public boolean zhaoSample() { return true; }
    }
    @TableName("zhao_sample_reviews")
    public static class zhaoSampleReview extends zhaoRecord {
        @NotBlank @Size(max = 64) public String zhaoOrderId;
        @NotNull @Min(1) @Max(5) public Integer zhaoRating;
        @NotBlank @Size(min = 2, max = 1000) public String zhaoContent;
        @com.fasterxml.jackson.annotation.JsonProperty(value = "zhaoSample", access = com.fasterxml.jackson.annotation.JsonProperty.Access.READ_ONLY)
        public boolean zhaoSample() { return true; }
    }
    public static class zhaoRecord {
        @TableId(type = IdType.ASSIGN_UUID)
        @Pattern(regexp = "[a-zA-Z0-9_-]{1,64}")
        public String zhaoId;
    }
    @TableName("zhao_users")
    public static class zhaoUser extends zhaoRecord {
        public String zhaoUsername;
        public String zhaoEmail;
        public String zhaoDisplayName;
        @JsonIgnore public String zhaoPasswordHash;
        public String zhaoRole = "user";
        public Boolean zhaoActive = true;
        public LocalDateTime zhaoCreatedAt;
    }
    @TableName("zhao_categories")
    public static class zhaoCategory extends zhaoRecord {
        @NotBlank @Size(max = 40) public String zhaoName;
        @NotNull @Min(0) @Max(10000) public Integer zhaoSort = 0;
    }
    @TableName("zhao_venues")
    public static class zhaoVenue extends zhaoRecord {
        @NotBlank @Pattern(regexp = "cinema|venue") public String zhaoType = "venue";
        @NotBlank @Size(max = 150) public String zhaoName;
        @NotBlank @Size(max = 40) public String zhaoCity;
        @Size(max = 40) public String zhaoDistrict = "";
        @Size(max = 40) public String zhaoBrand = "";
        @NotNull @Size(max = 300) public String zhaoAddress = "";
        @Size(max = 100) public String zhaoHours = "";
        @NotBlank @Size(max = 4000) public String zhaoDescription;
        @NotBlank @Size(max = 1000) @Pattern(regexp = "https://[^\\s]+") public String zhaoSourceUrl;
    }
    @TableName("zhao_events")
    public static class zhaoEvent extends zhaoRecord {
        @NotBlank @Size(max = 64) public String zhaoCategory;
        @Size(max = 64) public String zhaoVenueId;
        @NotBlank @Pattern(regexp = "event|movie") public String zhaoKind = "event";
        @NotBlank @Size(min = 2, max = 200) public String zhaoTitle;
        @NotBlank @Size(max = 30) public String zhaoTag;
        @NotBlank @Size(max = 150) public String zhaoImage;
        @NotNull @DecimalMin("0") @DecimalMax("1000000") @Digits(integer = 7, fraction = 2) public BigDecimal zhaoPrice = BigDecimal.ZERO;
        @NotNull public Boolean zhaoPriceKnown = true;
        @Size(max = 40) public String zhaoCity = "";
        @Size(max = 150) public String zhaoVenue = "";
        public LocalDate zhaoDate;
        @Size(max = 200) public String zhaoSchedule = "";
        @NotBlank @Size(max = 8000) public String zhaoDescription;
        @Size(max = 30) public String zhaoBadge = "";
        @NotNull @Min(0) @Max(1000000) public Integer zhaoStock = 0;
        @NotNull public Boolean zhaoSaleEnabled = false;
        @NotBlank @Size(max = 1000) @Pattern(regexp = "https://[^\\s]+") public String zhaoSourceUrl;
        @Size(max = 1000) @Pattern(regexp = "^$|https://[^\\s]+") public String zhaoOfficialUrl = "";
        @NotBlank @Size(max = 500) public String zhaoSourceNote;
        @JsonIgnore public LocalDateTime zhaoCreatedAt;
    }
    @TableName("zhao_banners")
    public static class zhaoBanner extends zhaoRecord {
        @NotBlank @Size(max = 100) public String zhaoTitle;
        @NotBlank @Size(max = 150) public String zhaoImage;
        @NotBlank @Size(max = 64) public String zhaoEventId;
        @NotNull @Min(0) @Max(10000) public Integer zhaoSort = 0;
        @NotNull public Boolean zhaoActive = true;
    }
    @TableName("zhao_orders")
    public static class zhaoOrder extends zhaoRecord {
        public String zhaoUserId;
        public String zhaoEventId;
        public String zhaoTitle;
        public String zhaoImage;
        public Integer zhaoQuantity;
        public BigDecimal zhaoUnitPrice;
        public BigDecimal zhaoAmount;
        public String zhaoStatus;
        @JsonIgnore public String zhaoRequestKey;
        public String zhaoNote;
        public LocalDateTime zhaoCreatedAt;
        public LocalDateTime zhaoUpdatedAt;
    }
    @TableName("zhao_reviews")
    public static class zhaoReview extends zhaoRecord {
        public String zhaoOrderId;
        public String zhaoUserId;
        public String zhaoEventId;
        public Integer zhaoRating;
        public String zhaoContent;
        public LocalDateTime zhaoCreatedAt;
    }
    @TableName("zhao_favorites")
    public static class zhaoFavorite extends zhaoRecord {
        public String zhaoUserId;
        public String zhaoEventId;
    }
    @TableName("zhao_files")
    public static class zhaoFile extends zhaoRecord {
        public String zhaoUserId;
        public String zhaoFilename;
        public Long zhaoSize;
        public LocalDateTime zhaoCreatedAt;
    }
}
