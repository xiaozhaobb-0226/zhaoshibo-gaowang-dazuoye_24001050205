// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
package zhao.damai.web;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.fasterxml.jackson.databind.*;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;
import zhao.damai.model.zhaoEntities.zhaoEvent;
import zhao.damai.model.zhaoRequests.zhaoAiMessage;
import zhao.damai.security.zhaoSecurity;
import zhao.damai.service.zhaoCatalog;
import zhao.damai.service.zhaoAiProtocol;
import java.net.URI;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.Semaphore;
import static zhao.damai.web.zhaoFailure.zhaoRequire;

@RestController
public class zhaoAiController {
    private final zhaoCatalog zhaoCatalog;
    private final zhaoSecurity zhaoSecurity;
    private final ObjectMapper zhaoJson;
    private final HttpClient zhaoHttp = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(8)).followRedirects(HttpClient.Redirect.NEVER).build();
    private final Semaphore zhaoSlots = new Semaphore(2);
    @Value("${zhao.ai.base-url}") private String zhaoBase;
    @Value("${zhao.ai.model}") private String zhaoModel;
    @Value("${zhao.ai.key}") private String zhaoKey;
    public zhaoAiController(zhaoCatalog zhaoCatalog, zhaoSecurity zhaoSecurity, ObjectMapper zhaoJson) { this.zhaoCatalog = zhaoCatalog; this.zhaoSecurity = zhaoSecurity; this.zhaoJson = zhaoJson; }
    @Operation(summary = "AI配置状态，不返回密钥")
    @GetMapping("/api/ai/status") public zhaoResult zhaoStatus() {
        return zhaoResult.zhaoOk(Map.of("zhaoConfigured", !zhaoKey.isBlank(), "zhaoMode", "llm", "zhaoModel", zhaoModel,
            "zhaoNotice", "问题将发送至服务端配置的模型服务；不发送账号、密码或身份信息。预约和评价以本系统数据库为准。",
            "zhaoLimits", Map.of("zhaoQuestionCharacters", 1000, "zhaoHistoryMessages", 8), "zhaoCapabilities", List.of("公开演出资料问答", "观演指南")));
    }
    @Operation(summary = "服务端真实模型问答，密钥不进入前端")
    @PostMapping("/api/ai/chat") public zhaoResult zhaoChat(@Valid @RequestBody zhaoAiMessage zhaoBody, HttpServletRequest zhaoRequest) throws Exception {
        zhaoRequire(!zhaoKey.isBlank(), 503, "AI服务未配置，请设置本机密钥后重启");
        zhaoAiProtocol.zhaoValidate(zhaoBody);
        zhaoSecurity.zhaoLimit("ai-ip:" + zhaoRequest.getRemoteAddr(), 10, 900);
        zhaoSecurity.zhaoLimit("ai-global", 100, 86400);
        zhaoRequire(zhaoSlots.tryAcquire(), 429, "AI服务忙，请稍后再试");
        long zhaoStarted = System.nanoTime();
        try {
            URI zhaoUri = URI.create(zhaoBase.replaceAll("/+$", "") + "/chat/completions");
            zhaoRequire("https".equals(zhaoUri.getScheme()) && zhaoUri.getHost() != null && zhaoUri.getUserInfo() == null && zhaoUri.getQuery() == null, 503, "AI服务地址配置无效");
            List<zhaoEvent> zhaoEvents = zhaoCatalog.zhaoEvents.selectList(new QueryWrapper<zhaoEvent>().orderByDesc("zhao_created_at").orderByAsc("zhao_id").last("LIMIT 80"));
            List<Map<String,Object>> zhaoMessages = new ArrayList<>();
            String zhaoSystem = zhaoAiProtocol.zhaoSystem(zhaoJson, zhaoEvents);
            zhaoMessages.add(Map.of("role", "system", "content", zhaoSystem));
            if (zhaoBody.zhaoHistory() != null) for (var zhaoMessage : zhaoBody.zhaoHistory()) {
                zhaoMessages.add(Map.of("role", zhaoMessage.zhaoRole(), "content", zhaoMessage.zhaoContent()));
            }
            zhaoMessages.add(Map.of("role", "user", "content", zhaoBody.zhaoMessage()));
            String zhaoPayload = zhaoJson.writeValueAsString(Map.of("model", zhaoModel, "messages", zhaoMessages, "max_tokens", 900, "response_format", Map.of("type", "json_object")));
            HttpRequest zhaoUpstream = HttpRequest.newBuilder(zhaoUri).timeout(Duration.ofSeconds(25)).header("Authorization", "Bearer " + zhaoKey)
                .header("Content-Type", "application/json").POST(HttpRequest.BodyPublishers.ofString(zhaoPayload, StandardCharsets.UTF_8)).build();
            HttpResponse<byte[]> zhaoResponse = zhaoAiProtocol.zhaoSend(zhaoHttp, zhaoUpstream);
            zhaoRequire(zhaoResponse.statusCode() == 200, 502, "模型服务暂时不可用，请检查额度或配置");
            var zhaoAnswer = zhaoAiProtocol.zhaoDecode(zhaoJson, zhaoResponse.body(), zhaoKey);
            return zhaoResult.zhaoOk(Map.of("zhaoAnswer", zhaoAnswer.zhaoText(), "zhaoEvents", zhaoEvents.stream().filter(zhaoEvent -> zhaoAnswer.zhaoIds().contains(zhaoEvent.zhaoId)).limit(4).toList(),
                "zhaoMode", "llm", "zhaoModel", zhaoModel, "zhaoDurationMs", (System.nanoTime() - zhaoStarted) / 1000000,
                "zhaoRequestId", UUID.randomUUID().toString(), "zhaoNotice", "已调用实际模型；回答仅作参考，不构成售票承诺。",
                "zhaoUsage", zhaoAnswer.zhaoUsage(), "zhaoResponseFormat", zhaoAnswer.zhaoFormat()));
        } catch (java.net.http.HttpTimeoutException zhaoError) { throw new zhaoFailure(504, "模型响应超时，请稍后重试"); }
        catch (InterruptedException zhaoError) { Thread.currentThread().interrupt(); throw new zhaoFailure(503, "模型请求已中断，请稍后重试"); }
        catch (java.io.IOException zhaoError) { throw new zhaoFailure(502, "模型连接或响应格式异常，请稍后重试"); }
        finally { zhaoSlots.release(); }
    }
}
