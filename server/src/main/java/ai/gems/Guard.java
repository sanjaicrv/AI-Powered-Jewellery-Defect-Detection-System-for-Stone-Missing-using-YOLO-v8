package ai.gems;

import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
@org.springframework.scheduling.annotation.EnableScheduling
public class Guard {
    public static void main(String[] args) { SpringApplication.run(Guard.class, args); }

    @Bean ApplicationRunner recover(Inspections records, Accounts accounts, SystemLog systemLog) {
        return args -> {
            var interrupted = records.findByStatus("RUNNING");
            for (Inspection row : interrupted) {
                row.status = "FAILED";
                records.save(row);
            }
            accounts.bootstrap();
            systemLog.ready(interrupted.size());
            System.out.println("Ready for local inspections");
        };
    }
}
