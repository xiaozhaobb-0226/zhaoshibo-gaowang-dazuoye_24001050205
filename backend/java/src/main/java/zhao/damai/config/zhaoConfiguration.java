// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
package zhao.damai.config;

import com.baomidou.mybatisplus.annotation.DbType;
import com.baomidou.mybatisplus.extension.plugins.MybatisPlusInterceptor;
import com.baomidou.mybatisplus.extension.plugins.inner.PaginationInnerInterceptor;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.security.SecurityScheme;
import jakarta.servlet.http.*;
import org.slf4j.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.servlet.*;
import org.springframework.web.servlet.config.annotation.*;
import zhao.damai.security.zhaoSecurity;
import java.nio.file.Path;

@Configuration
public class zhaoConfiguration implements WebMvcConfigurer {
    private static final Logger zhaoLog = LoggerFactory.getLogger(zhaoConfiguration.class);
    private final ObjectProvider<zhaoSecurity> zhaoSecurity;
    private final Path zhaoRoot;
    private final Path zhaoUploads;
    @Value("${zhao.examples-enabled:false}") private boolean zhaoExamplesEnabled;
    public zhaoConfiguration(ObjectProvider<zhaoSecurity> zhaoSecurity, @Value("${zhao.root}") String zhaoRoot, @Value("${zhao.uploads}") String zhaoUploads) {
        this.zhaoSecurity = zhaoSecurity; this.zhaoRoot = Path.of(zhaoRoot).toAbsolutePath().normalize(); this.zhaoUploads = Path.of(zhaoUploads).toAbsolutePath().normalize();
    }
    @Bean public MybatisPlusInterceptor zhaoPagination() {
        MybatisPlusInterceptor zhaoInterceptor = new MybatisPlusInterceptor();
        zhaoInterceptor.addInnerInterceptor(new PaginationInnerInterceptor(DbType.MYSQL));
        return zhaoInterceptor;
    }
    @Bean public BCryptPasswordEncoder zhaoPasswords() { return new BCryptPasswordEncoder(12); }
    @Bean public org.springdoc.core.customizers.OpenApiCustomizer zhaoVisibleOperations() {
        return zhaoApi -> {
            if (zhaoExamplesEnabled) return;
            if (zhaoApi.getPaths() != null) zhaoApi.getPaths().keySet().removeIf(zhaoPath -> zhaoPath.startsWith("/api/examples/") || zhaoPath.startsWith("/api/admin/sample-"));
            if (zhaoApi.getComponents() != null && zhaoApi.getComponents().getSchemas() != null) zhaoApi.getComponents().getSchemas().keySet().removeIf(zhaoName -> zhaoName.startsWith("zhaoSample"));
        };
    }
    @Bean public OpenAPI zhaoOpenApi() {
        return new OpenAPI().info(new Info().title("赵士渤 · 大麦Web系统").version("1.0.0").description("真实MySQL持久化；JWT鉴权；本地预约管理，不提供官方出票或资金结算。"))
            .components(new Components().addSecuritySchemes("zhaoBearer", new SecurityScheme().type(SecurityScheme.Type.HTTP).scheme("bearer").bearerFormat("JWT")));
    }
    @Override public void addResourceHandlers(ResourceHandlerRegistry zhaoRegistry) {
        for (String zhaoFolder : new String[]{"css", "js"})
            zhaoRegistry.addResourceHandler("/" + zhaoFolder + "/**").addResourceLocations(zhaoRoot.resolve(zhaoFolder).toUri().toString() + "/");
        zhaoRegistry.addResourceHandler("/assests/images/**").addResourceLocations(zhaoUploads.toUri().toString() + "/", zhaoRoot.resolve("assests/images").toUri().toString() + "/");
        zhaoRegistry.addResourceHandler("/uploads/**").addResourceLocations(zhaoUploads.toUri().toString() + "/");
        zhaoRegistry.addResourceHandler("/assests/videos/**").addResourceLocations(zhaoRoot.resolve("assests/videos").toUri().toString() + "/");
        zhaoRegistry.addResourceHandler("/swagger-ui/**").addResourceLocations("classpath:/META-INF/resources/webjars/swagger-ui/");
    }
    @Override public void addInterceptors(InterceptorRegistry zhaoRegistry) {
        zhaoRegistry.addInterceptor(new HandlerInterceptor() {
            @Override public boolean preHandle(HttpServletRequest zhaoRequest, HttpServletResponse zhaoResponse, Object zhaoHandler) {
                zhaoRequest.setAttribute("zhaoStarted", System.nanoTime());
                zhaoResponse.setHeader("X-Content-Type-Options", "nosniff");
                zhaoResponse.setHeader("Referrer-Policy", "same-origin");
                zhaoResponse.setHeader("X-Frame-Options", "SAMEORIGIN");
                Object zhaoMatched = zhaoRequest.getAttribute(HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE);
                String zhaoPath = zhaoMatched == null ? zhaoRequest.getRequestURI() : zhaoMatched.toString();
                if (zhaoPath.startsWith("/api/")) zhaoResponse.setHeader("Cache-Control", "no-store");
                if (zhaoPath.startsWith("/api/admin/")) zhaoSecurity.getObject().zhaoAdmin(zhaoRequest);
                else if (zhao.damai.security.zhaoAccess.zhaoNeedsUser(zhaoPath, zhaoRequest.getMethod())) zhaoSecurity.getObject().zhaoUser(zhaoRequest);
                Object zhaoVariables = zhaoRequest.getAttribute(HandlerMapping.URI_TEMPLATE_VARIABLES_ATTRIBUTE);
                Object zhaoEntity = zhaoVariables instanceof java.util.Map<?,?> zhaoMap ? zhaoMap.get("zhaoEntity") : null;
                if (!zhaoExamplesEnabled && (zhaoPath.startsWith("/api/examples/") || zhaoPath.startsWith("/api/admin/sample-") || "sample-orders".equals(zhaoEntity) || "sample-reviews".equals(zhaoEntity))) throw new zhao.damai.web.zhaoFailure(404, "当前模式未开放此资源");
                return true;
            }
            @Override public void afterCompletion(HttpServletRequest zhaoRequest, HttpServletResponse zhaoResponse, Object zhaoHandler, Exception zhaoError) {
                if (zhaoRequest.getRequestURI().startsWith("/api/")) {
                    Long zhaoStart = (Long) zhaoRequest.getAttribute("zhaoStarted");
                    zhaoLog.info("http method={} path={} status={} elapsedMs={}", zhaoRequest.getMethod(), zhaoRequest.getRequestURI().replaceAll("[^a-zA-Z0-9/_-]", ""), zhaoResponse.getStatus(), zhaoStart == null ? 0 : (System.nanoTime() - zhaoStart) / 1000000);
                }
            }
        });
    }
}
