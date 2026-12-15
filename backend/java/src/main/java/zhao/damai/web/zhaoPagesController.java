// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
package zhao.damai.web;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.*;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.nio.file.*;
import java.util.Set;

@RestController
public class zhaoPagesController {
    private final Path zhaoRoot;
    private static final Set<String> zhaoPublic = Set.of("index.html", "venues.html", "vip.html", "live.html", "profile.html", "list.html", "detail.html", "login.html", "register.html", "search.html", "about.html", "assistant.html", "orders.html");
    private static final Set<String> zhaoAdmin = Set.of("index.html", "events.html", "categories.html", "users.html", "venues.html", "commerce.html");
    public zhaoPagesController(@Value("${zhao.root}") String zhaoRoot) { this.zhaoRoot = Path.of(zhaoRoot).toAbsolutePath().normalize(); }
    private ResponseEntity<Resource> zhaoFile(Path zhaoPath) {
        if (!Files.isRegularFile(zhaoPath)) throw new zhaoFailure(404, "页面不存在");
        return ResponseEntity.ok().contentType(MediaType.TEXT_HTML).body(new FileSystemResource(zhaoPath));
    }
    @GetMapping("/") public ResponseEntity<Resource> zhaoIndex() { return zhaoFile(zhaoRoot.resolve("index.html")); }
    @GetMapping("/{zhaoName:.+\\.html}") public ResponseEntity<Resource> zhaoPublic(@PathVariable String zhaoName) {
        if (!zhaoPublic.contains(zhaoName)) throw new zhaoFailure(404, "页面不存在"); return zhaoFile(zhaoRoot.resolve(zhaoName));
    }
    @GetMapping("/admin/{zhaoName:.+\\.html}") public ResponseEntity<Resource> zhaoAdmin(@PathVariable String zhaoName) {
        if (!zhaoAdmin.contains(zhaoName)) throw new zhaoFailure(404, "页面不存在"); return zhaoFile(zhaoRoot.resolve("admin").resolve(zhaoName));
    }
    @GetMapping("/assests/fonts/{zhaoName}") public ResponseEntity<Resource> zhaoFont(@PathVariable String zhaoName) {
        if (!Set.of("iconfont.js", "iconfont.css", "iconfont.woff2", "iconfont.woff", "iconfont.ttf", "zhao-navigation.svg").contains(zhaoName)) throw new zhaoFailure(404, "资源不存在");
        MediaType zhaoType = zhaoName.endsWith(".svg") ? MediaType.parseMediaType("image/svg+xml") : zhaoName.endsWith(".js") ? MediaType.parseMediaType("text/javascript;charset=UTF-8") : zhaoName.endsWith(".css") ? MediaType.parseMediaType("text/css;charset=UTF-8") : MediaType.APPLICATION_OCTET_STREAM;
        return ResponseEntity.ok().contentType(zhaoType).body(new FileSystemResource(zhaoRoot.resolve("assests/fonts").resolve(zhaoName)));
    }
}
