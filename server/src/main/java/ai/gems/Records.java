package ai.gems;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

@MappedSuperclass
abstract class Row {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
}

@Entity @Table(name="users")
class Account extends Row {
    @Version @JsonIgnore public Long lockVersion;
    public String email, name, role;
    @JsonIgnore public String passwordHash;
    @JsonIgnore public int revision;
    public boolean active = true;
    boolean admin() { return "ADMIN".equals(role); }
}

@Entity @Table(name="inspections")
class Inspection extends Row {
    public Long inspectorId;
    public Instant created = Instant.now();
    public String type, model, status = "RUNNING";
    public int count, frames, resolution;
    public double ms, confidence;
    public boolean verified;
}

@Entity @Table(name="detections")
class Detection extends Row {
    public Long inspectionId;
    public Instant created = Instant.now();
    public String label;
    public double threshold, score, x1, y1, x2, y2;
    public long offsetMs;
    public int frameNumber;
}

@Entity @Table(name="inspection_files")
class Evidence extends Row {
    public Long inspectionId;
    @JsonIgnore public String path;
    public String kind, mime;
    public int frameNumber;
}

@Entity @Table(name="audit_logs")
class Audit extends Row {
    public Long actor;
    public String action;
    public Instant created = Instant.now();
}

@Entity @Table(name="settings")
class Settings {
    @Id public Long id = 1L;
    public double confidence;
    public int resolution;
    public boolean registration, autoCapture;
}

interface Users extends JpaRepository<Account,Long> {
    Optional<Account> findByEmail(String email);
    boolean existsByRole(String role);
}
interface Inspections extends JpaRepository<Inspection,Long> {
    @org.springframework.data.jpa.repository.Query(value="""
        select i.*,u.name as inspector, date_format(i.created,'%Y-%m-%dT%H:%i:%s.%fZ') as created_utc,
         (select avg(d.score) from detections d where d.inspection_id=i.id) as score,
         (select min(f.id) from inspection_files f where f.inspection_id=i.id and f.kind='ANNOTATED') as thumbnail,
         (select count(*) from inspection_files f where f.inspection_id=i.id and f.kind='REPORT') as reports
        from inspections i join users u on u.id=i.inspector_id
        where :admin=true or i.inspector_id=:owner order by i.id desc
        """,nativeQuery=true)
    List<Map<String,Object>> summaries(Long owner, boolean admin);
    List<Inspection> findByInspectorIdOrderByIdDesc(Long id);
    List<Inspection> findAllByOrderByIdDesc();
    List<Inspection> findByStatus(String status);
}
interface Detections extends JpaRepository<Detection,Long> {
    List<Detection> findByInspectionId(Long id);
}
interface FilesRepo extends JpaRepository<Evidence,Long> {
    List<Evidence> findByInspectionId(Long id);
}
interface Logs extends JpaRepository<Audit,Long> {
    List<Audit> findTop500ByOrderByIdDesc();
}
interface ConfigRepo extends JpaRepository<Settings,Long> {}
