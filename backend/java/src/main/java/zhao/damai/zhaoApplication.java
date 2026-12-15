// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
package zhao.damai;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.mybatis.spring.annotation.MapperScan;

@SpringBootApplication
@MapperScan("zhao.damai.mapper")
public class zhaoApplication {
    public static void main(String[] zhaoArguments) {
        SpringApplication.run(zhaoApplication.class, zhaoArguments);
    }
}
