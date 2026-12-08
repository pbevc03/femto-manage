package si.um.feri.riris.backendfm.persistence.category;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import java.util.UUID;

@Entity
public class Category {
    @Id public UUID id;
    public String code;
    public String name;
    public boolean active;
    @Column(name = "owner_id") public UUID ownerId;
    @Column(name = "daily_goal_minutes") public Integer dailyGoalMinutes;
}
