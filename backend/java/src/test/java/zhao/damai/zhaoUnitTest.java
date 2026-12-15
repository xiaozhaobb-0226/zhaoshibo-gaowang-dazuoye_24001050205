// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
package zhao.damai;

import io.jsonwebtoken.JwtException;
import jakarta.validation.Validation;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import zhao.damai.model.zhaoEntities.*;
import zhao.damai.model.zhaoRequests.*;
import zhao.damai.security.*;
import zhao.damai.service.zhaoCatalog;
import zhao.damai.service.zhaoFiles;
import zhao.damai.web.zhaoFailure;
import zhao.damai.web.zhaoErrors;
import java.time.Instant;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;

class zhaoUnitTest {
    @Test void zhaoFormalOpenApiExcludesOptionalExamples() {
        var zhaoPaths = new io.swagger.v3.oas.models.Paths();
        for (String zhaoPath : List.of("/api/events", "/api/examples/orders", "/api/examples/reviews", "/api/admin/sample-orders", "/api/admin/sample-reviews/{zhaoId}")) zhaoPaths.addPathItem(zhaoPath, new io.swagger.v3.oas.models.PathItem());
        var zhaoComponents = new io.swagger.v3.oas.models.Components();
        zhaoComponents.addSchemas("zhaoSampleOrder", new io.swagger.v3.oas.models.media.Schema<>());
        zhaoComponents.addSchemas("zhaoEvent", new io.swagger.v3.oas.models.media.Schema<>());
        var zhaoApi = new io.swagger.v3.oas.models.OpenAPI().paths(zhaoPaths).components(zhaoComponents);
        new zhao.damai.config.zhaoConfiguration(null, ".", "backend/java/storage/uploads").zhaoVisibleOperations().customise(zhaoApi);
        assertEquals(Set.of("/api/events"), zhaoApi.getPaths().keySet());
        assertEquals(Set.of("zhaoEvent"), zhaoApi.getComponents().getSchemas().keySet());
    }

