// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
package zhao.damai.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.transaction.support.*;
import zhao.damai.mapper.zhaoFileMapper;
import zhao.damai.model.zhaoEntities.zhaoFile;
import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;
import javax.imageio.stream.MemoryCacheImageInputStream;
import java.awt.image.BufferedImage;
import java.io.*;
import java.nio.file.*;
import java.time.LocalDateTime;
import java.util.*;
import static zhao.damai.web.zhaoFailure.zhaoRequire;

@Service
public class zhaoFiles {
    private final Path zhaoRoot;
    private final Path zhaoUploads;
    private final zhaoFileMapper zhaoFiles;
    public zhaoFiles(@Value("${zhao.root}") String zhaoRoot, @Value("${zhao.uploads}") String zhaoUploads, zhaoFileMapper zhaoFiles) throws IOException {
        this.zhaoRoot = Path.of(zhaoRoot).toAbsolutePath().normalize(); this.zhaoUploads = Path.of(zhaoUploads).toAbsolutePath().normalize(); this.zhaoFiles = zhaoFiles;
        Files.createDirectories(this.zhaoUploads);
    }
    public void zhaoCheck(String zhaoName) {
        zhaoRequire(zhaoName != null && zhaoName.matches("zhao-[a-z0-9-]+\\.(jpg|png|webp|svg)"), 400, "图片名称无效");
        zhaoRequire(Files.isRegularFile(zhaoUploads.resolve(zhaoName)) || Files.isRegularFile(zhaoRoot.resolve("assests/images").resolve(zhaoName)), 400, "图片文件不存在，请先上传");
    }
    public List<String> zhaoImages() throws IOException {
        List<String> zhaoResult = new ArrayList<>();
        for (Path zhaoDirectory : List.of(zhaoRoot.resolve("assests/images"), zhaoUploads)) try (var zhaoPaths = Files.list(zhaoDirectory)) {
            zhaoPaths.filter(Files::isRegularFile).map(zhaoPath -> zhaoPath.getFileName().toString()).filter(zhaoName -> zhaoName.matches("zhao-[a-z0-9-]+\\.(jpg|png|webp|svg)")).forEach(zhaoResult::add);
        }
        return zhaoResult.stream().distinct().sorted().toList();
    }
    public static BufferedImage zhaoDecodeImage(byte[] zhaoBytes) {
        BufferedImage zhaoImage;
        try (ImageInputStream zhaoStream = new MemoryCacheImageInputStream(new ByteArrayInputStream(zhaoBytes))) {
            Iterator<ImageReader> zhaoReaders = ImageIO.getImageReaders(zhaoStream);
            zhaoRequire(zhaoReaders.hasNext(), 400, "文件内容不是有效图片");
            ImageReader zhaoReader = zhaoReaders.next();
            try {
                String zhaoFormat = zhaoReader.getFormatName().toLowerCase(Locale.ROOT);
                zhaoRequire(Set.of("png", "jpeg", "jpg").contains(zhaoFormat), 400, "仅接受PNG或JPEG，不接受SVG和可执行文件");
                zhaoReader.setInput(zhaoStream);
                int zhaoWidth = zhaoReader.getWidth(0), zhaoHeight = zhaoReader.getHeight(0);
                zhaoRequire(zhaoWidth > 0 && zhaoHeight > 0 && (long) zhaoWidth * zhaoHeight <= 16000000, 400, "图片尺寸超出1600万像素限制");
                zhaoImage = zhaoReader.read(0);
                zhaoRequire(zhaoImage != null, 400, "图片无法解码，请重新选择完整的PNG或JPEG图片");
            } finally { zhaoReader.dispose(); }
        } catch (IOException zhaoError) {
            throw new zhao.damai.web.zhaoFailure(400, "图片内容损坏或不完整，请重新选择PNG或JPEG图片");
        }
        return zhaoImage;
    }
    @Transactional(rollbackFor = IOException.class) public zhaoFile zhaoUpload(MultipartFile zhaoInput, String zhaoUserId) throws IOException {
        zhaoRequire(!zhaoInput.isEmpty(), 400, "请选择非空的PNG或JPEG图片");
        zhaoRequire(zhaoInput.getSize() <= 5 * 1024 * 1024, 413, "上传文件不得超过5MB");
        BufferedImage zhaoImage = zhaoDecodeImage(zhaoInput.getBytes());
        String zhaoName = "zhao-upload-" + UUID.randomUUID().toString().replace("-", "") + ".png";
        Path zhaoTarget = zhaoUploads.resolve(zhaoName);
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override public void afterCompletion(int zhaoStatus) { if (zhaoStatus != STATUS_COMMITTED) try { Files.deleteIfExists(zhaoTarget); } catch (IOException zhaoError) { throw new IllegalStateException("回滚上传文件清理失败"); } }
        });
        if (!ImageIO.write(zhaoImage, "png", zhaoTarget.toFile())) throw new IOException("PNG编码器不可用");
        zhaoFile zhaoFile = new zhaoFile(); zhaoFile.zhaoUserId = zhaoUserId; zhaoFile.zhaoFilename = zhaoName;
        zhaoFile.zhaoSize = Files.size(zhaoTarget); zhaoFile.zhaoCreatedAt = LocalDateTime.now(); zhaoFiles.insert(zhaoFile);
        return zhaoFile;
    }
}
