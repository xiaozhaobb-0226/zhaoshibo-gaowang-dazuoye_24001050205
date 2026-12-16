// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
package zhao.damai;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import zhao.damai.service.zhaoAiProtocol;
import zhao.damai.model.zhaoEntities.zhaoEvent;
import zhao.damai.model.zhaoRequests.*;
import zhao.damai.web.zhaoFailure;
import java.net.*;
import java.net.http.*;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.Flow;
import static org.junit.jupiter.api.Assertions.*;

class zhaoAiProtocolTest {
    private final ObjectMapper zhaoJson = new ObjectMapper().findAndRegisterModules();
    private byte[] zhaoReply(String zhaoText) throws Exception {
        return zhaoJson.writeValueAsBytes(Map.of("choices", List.of(Map.of("finish_reason", "stop", "message", Map.of("content", zhaoText))), "usage", Map.of("prompt_tokens", 12, "completion_tokens", 8)));
    }
    @Test void zhaoAcceptsContractJson() throws Exception {
        var zhaoResult = zhaoAiProtocol.zhaoDecode(zhaoJson, zhaoReply("{\"zhaoAnswer\":\"真实回答\",\"zhaoEventIds\":[\"zhao-one\",\"zhao-one\"]}"), "private-fixture");
        assertEquals("真实回答", zhaoResult.zhaoText()); assertEquals(Set.of("zhao-one"), zhaoResult.zhaoIds());
        assertEquals("json", zhaoResult.zhaoFormat()); assertEquals(12, zhaoResult.zhaoUsage().get("zhaoInputTokens"));
    }
    @Test void zhaoAcceptsJsonCodeFenceWithoutExecutingMarkup() throws Exception {
        var zhaoResult = zhaoAiProtocol.zhaoDecode(zhaoJson, zhaoReply("```json\n{\"zhaoAnswer\":\"<img src=x>\",\"zhaoEventIds\":[]}\n```"), "private-fixture");
        assertEquals("<img src=x>", zhaoResult.zhaoText()); assertEquals("json", zhaoResult.zhaoFormat());
    }
    @Test void zhaoAcceptsObservedProviderAnswerAlias() throws Exception {
        var zhaoResult = zhaoAiProtocol.zhaoDecode(zhaoJson, zhaoReply("{\"answer\":\"No official ticketing.\"}"), "private-fixture");
        assertEquals("No official ticketing.", zhaoResult.zhaoText()); assertTrue(zhaoResult.zhaoIds().isEmpty());
    }
    @Test void zhaoKeepsRealPlainTextWithoutInventingRecommendations() throws Exception {
        var zhaoResult = zhaoAiProtocol.zhaoDecode(zhaoJson, zhaoReply("不提供官方出票。"), "private-fixture");
        assertEquals("不提供官方出票。", zhaoResult.zhaoText()); assertEquals("plain-text", zhaoResult.zhaoFormat()); assertTrue(zhaoResult.zhaoIds().isEmpty());
    }
    @Test void zhaoRejectsMalformedOrMissingAnswersAndRecommendationTypes() throws Exception {
        for (String zhaoText : List.of(" ", "[]", "{}", "{\"answer\":3}", "{\"answer\":\"ok\",\"zhaoEventIds\":\"zhao-one\"}", "{\"answer\":\"ok\",\"zhaoEventIds\":[3]}")) {
            byte[] zhaoBytes = zhaoReply(zhaoText);
            assertEquals(502, assertThrows(zhaoFailure.class, () -> zhaoAiProtocol.zhaoDecode(zhaoJson, zhaoBytes, "private-fixture")).zhaoStatus);
        }
        assertThrows(java.io.IOException.class, () -> zhaoAiProtocol.zhaoDecode(zhaoJson, zhaoReply("{\"answer\":\"broken"), "private-fixture"));
        assertThrows(java.io.IOException.class, () -> zhaoAiProtocol.zhaoDecode(zhaoJson, zhaoReply("{\"answer\":\"valid\"} trailing"), "private-fixture"));
        byte[] zhaoTruncated = zhaoJson.writeValueAsBytes(Map.of("choices", List.of(Map.of("finish_reason", "length", "message", Map.of("content", "incomplete")))));
        assertEquals(502, assertThrows(zhaoFailure.class, () -> zhaoAiProtocol.zhaoDecode(zhaoJson, zhaoTruncated, "private-fixture")).zhaoStatus);
    }
    @Test void zhaoRejectsSecretAnywhereInModelContent() throws Exception {
        for (String zhaoText : List.of("private-fixture", "{\"answer\":\"ok\",\"extra\":\"private-fixture\"}")) {
            byte[] zhaoBytes = zhaoReply(zhaoText);
            assertEquals(502, assertThrows(zhaoFailure.class, () -> zhaoAiProtocol.zhaoDecode(zhaoJson, zhaoBytes, "private-fixture")).zhaoStatus);
        }
    }
    @Test void zhaoUnknownUsageIsNullRatherThanFabricatedZero() throws Exception {
        byte[] zhaoBytes = zhaoJson.writeValueAsBytes(Map.of("choices", List.of(Map.of("message", Map.of("content", "actual text")))));
        var zhaoResult = zhaoAiProtocol.zhaoDecode(zhaoJson, zhaoBytes, "private-fixture");
        assertTrue(zhaoResult.zhaoUsage().containsKey("zhaoInputTokens")); assertNull(zhaoResult.zhaoUsage().get("zhaoInputTokens")); assertNull(zhaoResult.zhaoUsage().get("zhaoOutputTokens"));
    }
    @Test void zhaoContextUsesWhitelistUnknownPriceNullAndShanghaiDate() throws Exception {
        var zhaoEvent = new zhaoEvent(); zhaoEvent.zhaoId = "zhao-archive"; zhaoEvent.zhaoTitle = "海报档案";
        zhaoEvent.zhaoPriceKnown = false; zhaoEvent.zhaoPrice = java.math.BigDecimal.ZERO; zhaoEvent.zhaoStock = 999;
        zhaoEvent.zhaoDescription = "a".repeat(4000);
        String zhaoPrompt = zhaoAiProtocol.zhaoSystem(zhaoJson, List.of(zhaoEvent));
        assertTrue(zhaoPrompt.contains("\"zhaoPrice\":null")); assertFalse(zhaoPrompt.contains("zhaoStock")); assertFalse(zhaoPrompt.contains("a".repeat(321)));
        assertTrue(zhaoPrompt.contains(java.time.LocalDate.now(java.time.ZoneId.of("Asia/Shanghai")).toString()));
        assertTrue(zhaoPrompt.contains("不提供大麦官方门票")); assertTrue(zhaoPrompt.contains("绝不是免费"));
    }
    @Test void zhaoValidatesSensitiveHistoryAndTotalLengthBeforeCloudRequest() {
        for (var zhaoBody : List.of(new zhaoAiMessage("normal", List.of(new zhaoAiHistory("user", "Bearer " + "a".repeat(24)))), new zhaoAiMessage("a".repeat(1000), List.of(new zhaoAiHistory("assistant", "a".repeat(8100)))), new zhaoAiMessage("normal", Arrays.asList((zhaoAiHistory) null)))) {
            assertEquals(400, assertThrows(zhaoFailure.class, () -> zhaoAiProtocol.zhaoValidate(zhaoBody)).zhaoStatus);
        }
        assertDoesNotThrow(() -> zhaoAiProtocol.zhaoValidate(new zhaoAiMessage("普通问题", List.of(new zhaoAiHistory("user", "普通对话")))));
    }
    @Test void zhaoBoundedBodyAcceptsExactly128KiB() throws Exception {
        var zhaoBody = new zhaoAiProtocol.zhaoBoundedBody();
        zhaoBody.onSubscribe(new Flow.Subscription() { public void request(long zhaoCount) {} public void cancel() { fail("合法响应不应取消"); } });
        zhaoBody.onNext(List.of(ByteBuffer.wrap(new byte[131072]))); zhaoBody.onComplete();
        assertEquals(131072, zhaoBody.getBody().toCompletableFuture().get(1, TimeUnit.SECONDS).length);
    }
    @Test void zhaoBoundedBodyCancelsOnOverflowAcrossChunks() {
        var zhaoCancelled = new java.util.concurrent.atomic.AtomicBoolean(); var zhaoBody = new zhaoAiProtocol.zhaoBoundedBody();
        zhaoBody.onSubscribe(new Flow.Subscription() { public void request(long zhaoCount) {} public void cancel() { zhaoCancelled.set(true); } });
        zhaoBody.onNext(List.of(ByteBuffer.wrap(new byte[131072]))); zhaoBody.onNext(List.of(ByteBuffer.wrap(new byte[1]))); zhaoBody.onComplete();
        assertTrue(zhaoCancelled.get()); assertThrows(ExecutionException.class, () -> zhaoBody.getBody().toCompletableFuture().get(1, TimeUnit.SECONDS));
    }
    @Test void zhaoSendWaitsForCompleteBodyNotOnlyHeaders() throws Exception {
        var zhaoServer = com.sun.net.httpserver.HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
        zhaoServer.createContext("/zhao-body", zhaoExchange -> {
            zhaoExchange.sendResponseHeaders(200, 0);
            try (var zhaoOutput = zhaoExchange.getResponseBody()) {
                zhaoOutput.write("first".getBytes(StandardCharsets.UTF_8)); zhaoOutput.flush();
                try { Thread.sleep(80); } catch (InterruptedException zhaoError) { Thread.currentThread().interrupt(); }
                zhaoOutput.write("last".getBytes(StandardCharsets.UTF_8));
            }
        }); zhaoServer.start();
        try {
            var zhaoRequest = HttpRequest.newBuilder(URI.create("http://localhost:" + zhaoServer.getAddress().getPort() + "/zhao-body")).GET().build();
            var zhaoResponse = zhaoAiProtocol.zhaoSend(HttpClient.newHttpClient(), zhaoRequest);
            assertEquals("firstlast", new String(zhaoResponse.body(), StandardCharsets.UTF_8));
        } finally { zhaoServer.stop(0); }
    }
}