    @Test void zhaoAccountEditRequiresPasswordAndValidContact() {
        try (var zhaoFactory = Validation.buildDefaultValidatorFactory()) {
            var zhaoValidator = zhaoFactory.getValidator();
            assertTrue(zhaoValidator.validate(new zhaoProfileEdit("我的昵称", "contact@example.org", "oldPass123")).isEmpty());
            assertFalse(zhaoValidator.validate(new zhaoProfileEdit("x", "bad", "")).isEmpty());
        }
    }
    @Test void zhaoPasswordChangeRequiresStrongPassword() {
        try (var zhaoFactory = Validation.buildDefaultValidatorFactory()) {
            var zhaoValidator = zhaoFactory.getValidator();
            assertTrue(zhaoValidator.validate(new zhaoPasswordChange("oldPass123", "newPass456", "newPass456")).isEmpty());
            assertFalse(zhaoValidator.validate(new zhaoPasswordChange("", "short", "")).isEmpty());
            assertFalse(zhaoValidator.validate(new zhaoPasswordChange("oldPass123", "中文newPass456", "中文newPass456")).isEmpty());
        }
    }
    @Test void zhaoVideoRequiresLocalPathAndAttribution() {
        try (var zhaoFactory = Validation.buildDefaultValidatorFactory()) {
            var zhaoVideo = new zhaoVideo(); assertFalse(zhaoFactory.getValidator().validate(zhaoVideo).isEmpty());
            zhaoVideo.zhaoTitle = "课程影像"; zhaoVideo.zhaoDescription = "独立影像"; zhaoVideo.zhaoFilename = "zhao-video.mp4"; zhaoVideo.zhaoPoster = "zhao-poster.jpg";
            zhaoVideo.zhaoSourceUrl = "https://example.org/source"; zhaoVideo.zhaoCreator = "来源作者"; zhaoVideo.zhaoLicense = "授权说明"; zhaoVideo.zhaoLicenseUrl = "https://example.org/license";
            assertTrue(zhaoFactory.getValidator().validate(zhaoVideo).isEmpty());
            zhaoVideo.zhaoFilename = "../../secret.mp4"; assertFalse(zhaoFactory.getValidator().validate(zhaoVideo).isEmpty());
        }
    }
    @Test void zhaoSamplesCannotRepresentPaidOrders() {
        try (var zhaoFactory = Validation.buildDefaultValidatorFactory()) {
            var zhaoOrder = new zhaoSampleOrder(); zhaoOrder.zhaoTitle = "课程订单样例"; zhaoOrder.zhaoParticipant = "样例观众";
            zhaoOrder.zhaoQuantity = 1; zhaoOrder.zhaoUnitPrice = java.math.BigDecimal.ONE; zhaoOrder.zhaoStatus = "completed"; zhaoOrder.zhaoNote = "课程样例，非真实交易";
            assertTrue(zhaoOrder.zhaoSample()); assertTrue(zhaoFactory.getValidator().validate(zhaoOrder).isEmpty());
            zhaoOrder.zhaoStatus = "paid"; assertFalse(zhaoFactory.getValidator().validate(zhaoOrder).isEmpty());
        }
    }
    @Test void zhaoMalformedMultipartUsesUnified400() {
        var zhaoReply = new zhaoErrors().zhaoMultipart();
        assertEquals(400, zhaoReply.getStatusCode().value()); assertNotNull(zhaoReply.getBody());
        assertEquals(400, zhaoReply.getBody().code()); assertTrue(zhaoReply.getBody().message().contains("boundary")); assertNull(zhaoReply.getBody().data());
    }
    @Test void zhaoTruncatedImageIsClientError() {
        var zhaoError = assertThrows(zhaoFailure.class, () -> zhaoFiles.zhaoDecodeImage(new byte[]{(byte)137, 80, 78, 71, 13, 10, 26, 10}));
        assertEquals(400, zhaoError.zhaoStatus);
    }
    @Test void zhaoValidPngStillDecodes() throws java.io.IOException {
        var zhaoBytes = new java.io.ByteArrayOutputStream();
        javax.imageio.ImageIO.write(new java.awt.image.BufferedImage(2, 3, java.awt.image.BufferedImage.TYPE_INT_RGB), "png", zhaoBytes);
        var zhaoImage = zhaoFiles.zhaoDecodeImage(zhaoBytes.toByteArray()); assertEquals(2, zhaoImage.getWidth()); assertEquals(3, zhaoImage.getHeight());
    }
    @Test void zhaoValidJpegStillDecodes() throws java.io.IOException {
        var zhaoBytes = new java.io.ByteArrayOutputStream();
        javax.imageio.ImageIO.write(new java.awt.image.BufferedImage(3, 2, java.awt.image.BufferedImage.TYPE_INT_RGB), "jpeg", zhaoBytes);
        var zhaoImage = zhaoFiles.zhaoDecodeImage(zhaoBytes.toByteArray()); assertEquals(3, zhaoImage.getWidth()); assertEquals(2, zhaoImage.getHeight());
    }
    @Test void zhaoServerIoFailureRemains500() {
        var zhaoReply = new zhaoErrors().zhaoUnexpected(new java.io.IOException("仅测试内部错误，不回传文件路径"));
        assertEquals(500, zhaoReply.getStatusCode().value()); assertNotNull(zhaoReply.getBody());
        assertEquals(500, zhaoReply.getBody().code()); assertFalse(zhaoReply.getBody().message().contains("文件路径")); assertNull(zhaoReply.getBody().data());
    }
    @Test void zhaoMissingUploadUsesUnified400() {
        var zhaoReply = new zhaoErrors().zhaoMissingFile();
        assertEquals(400, zhaoReply.getStatusCode().value()); assertNotNull(zhaoReply.getBody());
        assertEquals(400, zhaoReply.getBody().code()); assertEquals("请选择上传文件，并使用zhaoFile字段提交", zhaoReply.getBody().message()); assertNull(zhaoReply.getBody().data());
    }
    @Test void zhaoUnsupportedUploadUsesUnified415() {
        var zhaoReply = new zhaoErrors().zhaoMediaType();
        assertEquals(415, zhaoReply.getStatusCode().value()); assertNotNull(zhaoReply.getBody());
        assertEquals(415, zhaoReply.getBody().code()); assertEquals("请求内容类型不支持，请使用接口要求的Content-Type；图片上传须使用multipart/form-data", zhaoReply.getBody().message()); assertNull(zhaoReply.getBody().data());
    }
    private zhaoJwt zhaoJwt() { return new zhaoJwt(Base64.getEncoder().encodeToString(new byte[32])); }
    @Test void zhaoJwtRoundTrip() {
        var zhaoJwt = zhaoJwt(); var zhaoClaims = zhaoJwt.zhaoParse(zhaoJwt.zhaoIssue("zhao-user", "zhao-session", Instant.now().plusSeconds(60)));
        assertEquals("zhao-user", zhaoClaims.getSubject()); assertEquals("zhao-session", zhaoClaims.getId()); assertEquals("zhao-damai-web", zhaoClaims.getIssuer());
    }
    @Test void zhaoJwtExpired() { var zhaoJwt = zhaoJwt(); assertThrows(JwtException.class, () -> zhaoJwt.zhaoParse(zhaoJwt.zhaoIssue("zhao-user", "zhao-session", Instant.now().minusSeconds(10)))); }
    @Test void zhaoJwtWrongKey() {
        byte[] zhaoBytes = new byte[32]; Arrays.fill(zhaoBytes, (byte) 1); var zhaoOther = new zhaoJwt(Base64.getEncoder().encodeToString(zhaoBytes));
        assertThrows(JwtException.class, () -> zhaoOther.zhaoParse(zhaoJwt().zhaoIssue("zhao-user", "zhao-session", Instant.now().plusSeconds(60))));
    }
    @Test void zhaoJwtRejectsWeakKey() { assertThrows(IllegalStateException.class, () -> new zhaoJwt("AA==")); }
    @Test void zhaoPageDefaults() { assertEquals(6, zhaoCatalog.zhaoNumber(Map.of(), "size", 6, 50)); }
    @Test void zhaoPageValid() { assertEquals(50, zhaoCatalog.zhaoNumber(Map.of("size", "50"), "size", 6, 50)); }
    @Test void zhaoPageRejectsFractionsAndSql() { for (String zhaoValue : List.of("1.5", "0", "-1", "", "1 OR 1=1", "99999999", "51")) assertThrows(zhaoFailure.class, () -> zhaoCatalog.zhaoNumber(Map.of("size", zhaoValue), "size", 6, 50)); }
    @Test void zhaoKeywordLength() { assertThrows(zhaoFailure.class, () -> zhaoCatalog.zhaoText(Map.of("kw", "字".repeat(61)), "kw")); }
    @Test void zhaoBcryptUsesSalt() { var zhaoPasswords = new BCryptPasswordEncoder(4); String zhaoFirst = zhaoPasswords.encode("zhaoUnit123"), zhaoSecond = zhaoPasswords.encode("zhaoUnit123"); assertNotEquals(zhaoFirst, zhaoSecond); assertTrue(zhaoPasswords.matches("zhaoUnit123", zhaoFirst)); assertFalse(zhaoPasswords.matches("wrong123", zhaoFirst)); }
    @Test void zhaoRegistrationValidation() {
        try (var zhaoFactory = Validation.buildDefaultValidatorFactory()) {
            var zhaoValidator = zhaoFactory.getValidator();
            assertTrue(zhaoValidator.validate(new zhaoRegister("zhaoUser", "secure123", "user@example.org", "测试账号")).isEmpty());
            assertFalse(zhaoValidator.validate(new zhaoRegister("x", "short", "invalid", "")).isEmpty());
            assertFalse(zhaoValidator.validate(new zhaoRegister("zhaoUser", "只有中文123456", "user@example.org", "测试账号")).isEmpty());
        }
    }
    @Test void zhaoOrderValidation() {
        try (var zhaoFactory = Validation.buildDefaultValidatorFactory()) {
            var zhaoValidator = zhaoFactory.getValidator();
            assertFalse(zhaoValidator.validate(new zhaoOrderCreate("", 7, "bad", "")).isEmpty());
            assertTrue(zhaoValidator.validate(new zhaoOrderCreate("zhao-event", 1, UUID.randomUUID().toString(), "")).isEmpty());
        }
    }
    @Test void zhaoFingerprintChangesWithPasswordOrRole() {
        zhaoUser zhaoUser = new zhaoUser(); zhaoUser.zhaoId = "zhao-user"; zhaoUser.zhaoPasswordHash = "first";
        String zhaoFirst = zhaoSecurity.zhaoFingerprint(zhaoUser); zhaoUser.zhaoPasswordHash = "second"; assertNotEquals(zhaoFirst, zhaoSecurity.zhaoFingerprint(zhaoUser));
        zhaoFirst = zhaoSecurity.zhaoFingerprint(zhaoUser); zhaoUser.zhaoRole = "admin"; assertNotEquals(zhaoFirst, zhaoSecurity.zhaoFingerprint(zhaoUser));
    }
    @Test void zhaoEntityValidationRequiresSource() {
        try (var zhaoFactory = Validation.buildDefaultValidatorFactory()) {
            var zhaoEvent = new zhaoEvent(); assertFalse(zhaoFactory.getValidator().validate(zhaoEvent).isEmpty()); assertFalse(zhaoEvent.zhaoSaleEnabled); assertEquals(0, zhaoEvent.zhaoStock);
        }
    }
    @Test void zhaoUnknownPriceIsExplicit() {
        try (var zhaoFactory = Validation.buildDefaultValidatorFactory()) {
            var zhaoEvent = new zhaoEvent(); assertTrue(zhaoEvent.zhaoPriceKnown);
            zhaoEvent.zhaoPriceKnown = false;
            assertTrue(zhaoFactory.getValidator().validate(zhaoEvent).stream().noneMatch(zhaoViolation -> zhaoViolation.getPropertyPath().toString().equals("zhaoPriceKnown")));
            zhaoEvent.zhaoPriceKnown = null;
            assertTrue(zhaoFactory.getValidator().validate(zhaoEvent).stream().anyMatch(zhaoViolation -> zhaoViolation.getPropertyPath().toString().equals("zhaoPriceKnown")));
        }
    }
    @Test void zhaoUnknownVenueAddressIsEmptyNotInvented() {
        try (var zhaoFactory = Validation.buildDefaultValidatorFactory()) {
            zhaoVenue zhaoVenue = new zhaoVenue(); zhaoVenue.zhaoName = "来源场馆"; zhaoVenue.zhaoCity = "北京";
            zhaoVenue.zhaoDescription = "来源未提供街道地址"; zhaoVenue.zhaoSourceUrl = "https://www.damai.cn/";
            assertTrue(zhaoFactory.getValidator().validate(zhaoVenue).isEmpty()); assertEquals("", zhaoVenue.zhaoAddress);
            zhaoVenue.zhaoAddress = null; assertFalse(zhaoFactory.getValidator().validate(zhaoVenue).isEmpty());
        }
    }
}
