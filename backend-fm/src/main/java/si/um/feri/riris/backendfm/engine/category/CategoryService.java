package si.um.feri.riris.backendfm.engine.category;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import si.um.feri.riris.backendfm.persistence.category.Category;
import si.um.feri.riris.backendfm.persistence.category.CategoryRepository;
import java.util.List;
import java.util.UUID;

@Service
public class CategoryService {
    private final CategoryRepository categories;

    public CategoryService(CategoryRepository categories) {
        this.categories = categories;
    }

    public record CategoryView(UUID id, String code, String name, boolean active,
                               Integer dailyGoalMinutes, boolean personal) {}

    public record CategoryInput(String name, Integer dailyGoalMinutes) {}

    @Transactional(readOnly = true)
    public List<CategoryView> available(UUID owner) {
        return categories.findAvailableTo(owner).stream().map(CategoryService::view).toList();
    }

    @Transactional(readOnly = true)
    public List<CategoryView> own(UUID owner) {
        return categories.findByOwnerIdAndActiveTrueOrderByName(owner).stream().map(CategoryService::view).toList();
    }

    @Transactional
    public CategoryView create(UUID owner, CategoryInput input) {
        UUID id = UUID.randomUUID();
        Category category = new Category();
        category.id = id;
        category.code = "P_" + id.toString().replace("-", "");
        category.name = input.name().trim();
        category.active = true;
        category.ownerId = owner;
        category.dailyGoalMinutes = input.dailyGoalMinutes();
        return view(categories.saveAndFlush(category));
    }

    @Transactional
    public CategoryView update(UUID id, UUID owner, CategoryInput input) {
        Category category = ownedActive(id, owner);
        category.name = input.name().trim();
        category.dailyGoalMinutes = input.dailyGoalMinutes();
        return view(categories.saveAndFlush(category));
    }

    @Transactional
    public void deactivate(UUID id, UUID owner) {
        Category category = ownedActive(id, owner);
        category.active = false;
        categories.saveAndFlush(category);
    }

    private Category ownedActive(UUID id, UUID owner) {
        return categories.findById(id)
                .filter(category -> category.active && owner.equals(category.ownerId))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Kategorija ne obstaja."));
    }

    private static CategoryView view(Category category) {
        return new CategoryView(category.id, category.code, category.name, category.active,
                category.dailyGoalMinutes, category.ownerId != null);
    }
}
