package si.um.feri.riris.backendfm.api.category;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import si.um.feri.riris.backendfm.engine.category.CategoryService;
import si.um.feri.riris.backendfm.persistence.user.UserRepository;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {
    public record Input(
            @NotBlank(message = "Ime kategorije je obvezno.")
            @Size(max = 100, message = "Ime kategorije ima največ 100 znakov.") String name,
            @NotNull(message = "Dnevni cilj je obvezen.")
            @Positive(message = "Dnevni cilj mora biti pozitiven.") Integer dailyGoalMinutes) {}

    private final CategoryService service;
    private final UserRepository users;

    public CategoryController(CategoryService service, UserRepository users) {
        this.service = service;
        this.users = users;
    }

    private UUID owner(Authentication auth) {
        return users.findByEmail(auth.getName()).orElseThrow().getId();
    }

    @GetMapping
    public List<CategoryService.CategoryView> available(Authentication auth) {
        return service.available(owner(auth));
    }

    @GetMapping("/mine")
    public List<CategoryService.CategoryView> mine(Authentication auth) {
        return service.own(owner(auth));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CategoryService.CategoryView create(@Valid @RequestBody Input input, Authentication auth) {
        return service.create(owner(auth), new CategoryService.CategoryInput(input.name(), input.dailyGoalMinutes()));
    }

    @PutMapping("/{id}")
    public CategoryService.CategoryView update(@PathVariable UUID id, @Valid @RequestBody Input input, Authentication auth) {
        return service.update(id, owner(auth), new CategoryService.CategoryInput(input.name(), input.dailyGoalMinutes()));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deactivate(@PathVariable UUID id, Authentication auth) {
        service.deactivate(id, owner(auth));
    }
}
