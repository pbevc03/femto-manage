package si.um.feri.riris.backendfm.persistence.category;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.UUID;

public interface CategoryRepository extends JpaRepository<Category, UUID> {
    @Query("select c from Category c where c.active = true and (c.ownerId is null or c.ownerId = :owner) order by c.name")
    List<Category> findAvailableTo(@Param("owner") UUID owner);

    List<Category> findByOwnerIdAndActiveTrueOrderByName(UUID ownerId);
}
