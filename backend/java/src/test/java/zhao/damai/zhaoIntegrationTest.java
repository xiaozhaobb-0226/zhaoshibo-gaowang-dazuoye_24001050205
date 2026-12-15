// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
package zhao.damai;

import com.fasterxml.jackson.databind.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import java.io.*;
import java.net.URI;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.sql.*;
import java.time.*;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;

@EnabledIfEnvironmentVariable(named = "ZHAO_JAVA_INTEGRATION", matches = "true")
class zhaoIntegrationTest {
    private final ObjectMapper zhaoJson = new ObjectMapper();
    private final HttpClient zhaoClient = HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NORMAL).build();
    private final String zhaoBase = System.getenv().getOrDefault("ZHAO_JAVA_URL", "http://127.0.0.1:8081");
    private final String zhaoPrefix = "zhao-test-" + UUID.randomUUID().toString().substring(0, 8);
    private int zhaoChecks = 0;
    private String zhaoAdminToken;
    private String zhaoUserToken;
    private String zhaoUserId;
    private String zhaoFileId;
    private String zhaoFilename;
    private HttpResponse<String> zhaoSend(String zhaoMethod, String zhaoPath, Object zhaoBody, String zhaoToken) throws Exception {
        HttpRequest.Builder zhaoBuilder = HttpRequest.newBuilder(URI.create(zhaoBase + zhaoPath)).timeout(Duration.ofSeconds(15));
        if (zhaoToken != null) zhaoBuilder.header("Authorization", "Bearer " + zhaoToken);
        if (zhaoBody != null) zhaoBuilder.header("Content-Type", "application/json");
        return zhaoClient.send(zhaoBuilder.method(zhaoMethod, zhaoBody == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(zhaoJson.writeValueAsString(zhaoBody), StandardCharsets.UTF_8)).build(), HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
    }
    private JsonNode zhaoCall(String zhaoMethod, String zhaoPath, Object zhaoBody, String zhaoToken, int zhaoStatus) throws Exception {
        HttpResponse<String> zhaoReply = zhaoSend(zhaoMethod, zhaoPath, zhaoBody, zhaoToken);
        assertEquals(zhaoStatus, zhaoReply.statusCode(), zhaoMethod + " " + zhaoPath + " unexpected HTTP status"); zhaoChecks++;
        JsonNode zhaoPayload = zhaoJson.readTree(zhaoReply.body());
        assertEquals(zhaoStatus < 400 ? 0 : zhaoStatus, zhaoPayload.path("code").asInt(), "统一响应状态"); zhaoChecks++;
        return zhaoPayload.path("data");
    }
    private void zhaoUploadFailure(String zhaoType, byte[] zhaoBytes, String zhaoToken, int zhaoExpected) throws Exception {
        HttpRequest.Builder zhaoBuilder = HttpRequest.newBuilder(URI.create(zhaoBase + "/api/admin/files")).timeout(Duration.ofSeconds(15)).header("Content-Type", zhaoType);
        if (zhaoToken != null) zhaoBuilder.header("Authorization", "Bearer " + zhaoToken);
        HttpResponse<String> zhaoReply = zhaoClient.send(zhaoBuilder.POST(HttpRequest.BodyPublishers.ofByteArray(zhaoBytes)).build(), HttpResponse.BodyHandlers.ofString());
        assertEquals(zhaoExpected, zhaoReply.statusCode(), "上传边界请求必须返回对应客户端错误"); zhaoChecks++;
        JsonNode zhaoPayload = zhaoJson.readTree(zhaoReply.body());
        assertEquals(zhaoExpected, zhaoPayload.path("code").asInt()); assertFalse(zhaoPayload.path("message").asText().isBlank()); assertTrue(zhaoPayload.has("data") && zhaoPayload.get("data").isNull()); zhaoChecks += 3;
    }
    private byte[] zhaoMultipart(String zhaoBoundary, byte[] zhaoBytes) throws IOException {
        ByteArrayOutputStream zhaoBody = new ByteArrayOutputStream();
        zhaoBody.write(("--" + zhaoBoundary + "\r\nContent-Disposition: form-data; name=\"zhaoFile\"; filename=\"zhao-test.png\"\r\nContent-Type: image/png\r\n\r\n").getBytes(StandardCharsets.UTF_8));
        zhaoBody.write(zhaoBytes); zhaoBody.write(("\r\n--" + zhaoBoundary + "--\r\n").getBytes(StandardCharsets.UTF_8)); return zhaoBody.toByteArray();
    }
    private Map<String,Object> zhaoEventBody(String zhaoId, int zhaoStock) {
        Map<String,Object> zhaoBody = new LinkedHashMap<>();
        zhaoBody.put("zhaoId", zhaoId); zhaoBody.put("zhaoCategory", zhaoPrefix + "-category"); zhaoBody.put("zhaoVenueId", zhaoPrefix + "-venue");
        zhaoBody.put("zhaoKind", "event"); zhaoBody.put("zhaoTitle", "自动化隔离测试记录，非对外活动"); zhaoBody.put("zhaoTag", "测试");
        zhaoBody.put("zhaoImage", "zhao-art-stage.svg"); zhaoBody.put("zhaoPrice", 12.34); zhaoBody.put("zhaoCity", "测试城市"); zhaoBody.put("zhaoVenue", "测试场馆");
        zhaoBody.put("zhaoDate", LocalDate.now().plusDays(1).toString()); zhaoBody.put("zhaoDescription", "仅供实际数据库接口回归验证，运行后清理，不是对外活动资料。");
        zhaoBody.put("zhaoStock", zhaoStock); zhaoBody.put("zhaoSaleEnabled", true); zhaoBody.put("zhaoSourceUrl", "https://example.org/test-only"); zhaoBody.put("zhaoSourceNote", "自动化测试夹具，执行后删除");
        return zhaoBody;
    }
    @Test void zhaoRealMySqlRedisHttpWorkflow() throws Exception {
        Map<String,Long> zhaoFinalCounts = new LinkedHashMap<>();
        Path zhaoRoot = Path.of(System.getenv().getOrDefault("ZHAO_JAVA_ROOT", "../..")).toAbsolutePath().normalize();
        Properties zhaoConfig = new Properties();
        try (Reader zhaoReader = Files.newBufferedReader(zhaoRoot.resolve(".env.java.properties"), StandardCharsets.UTF_8)) { zhaoConfig.load(zhaoReader); }
        String zhaoJdbcUrl = zhaoConfig.getProperty("spring.datasource.url", "jdbc:mysql://127.0.0.1:3306/zhao_damai_web?serverTimezone=Asia/Shanghai");
        try (Connection zhaoConnection = DriverManager.getConnection(zhaoJdbcUrl, zhaoConfig.getProperty("spring.datasource.username"), zhaoConfig.getProperty("spring.datasource.password"))) {
            try {
                zhaoCall("GET", "/api/admin/events", null, null, 401);
                JsonNode zhaoLogin = zhaoCall("POST", "/api/auth/login", Map.of("zhaoUsername", zhaoConfig.getProperty("zhao.bootstrap.username"), "zhaoPassword", zhaoConfig.getProperty("zhao.bootstrap.password")), null, 200);
                zhaoAdminToken = zhaoLogin.path("zhaoToken").asText(); assertEquals(3, zhaoAdminToken.split("\\.").length); zhaoChecks++;
                zhaoCall("GET", "/api/me", null, zhaoAdminToken.substring(0, zhaoAdminToken.length() - 2) + "xx", 401);
                String zhaoUsername = "zhaoTest" + UUID.randomUUID().toString().replace("-", "").substring(0, 10), zhaoPassword = "zhaoTest" + UUID.randomUUID().toString().replace("-", "");
                Map<String,Object> zhaoRegistration = Map.of("zhaoUsername", zhaoUsername, "zhaoPassword", zhaoPassword, "zhaoDisplayName", "隔离测试账号", "zhaoEmail", zhaoUsername + "@example.org");
                zhaoUserId = zhaoCall("POST", "/api/auth/register", zhaoRegistration, null, 200).path("zhaoId").asText();
                zhaoCall("POST", "/api/auth/register", zhaoRegistration, null, 409);
                zhaoCall("POST", "/api/auth/register", Map.of("zhaoUsername", "x", "zhaoPassword", "x", "zhaoDisplayName", "", "zhaoEmail", "bad"), null, 400);
                zhaoCall("POST", "/api/auth/register", Map.of("zhaoUsername", zhaoUsername, "zhaoPassword", zhaoPassword, "zhaoDisplayName", "测试", "zhaoEmail", "test@example.org", "zhaoRole", "admin"), null, 400);
                zhaoUserToken = zhaoCall("POST", "/api/auth/login", Map.of("zhaoUsername", zhaoUsername, "zhaoPassword", zhaoPassword), null, 200).path("zhaoToken").asText();
                zhaoCall("GET", "/api/admin/users", null, zhaoUserToken, 403);
                for (String zhaoPath : List.of("/api/%61dmin/options", "/%61pi/admin/options", "/api/admin;zhao/options", "/api/admin/%75sers")) {
                    zhaoCall("GET", zhaoPath, null, null, 401);
                    zhaoCall("GET", zhaoPath, null, zhaoUserToken, 403);
                    zhaoCall("GET", zhaoPath, null, zhaoAdminToken, 200);
                }
                zhaoCall("GET", "/api/events?page=1.5", null, null, 400);
                zhaoCall("GET", "/api/events?size=51", null, null, 400);
                zhaoCall("GET", "/api/events?sort=zhao_title;DROP", null, null, 400);
                zhaoCall("GET", "/api/events?minPrice=9&maxPrice=1", null, null, 400);
                zhaoCall("POST", "/api/admin/categories", Map.of("zhaoId", zhaoPrefix + "-category", "zhaoName", zhaoPrefix, "zhaoSort", 8000), zhaoAdminToken, 200);
                zhaoCall("PUT", "/api/admin/categories/" + zhaoPrefix + "-category", Map.of("zhaoName", zhaoPrefix + "修改", "zhaoSort", 8001), zhaoAdminToken, 200);
                JsonNode zhaoCategories = zhaoCall("GET", "/api/categories", null, null, 200); assertTrue(zhaoCategories.toString().contains(zhaoPrefix + "修改")); zhaoChecks++;
                Map<String,Object> zhaoVenue = Map.of("zhaoId", zhaoPrefix + "-venue", "zhaoName", zhaoPrefix + "场馆", "zhaoCity", "测试城市", "zhaoAddress", "测试专用地址", "zhaoDescription", "执行后清理的接口测试记录", "zhaoSourceUrl", "https://example.org/test-only", "zhaoType", "venue");
                zhaoCall("POST", "/api/admin/venues", zhaoVenue, zhaoAdminToken, 200);
                zhaoCall("PUT", "/api/admin/venues/" + zhaoPrefix + "-venue", zhaoVenue, zhaoAdminToken, 200);
                Map<String,Object> zhaoEvent = zhaoEventBody(zhaoPrefix + "-event", 1);
                zhaoCall("POST", "/api/admin/events", zhaoEvent, zhaoAdminToken, 200);
                zhaoCall("PUT", "/api/admin/events/" + zhaoPrefix + "-event", zhaoEvent, zhaoAdminToken, 200);
                Map<String,Object> zhaoUnknownPrice = new LinkedHashMap<>(zhaoEvent); zhaoUnknownPrice.put("zhaoPriceKnown", false);
                zhaoCall("PUT", "/api/admin/events/" + zhaoPrefix + "-event", zhaoUnknownPrice, zhaoAdminToken, 400);
                zhaoUnknownPrice.put("zhaoSaleEnabled", false);
                zhaoCall("PUT", "/api/admin/events/" + zhaoPrefix + "-event", zhaoUnknownPrice, zhaoAdminToken, 200);
                assertFalse(zhaoCall("GET", "/api/events/" + zhaoPrefix + "-event", null, null, 200).path("zhaoPriceKnown").asBoolean()); zhaoChecks++;
                assertEquals(0, zhaoCall("GET", "/api/events?category=" + zhaoPrefix + "-category&sort=price", null, null, 200).path("zhaoTotal").asInt()); zhaoChecks++;
                assertEquals(0, zhaoCall("GET", "/api/events?category=" + zhaoPrefix + "-category&minPrice=0", null, null, 200).path("zhaoTotal").asInt()); zhaoChecks++;
                assertEquals(1, zhaoCall("GET", "/api/events?category=" + zhaoPrefix + "-category", null, null, 200).path("zhaoTotal").asInt()); zhaoChecks++;
                zhaoCall("PUT", "/api/admin/events/" + zhaoPrefix + "-event", zhaoEvent, zhaoAdminToken, 200);
                zhaoCall("DELETE", "/api/admin/categories/" + zhaoPrefix + "-category", null, zhaoAdminToken, 409);
                zhaoCall("DELETE", "/api/admin/venues/" + zhaoPrefix + "-venue", null, zhaoAdminToken, 409);
                Map<String,Object> zhaoBanner = Map.of("zhaoId", zhaoPrefix + "-banner", "zhaoTitle", "测试轮播", "zhaoImage", "zhao-art-stage.svg", "zhaoEventId", zhaoPrefix + "-event", "zhaoSort", 8000, "zhaoActive", true);
                zhaoCall("POST", "/api/admin/banners", zhaoBanner, zhaoAdminToken, 200); zhaoCall("PUT", "/api/admin/banners/" + zhaoPrefix + "-banner", zhaoBanner, zhaoAdminToken, 200);
                JsonNode zhaoHome = zhaoCall("GET", "/api/home", null, null, 200); assertTrue(zhaoHome.path("zhaoBanners").toString().contains(zhaoPrefix)); zhaoChecks++;
                zhaoCall("POST", "/api/me/favorites", Map.of("zhaoEventId", zhaoPrefix + "-event"), zhaoUserToken, 200);
                assertEquals(1, zhaoCall("GET", "/api/me/favorites", null, zhaoUserToken, 200).path("zhaoTotal").asInt()); zhaoChecks++;
                Map<String,Object> zhaoOrderBody = Map.of("zhaoEventId", zhaoPrefix + "-event", "zhaoQuantity", 1, "zhaoRequestKey", UUID.randomUUID().toString(), "zhaoNote", "");
                JsonNode zhaoOrder = zhaoCall("POST", "/api/orders", zhaoOrderBody, zhaoUserToken, 200); String zhaoOrderId = zhaoOrder.path("zhaoId").asText();
                assertEquals("12.34", zhaoOrder.path("zhaoAmount").asText()); zhaoChecks++;
                assertEquals(zhaoOrderId, zhaoCall("POST", "/api/orders", zhaoOrderBody, zhaoUserToken, 200).path("zhaoId").asText()); zhaoChecks++;
                zhaoCall("POST", "/api/orders", Map.of("zhaoEventId", zhaoPrefix + "-event", "zhaoQuantity", 1, "zhaoRequestKey", UUID.randomUUID().toString(), "zhaoNote", ""), zhaoUserToken, 409);
                zhaoCall("GET", "/api/orders/" + zhaoOrderId, null, zhaoAdminToken, 404);
                zhaoCall("PUT", "/api/admin/orders/" + zhaoOrderId + "/status", Map.of("zhaoStatus", "completed"), zhaoAdminToken, 409);
                zhaoCall("POST", "/api/reviews", Map.of("zhaoOrderId", zhaoOrderId, "zhaoRating", 5, "zhaoContent", "测试评价"), zhaoUserToken, 409);
                zhaoCall("POST", "/api/orders/" + zhaoOrderId + "/cancel", null, zhaoUserToken, 200);
                assertEquals(1, zhaoCall("GET", "/api/events/" + zhaoPrefix + "-event", null, null, 200).path("zhaoStock").asInt()); zhaoChecks++;
                zhaoCall("POST", "/api/orders/" + zhaoOrderId + "/cancel", null, zhaoUserToken, 200);
                assertEquals(1, zhaoCall("GET", "/api/events/" + zhaoPrefix + "-event", null, null, 200).path("zhaoStock").asInt()); zhaoChecks++;
                String zhaoFinishedOrder = zhaoCall("POST", "/api/orders", Map.of("zhaoEventId", zhaoPrefix + "-event", "zhaoQuantity", 1, "zhaoRequestKey", UUID.randomUUID().toString(), "zhaoNote", ""), zhaoUserToken, 200).path("zhaoId").asText();
                zhaoCall("PUT", "/api/admin/orders/" + zhaoFinishedOrder + "/status", Map.of("zhaoStatus", "confirmed"), zhaoAdminToken, 200);
                zhaoCall("PUT", "/api/admin/orders/" + zhaoFinishedOrder + "/status", Map.of("zhaoStatus", "completed"), zhaoAdminToken, 200);
                String zhaoReviewId = zhaoCall("POST", "/api/reviews", Map.of("zhaoOrderId", zhaoFinishedOrder, "zhaoRating", 5, "zhaoContent", "<script>测试文本，不执行</script>"), zhaoUserToken, 200).path("zhaoId").asText();
                zhaoCall("POST", "/api/reviews", Map.of("zhaoOrderId", zhaoFinishedOrder, "zhaoRating", 4, "zhaoContent", "重复评价"), zhaoUserToken, 409);
                assertEquals(1, zhaoCall("GET", "/api/reviews?event=" + zhaoPrefix + "-event", null, null, 200).path("zhaoTotal").asInt()); zhaoChecks++;
                zhaoCall("DELETE", "/api/admin/orders/" + zhaoFinishedOrder, null, zhaoAdminToken, 409);
                zhaoCall("GET", "/api/admin/stat/overview", null, zhaoAdminToken, 200);
                zhaoEvent.put("zhaoStock", 1);
                zhaoCall("PUT", "/api/admin/events/" + zhaoPrefix + "-event", zhaoEvent, zhaoAdminToken, 200);
                List<java.util.concurrent.CompletableFuture<HttpResponse<String>>> zhaoConcurrent = new ArrayList<>();
                for (int zhaoIndex = 0; zhaoIndex < 2; zhaoIndex++) zhaoConcurrent.add(java.util.concurrent.CompletableFuture.supplyAsync(() -> {
                    try { return zhaoSend("POST", "/api/orders", Map.of("zhaoEventId", zhaoPrefix + "-event", "zhaoQuantity", 1, "zhaoRequestKey", UUID.randomUUID().toString(), "zhaoNote", "并发测试"), zhaoUserToken); }
                    catch (Exception zhaoError) { throw new RuntimeException("并发请求失败"); }
                }));
                List<Integer> zhaoStatuses = zhaoConcurrent.stream().map(zhaoFuture -> zhaoFuture.join().statusCode()).sorted().toList();
                assertEquals(List.of(200, 409), zhaoStatuses, "一份名额只允许一份预约成功"); zhaoChecks++;
                assertEquals(0, zhaoCall("GET", "/api/events/" + zhaoPrefix + "-event", null, null, 200).path("zhaoStock").asInt()); zhaoChecks++;
                String zhaoBoundary = "zhaoBoundary" + UUID.randomUUID().toString().replace("-", "");
                Set<Path> zhaoFilesBefore;
                try (var zhaoPaths = Files.list(zhaoRoot.resolve("backend/java/storage/uploads"))) { zhaoFilesBefore = zhaoPaths.collect(java.util.stream.Collectors.toSet()); }
                long zhaoFileRowsBefore;
                try (Statement zhaoStatement = zhaoConnection.createStatement(); ResultSet zhaoRows = zhaoStatement.executeQuery("SELECT COUNT(*) FROM zhao_files")) { assertTrue(zhaoRows.next()); zhaoFileRowsBefore = zhaoRows.getLong(1); }
                String zhaoMultipartType = "multipart/form-data; boundary=" + zhaoBoundary;
                zhaoUploadFailure("multipart/form-data", "missing boundary".getBytes(StandardCharsets.UTF_8), zhaoAdminToken, 400);
                zhaoUploadFailure(zhaoMultipartType, ("--" + zhaoBoundary + "\r\nContent-Disposition: form-data; name=\"zhaoFile\"; filename=\"zhao-test.png\"\r\n\r\ntruncated").getBytes(StandardCharsets.UTF_8), zhaoAdminToken, 400);
                zhaoUploadFailure(zhaoMultipartType, zhaoMultipart(zhaoBoundary, new byte[0]), zhaoAdminToken, 400);
                zhaoUploadFailure(zhaoMultipartType, zhaoMultipart(zhaoBoundary, new byte[]{(byte)137, 80, 78, 71, 13, 10, 26, 10}), zhaoAdminToken, 400);
                zhaoUploadFailure(zhaoMultipartType, zhaoMultipart(zhaoBoundary, new byte[5 * 1024 * 1024 + 1]), zhaoAdminToken, 413);
                zhaoUploadFailure(zhaoMultipartType, zhaoMultipart(zhaoBoundary, "GIF89a".getBytes(StandardCharsets.UTF_8)), zhaoAdminToken, 400);
                zhaoUploadFailure(zhaoMultipartType, zhaoMultipart(zhaoBoundary, new byte[0]), null, 401);
                zhaoUploadFailure(zhaoMultipartType, zhaoMultipart(zhaoBoundary, new byte[0]), zhaoUserToken, 403);
                byte[] zhaoMissingFile = ("--" + zhaoBoundary + "\r\nContent-Disposition: form-data; name=\"zhaoWrongField\"\r\n\r\nno file\r\n--" + zhaoBoundary + "--\r\n").getBytes(StandardCharsets.UTF_8);
                HttpRequest zhaoMissingUpload = HttpRequest.newBuilder(URI.create(zhaoBase + "/api/admin/files")).header("Authorization", "Bearer " + zhaoAdminToken).header("Content-Type", "multipart/form-data; boundary=" + zhaoBoundary).POST(HttpRequest.BodyPublishers.ofByteArray(zhaoMissingFile)).build();
                HttpResponse<String> zhaoMissingReply = zhaoClient.send(zhaoMissingUpload, HttpResponse.BodyHandlers.ofString());
                assertEquals(400, zhaoMissingReply.statusCode(), "缺少文件字段返回400而不是500"); zhaoChecks++;
                JsonNode zhaoMissingPayload = zhaoJson.readTree(zhaoMissingReply.body());
                assertEquals(400, zhaoMissingPayload.path("code").asInt()); assertEquals("请选择上传文件，并使用zhaoFile字段提交", zhaoMissingPayload.path("message").asText()); assertTrue(zhaoMissingPayload.has("data") && zhaoMissingPayload.get("data").isNull()); zhaoChecks += 3;
                HttpResponse<String> zhaoMediaReply = zhaoSend("POST", "/api/admin/files", Map.of(), zhaoAdminToken);
                assertEquals(415, zhaoMediaReply.statusCode(), "JSON上传返回415而不是500"); zhaoChecks++;
                JsonNode zhaoMediaPayload = zhaoJson.readTree(zhaoMediaReply.body());
                assertEquals(415, zhaoMediaPayload.path("code").asInt()); assertEquals("请求内容类型不支持，请使用接口要求的Content-Type；图片上传须使用multipart/form-data", zhaoMediaPayload.path("message").asText()); assertTrue(zhaoMediaPayload.has("data") && zhaoMediaPayload.get("data").isNull()); zhaoChecks += 3;
                try (var zhaoPaths = Files.list(zhaoRoot.resolve("backend/java/storage/uploads"))) { assertEquals(zhaoFilesBefore, zhaoPaths.collect(java.util.stream.Collectors.toSet()), "错误上传不残留文件"); zhaoChecks++; }
                try (Statement zhaoStatement = zhaoConnection.createStatement(); ResultSet zhaoRows = zhaoStatement.executeQuery("SELECT COUNT(*) FROM zhao_files")) { assertTrue(zhaoRows.next()); assertEquals(zhaoFileRowsBefore, zhaoRows.getLong(1), "错误上传不新增元数据"); zhaoChecks++; }
                byte[] zhaoInvalidFile = ("--" + zhaoBoundary + "\r\nContent-Disposition: form-data; name=\"zhaoFile\"; filename=\"zhao-test.png\"\r\nContent-Type: image/png\r\n\r\nnot an image\r\n--" + zhaoBoundary + "--\r\n").getBytes(StandardCharsets.UTF_8);
                HttpRequest zhaoInvalidUpload = HttpRequest.newBuilder(URI.create(zhaoBase + "/api/admin/files")).header("Authorization", "Bearer " + zhaoAdminToken).header("Content-Type", "multipart/form-data; boundary=" + zhaoBoundary).POST(HttpRequest.BodyPublishers.ofByteArray(zhaoInvalidFile)).build();
                assertEquals(400, zhaoClient.send(zhaoInvalidUpload, HttpResponse.BodyHandlers.ofString()).statusCode(), "伪装图片内容被拒绝"); zhaoChecks++;
                ByteArrayOutputStream zhaoImageBytes = new ByteArrayOutputStream();
                javax.imageio.ImageIO.write(new java.awt.image.BufferedImage(2, 2, java.awt.image.BufferedImage.TYPE_INT_RGB), "png", zhaoImageBytes);
                ByteArrayOutputStream zhaoMultipart = new ByteArrayOutputStream();
                zhaoMultipart.write(("--" + zhaoBoundary + "\r\nContent-Disposition: form-data; name=\"zhaoFile\"; filename=\"../../zhao-test.png\"\r\nContent-Type: image/png\r\n\r\n").getBytes(StandardCharsets.UTF_8));
                zhaoMultipart.write(zhaoImageBytes.toByteArray()); zhaoMultipart.write(("\r\n--" + zhaoBoundary + "--\r\n").getBytes(StandardCharsets.UTF_8));
                HttpRequest zhaoUpload = HttpRequest.newBuilder(URI.create(zhaoBase + "/api/admin/files")).header("Authorization", "Bearer " + zhaoAdminToken).header("Content-Type", "multipart/form-data; boundary=" + zhaoBoundary).POST(HttpRequest.BodyPublishers.ofByteArray(zhaoMultipart.toByteArray())).build();
                HttpResponse<String> zhaoUploadReply = zhaoClient.send(zhaoUpload, HttpResponse.BodyHandlers.ofString());
                assertEquals(200, zhaoUploadReply.statusCode(), "实际PNG上传成功"); zhaoChecks++;
                JsonNode zhaoFile = zhaoJson.readTree(zhaoUploadReply.body()).path("data"); zhaoFileId = zhaoFile.path("zhaoId").asText(); zhaoFilename = zhaoFile.path("zhaoFilename").asText();
                assertTrue(zhaoFilename.matches("zhao-upload-[a-f0-9]{32}\\.png"), "不沿用上传路径与名称"); zhaoChecks++;
                assertEquals(200, zhaoSend("GET", "/assests/images/" + zhaoFilename, null, null).statusCode()); zhaoChecks++;
                try (PreparedStatement zhaoStatement = zhaoConnection.prepareStatement("SELECT zhao_password_hash FROM zhao_users WHERE zhao_id = ?")) {
                    zhaoStatement.setString(1, zhaoUserId); try (ResultSet zhaoRows = zhaoStatement.executeQuery()) { assertTrue(zhaoRows.next()); assertTrue(zhaoRows.getString(1).startsWith("$2")); assertNotEquals(zhaoPassword, zhaoRows.getString(1)); zhaoChecks += 3; }
                }
                Map<String,Object> zhaoEditedUser = Map.of("zhaoUsername", zhaoUsername, "zhaoEmail", zhaoUsername + "@example.org", "zhaoDisplayName", "修改后的测试账号", "zhaoRole", "user", "zhaoActive", true);
                zhaoCall("PUT", "/api/admin/users/" + zhaoUserId, zhaoEditedUser, zhaoAdminToken, 200);
                assertEquals("修改后的测试账号", zhaoCall("GET", "/api/me", null, zhaoUserToken, 200).path("zhaoDisplayName").asText()); zhaoChecks++;
                Map<String,Object> zhaoProfileBody = Map.of("zhaoDisplayName", "用户自行修改的昵称", "zhaoEmail", zhaoUsername + "updated@example.org", "zhaoCurrentPassword", zhaoPassword);
                zhaoCall("PUT", "/api/me/profile", zhaoProfileBody, null, 401);
                zhaoCall("PUT", "/api/me/profile", Map.of("zhaoDisplayName", "不能保存", "zhaoEmail", "invalid", "zhaoCurrentPassword", zhaoPassword), zhaoUserToken, 400);
                zhaoCall("PUT", "/api/me/profile", Map.of("zhaoDisplayName", "不能保存", "zhaoEmail", zhaoUsername + "@example.org", "zhaoCurrentPassword", "wrongPass123"), zhaoUserToken, 403);
                Map<String,Object> zhaoEscalation = new LinkedHashMap<>(zhaoProfileBody); zhaoEscalation.put("zhaoRole", "admin");
                zhaoCall("PUT", "/api/me/profile", zhaoEscalation, zhaoUserToken, 400);
                JsonNode zhaoSavedProfile = zhaoCall("PUT", "/api/me/profile", zhaoProfileBody, zhaoUserToken, 200);
                assertEquals(zhaoUserId, zhaoSavedProfile.path("zhaoId").asText()); assertEquals("user", zhaoSavedProfile.path("zhaoRole").asText()); assertFalse(zhaoSavedProfile.has("zhaoPasswordHash")); zhaoChecks += 3;
                JsonNode zhaoReloaded = zhaoCall("GET", "/api/me", null, zhaoUserToken, 200);
                assertEquals(zhaoProfileBody.get("zhaoDisplayName"), zhaoReloaded.path("zhaoDisplayName").asText()); assertEquals(zhaoProfileBody.get("zhaoEmail"), zhaoReloaded.path("zhaoEmail").asText()); zhaoChecks += 2;
                String zhaoSecondToken = zhaoCall("POST", "/api/auth/login", Map.of("zhaoUsername", zhaoUsername, "zhaoPassword", zhaoPassword), null, 200).path("zhaoToken").asText();
                String zhaoNewPassword = "zhaoChanged" + UUID.randomUUID().toString().replace("-", "");
                Map<String,Object> zhaoPasswordBody = Map.of("zhaoCurrentPassword", zhaoPassword, "zhaoNewPassword", zhaoNewPassword, "zhaoConfirmPassword", zhaoNewPassword);
                zhaoCall("PUT", "/api/me/password", zhaoPasswordBody, null, 401);
                zhaoCall("PUT", "/api/me/password", Map.of("zhaoCurrentPassword", "wrongPass123", "zhaoNewPassword", zhaoNewPassword, "zhaoConfirmPassword", zhaoNewPassword), zhaoUserToken, 403);
                zhaoCall("PUT", "/api/me/password", Map.of("zhaoCurrentPassword", zhaoPassword, "zhaoNewPassword", "short", "zhaoConfirmPassword", "short"), zhaoUserToken, 400);
                zhaoCall("PUT", "/api/me/password", Map.of("zhaoCurrentPassword", zhaoPassword, "zhaoNewPassword", zhaoNewPassword, "zhaoConfirmPassword", "differentPass123"), zhaoUserToken, 400);
                zhaoCall("PUT", "/api/me/password", Map.of("zhaoCurrentPassword", zhaoPassword, "zhaoNewPassword", zhaoPassword, "zhaoConfirmPassword", zhaoPassword), zhaoUserToken, 400);
                assertTrue(zhaoCall("PUT", "/api/me/password", zhaoPasswordBody, zhaoUserToken, 200).path("zhaoReloginRequired").asBoolean()); zhaoChecks++;
                zhaoCall("GET", "/api/me", null, zhaoUserToken, 401); zhaoCall("GET", "/api/me", null, zhaoSecondToken, 401);
                zhaoCall("POST", "/api/auth/login", Map.of("zhaoUsername", zhaoUsername, "zhaoPassword", zhaoPassword), null, 401);
                zhaoUserToken = zhaoCall("POST", "/api/auth/login", Map.of("zhaoUsername", zhaoUsername, "zhaoPassword", zhaoNewPassword), null, 200).path("zhaoToken").asText();
                zhaoCall("POST", "/api/auth/logout", null, zhaoUserToken, 200); zhaoCall("GET", "/api/me", null, zhaoUserToken, 401);
                for (String zhaoPath : List.of("/.env", "/.env.java.properties", "/backend/java/pom.xml", "/assests/fonts/demo_index.html", "/docs/stage-02-evidence/README.md")) {
                    assertEquals(404, zhaoSend("GET", zhaoPath, null, null).statusCode(), "私有资源不可访问"); zhaoChecks++;
                }
                for (String zhaoPath : List.of("/", "/index.html", "/orders.html", "/admin/commerce.html", "/assests/fonts/iconfont.js", "/swagger-ui.html", "/swagger-ui/swagger-ui.css")) {
                    assertEquals(200, zhaoSend("GET", zhaoPath, null, null).statusCode(), "页面及本地资源可访问"); zhaoChecks++;
                }
                JsonNode zhaoOpenApi = zhaoJson.readTree(zhaoSend("GET", "/v3/api-docs", null, null).body());
                assertTrue(zhaoOpenApi.path("paths").size() >= 16); zhaoChecks++;
                zhaoCall("DELETE", "/api/admin/reviews/" + zhaoReviewId, null, zhaoAdminToken, 200);
                zhaoCall("DELETE", "/api/admin/banners/" + zhaoPrefix + "-banner", null, zhaoAdminToken, 200);
            } finally {
                if (zhaoUserToken != null) try { zhaoSend("POST", "/api/auth/logout", null, zhaoUserToken); } catch (Exception zhaoIgnored) {}
                if (zhaoFileId != null) try (PreparedStatement zhaoStatement = zhaoConnection.prepareStatement("DELETE FROM zhao_files WHERE zhao_id = ?")) { zhaoStatement.setString(1, zhaoFileId); zhaoStatement.executeUpdate(); }
                if (zhaoFilename != null && zhaoFilename.matches("zhao-upload-[a-f0-9]{32}\\.png")) Files.deleteIfExists(zhaoRoot.resolve("backend/java/storage/uploads").resolve(zhaoFilename));
                for (String zhaoTable : List.of("zhao_reviews", "zhao_orders", "zhao_favorites", "zhao_banners")) {
                    try (PreparedStatement zhaoStatement = zhaoConnection.prepareStatement("DELETE FROM " + zhaoTable + " WHERE zhao_event_id = ?")) { zhaoStatement.setString(1, zhaoPrefix + "-event"); zhaoStatement.executeUpdate(); }
                }
                for (String zhaoTable : List.of("zhao_events", "zhao_venues", "zhao_categories")) {
                    String zhaoSuffix = zhaoTable.equals("zhao_events") ? "event" : zhaoTable.equals("zhao_venues") ? "venue" : "category";
                    if (zhaoTable.equals("zhao_categories") && zhaoAdminToken != null) zhaoSend("DELETE", "/api/admin/categories/" + zhaoPrefix + "-category", null, zhaoAdminToken);
                    try (PreparedStatement zhaoStatement = zhaoConnection.prepareStatement("DELETE FROM " + zhaoTable + " WHERE zhao_id = ?")) { zhaoStatement.setString(1, zhaoPrefix + "-" + zhaoSuffix); zhaoStatement.executeUpdate(); }
                }
                if (zhaoUserId != null) try (PreparedStatement zhaoStatement = zhaoConnection.prepareStatement("DELETE FROM zhao_users WHERE zhao_id = ?")) { zhaoStatement.setString(1, zhaoUserId); zhaoStatement.executeUpdate(); }
                if (zhaoAdminToken != null) try { zhaoSend("POST", "/api/auth/logout", null, zhaoAdminToken); } catch (Exception zhaoIgnored) {}
            }
            for (String zhaoTable : List.of("zhao_users", "zhao_events", "zhao_categories", "zhao_venues", "zhao_banners", "zhao_orders", "zhao_reviews", "zhao_favorites", "zhao_files")) {
                try (Statement zhaoStatement = zhaoConnection.createStatement(); ResultSet zhaoRows = zhaoStatement.executeQuery("SELECT COUNT(*) FROM " + zhaoTable)) { assertTrue(zhaoRows.next()); zhaoFinalCounts.put(zhaoTable, zhaoRows.getLong(1)); }
            }
            for (String zhaoTable : List.of("zhao_events", "zhao_categories", "zhao_venues", "zhao_banners")) {
                try (PreparedStatement zhaoStatement = zhaoConnection.prepareStatement("SELECT COUNT(*) FROM " + zhaoTable + " WHERE zhao_id LIKE ?")) {
                    zhaoStatement.setString(1, zhaoPrefix + "%"); try (ResultSet zhaoRows = zhaoStatement.executeQuery()) { assertTrue(zhaoRows.next()); assertEquals(0, zhaoRows.getLong(1), "测试夹具清理后没有残留"); zhaoChecks += 2; }
                }
            }
        }
        Map<String,Object> zhaoEvidence = new LinkedHashMap<>(); zhaoEvidence.put("zhaoMeta", Map.of("zhaoAuthor", "赵士渤", "zhaoStudentId", "24001050205", "zhaoDate", LocalDate.now().toString()));
        zhaoEvidence.put("zhaoChecks", zhaoChecks); zhaoEvidence.put("zhaoPassed", true); zhaoEvidence.put("zhaoStorage", "actual MySQL + Redis + HTTP"); zhaoEvidence.put("zhaoCloudCalls", 0); zhaoEvidence.put("zhaoFixtureCleanup", true);
        zhaoEvidence.put("zhaoFinalBusinessCounts", zhaoFinalCounts);
        Path zhaoEvidencePath = System.getenv("ZHAO_EVIDENCE_DIR") == null ? zhaoRoot.resolve("docs/java-evidence") : Path.of(System.getenv("ZHAO_EVIDENCE_DIR")).toAbsolutePath().normalize();
        Files.createDirectories(zhaoEvidencePath); Files.writeString(zhaoEvidencePath.resolve("zhao-api-results.json"), zhaoJson.writerWithDefaultPrettyPrinter().writeValueAsString(zhaoEvidence), StandardCharsets.UTF_8);
    }
}
