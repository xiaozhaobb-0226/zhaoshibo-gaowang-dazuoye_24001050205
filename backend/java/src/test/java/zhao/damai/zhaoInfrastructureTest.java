// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
package zhao.damai;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import zhao.damai.web.zhaoErrors;
import zhao.damai.web.zhaoFailure;
import zhao.damai.service.zhaoFiles;
import java.nio.file.*;
import java.io.*;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;

class zhaoInfrastructureTest {
    @TempDir Path zhaoWork;

    @Test void zhaoPaginationUsesMyBatisPlusInterceptor() {
        var zhaoConfig = new zhao.damai.config.zhaoConfiguration(null, ".", zhaoWork.toString());
        assertEquals(1, zhaoConfig.zhaoPagination().getInterceptors().size());
        assertInstanceOf(com.baomidou.mybatisplus.extension.plugins.inner.PaginationInnerInterceptor.class, zhaoConfig.zhaoPagination().getInterceptors().get(0));
    }

    @Test void zhaoBusinessErrorsKeepHttpAndJsonStatusConsistent() {
        for (int zhaoStatus : List.of(400, 401, 403, 404, 409, 429)) {
            var zhaoReply = new zhaoErrors().zhaoBusiness(new zhaoFailure(zhaoStatus, "测试业务拒绝"));
            assertEquals(zhaoStatus, zhaoReply.getStatusCode().value());
            assertNotNull(zhaoReply.getBody()); assertEquals(zhaoStatus, zhaoReply.getBody().code()); assertNull(zhaoReply.getBody().data());
        }
    }

    @Test void zhaoRedisFailureIs503NotUnauthenticated() {
        var zhaoReply = new zhaoErrors().zhaoRedis();
        assertEquals(503, zhaoReply.getStatusCode().value());
        assertNotNull(zhaoReply.getBody()); assertEquals(503, zhaoReply.getBody().code()); assertNull(zhaoReply.getBody().data());
    }

    @Test void zhaoOversizedUploadIs413() {
        var zhaoReply = new zhaoErrors().zhaoLarge();
        assertEquals(413, zhaoReply.getStatusCode().value()); assertNotNull(zhaoReply.getBody()); assertEquals(413, zhaoReply.getBody().code());
    }

    @Test void zhaoDataTimeoutIs503WithoutInternalDetails() {
        var zhaoReply = new zhaoErrors().zhaoTimeout();
        assertEquals(503, zhaoReply.getStatusCode().value()); assertNotNull(zhaoReply.getBody());
        assertEquals(503, zhaoReply.getBody().code()); assertNull(zhaoReply.getBody().data());
        assertFalse(zhaoReply.getBody().message().contains("Exception"));
    }

    @Test void zhaoWrongHttpMethodIs405() {
        var zhaoReply = new zhaoErrors().zhaoMethod();
        assertEquals(405, zhaoReply.getStatusCode().value()); assertNotNull(zhaoReply.getBody()); assertEquals(405, zhaoReply.getBody().code());
    }

    @Test void zhaoImageDimensionsRejectedBeforeLargeDecode() throws IOException {
        var zhaoBytes = new ByteArrayOutputStream();
        var zhaoWriter = new DataOutputStream(zhaoBytes);
        zhaoWriter.write(new byte[]{(byte)137, 80, 78, 71, 13, 10, 26, 10});
        zhaoWriter.writeInt(13);
        var zhaoHeaderBytes = new ByteArrayOutputStream();
        var zhaoHeader = new DataOutputStream(zhaoHeaderBytes);
        zhaoHeader.writeBytes("IHDR"); zhaoHeader.writeInt(4001); zhaoHeader.writeInt(4000);
        zhaoHeader.write(new byte[]{8, 2, 0, 0, 0});
        zhaoWriter.write(zhaoHeaderBytes.toByteArray());
        var zhaoCrc = new java.util.zip.CRC32(); zhaoCrc.update(zhaoHeaderBytes.toByteArray());
        zhaoWriter.writeInt((int)zhaoCrc.getValue());
        var zhaoError = assertThrows(zhaoFailure.class, () -> zhaoFiles.zhaoDecodeImage(zhaoBytes.toByteArray()));
        assertEquals(400, zhaoError.zhaoStatus); assertTrue(zhaoError.getMessage().contains("1600万"));
    }

    @Test void zhaoImageReferencesRejectTraversalAndRequireLocalFile() throws IOException {
        Files.createDirectories(zhaoWork.resolve("assests/images"));
        var zhaoFiles = new zhaoFiles(zhaoWork.toString(), zhaoWork.resolve("uploads").toString(), null);
        for (String zhaoName : List.of("../secret.png", "https://example.org/zhao-image.png", "zhao-absent.png")) {
            assertEquals(400, assertThrows(zhaoFailure.class, () -> zhaoFiles.zhaoCheck(zhaoName)).zhaoStatus);
        }
        Files.write(zhaoWork.resolve("assests/images/zhao-local.png"), new byte[]{1});
        assertDoesNotThrow(() -> zhaoFiles.zhaoCheck("zhao-local.png"));
        assertEquals(List.of("zhao-local.png"), zhaoFiles.zhaoImages());
    }
}
