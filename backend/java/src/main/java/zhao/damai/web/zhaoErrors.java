// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
package zhao.damai.web;

import jakarta.validation.ConstraintViolationException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;
import org.springframework.web.servlet.resource.NoResourceFoundException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.servlet.NoHandlerFoundException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.data.redis.RedisConnectionFailureException;

@RestControllerAdvice
public class zhaoErrors {
    private static final Logger zhaoLog = LoggerFactory.getLogger(zhaoErrors.class);
    @ExceptionHandler(zhaoFailure.class)
    public ResponseEntity<zhaoResult> zhaoBusiness(zhaoFailure zhaoError) {
        return zhaoReply(zhaoError.zhaoStatus, zhaoError.getMessage());
    }
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<zhaoResult> zhaoValidation(MethodArgumentNotValidException zhaoError) {
        String zhaoMessage = zhaoError.getBindingResult().getFieldErrors().stream()
            .map(zhaoField -> zhaoField.getField() + ": " + zhaoField.getDefaultMessage()).findFirst().orElse("参数不符合要求");
        return zhaoReply(400, zhaoMessage);
    }
    @ExceptionHandler({HttpMessageNotReadableException.class, ConstraintViolationException.class, MethodArgumentTypeMismatchException.class})
    public ResponseEntity<zhaoResult> zhaoInvalid(Exception zhaoError) { return zhaoReply(400, "请求格式或参数不正确"); }
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<zhaoResult> zhaoConflict() { return zhaoReply(409, "记录重复或仍被业务数据引用，请检查后重试"); }
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<zhaoResult> zhaoLarge() { return zhaoReply(413, "上传文件不得超过5MB"); }
    @ExceptionHandler(MissingServletRequestPartException.class)
    public ResponseEntity<zhaoResult> zhaoMissingFile() { return zhaoReply(400, "请选择上传文件，并使用zhaoFile字段提交"); }
    @ExceptionHandler(MultipartException.class)
    public ResponseEntity<zhaoResult> zhaoMultipart() { return zhaoReply(400, "上传请求格式不正确，请使用完整的multipart/form-data及boundary重新提交"); }
    @ExceptionHandler(HttpMediaTypeNotSupportedException.class)
    public ResponseEntity<zhaoResult> zhaoMediaType() { return zhaoReply(415, "请求内容类型不支持，请使用接口要求的Content-Type；图片上传须使用multipart/form-data"); }
    @ExceptionHandler({NoResourceFoundException.class, NoHandlerFoundException.class})
    public ResponseEntity<zhaoResult> zhaoMissing() { return zhaoReply(404, "页面或资源不存在"); }
    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<zhaoResult> zhaoMethod() { return zhaoReply(405, "请求方法不支持"); }
    @ExceptionHandler(RedisConnectionFailureException.class)
    public ResponseEntity<zhaoResult> zhaoRedis() { return zhaoReply(503, "Redis服务不可用，请检查本机服务"); }
    @ExceptionHandler(org.springframework.dao.QueryTimeoutException.class)
    public ResponseEntity<zhaoResult> zhaoTimeout() { return zhaoReply(503, "数据服务响应超时，请稍后重试"); }
    @ExceptionHandler(Exception.class)
    public ResponseEntity<zhaoResult> zhaoUnexpected(Exception zhaoError) {
        zhaoLog.error("请求处理失败 type={}", zhaoError.getClass().getSimpleName());
        return zhaoReply(500, "服务器处理失败，请联系管理员查看运行状态");
    }
    private ResponseEntity<zhaoResult> zhaoReply(int zhaoStatus, String zhaoMessage) {
        return ResponseEntity.status(zhaoStatus).body(new zhaoResult(zhaoStatus, zhaoMessage, null));
    }
}
