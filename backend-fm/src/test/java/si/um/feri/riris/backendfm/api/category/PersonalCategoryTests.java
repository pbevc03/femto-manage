package si.um.feri.riris.backendfm.api.category;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import si.um.feri.riris.backendfm.persistence.activity.ActivityRepository;
import si.um.feri.riris.backendfm.persistence.category.Category;
import si.um.feri.riris.backendfm.persistence.category.CategoryRepository;
import si.um.feri.riris.backendfm.persistence.user.User;
import si.um.feri.riris.backendfm.persistence.user.UserRepository;
import java.util.UUID;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class PersonalCategoryTests {
    @Autowired MockMvc mvc;
    @Autowired UserRepository users;
    @Autowired CategoryRepository categories;
    @Autowired ActivityRepository activities;

    private User account() {
        return users.saveAndFlush(new User(UUID.randomUUID() + "@example.test", "hash", User.Role.USER));
    }

    private Category create(String email, String name, int goal) throws Exception {
        mvc.perform(post("/api/categories").with(user(email)).with(csrf())
                        .contentType("application/json")
                        .content("{\"name\":\"" + name + "\",\"dailyGoalMinutes\":" + goal + "}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value(name))
                .andExpect(jsonPath("$.dailyGoalMinutes").value(goal))
                .andExpect(jsonPath("$.personal").value(true));
        return categories.findByOwnerIdAndActiveTrueOrderByName(users.findByEmail(email).orElseThrow().getId())
                .stream().filter(category -> category.name.equals(name)).findFirst().orElseThrow();
    }

    @Test
    void createsListsUpdatesAndDeactivatesPersonalCategoriesWithoutLosingHistory() throws Exception {
        User owner = account();
        Category category = create(owner.getEmail(), "Študij", 90);
        assertThat(categories.findAll().stream().filter(item -> item.ownerId == null).map(item -> item.code))
                .contains("WORK", "MOVEMENT", "GROWTH", "RELATIONSHIPS", "REST", "CREATIVITY");

        mvc.perform(get("/api/categories/mine").with(user(owner.getEmail())))
                .andExpect(status().isOk()).andExpect(jsonPath("$[0].name").value("Študij"));
        mvc.perform(get("/api/journal/day?date=2026-12-08&zone=Europe/Ljubljana").with(user(owner.getEmail())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totals[?(@.categoryId == '" + category.id + "')].dailyGoalMinutes").value(90));
        mvc.perform(put("/api/categories/" + category.id).with(user(owner.getEmail())).with(csrf())
                        .contentType("application/json").content("{\"name\":\"Branje\",\"dailyGoalMinutes\":120}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.name").value("Branje"))
                .andExpect(jsonPath("$.dailyGoalMinutes").value(120));

        mvc.perform(post("/api/activities").with(user(owner.getEmail())).with(csrf())
                        .contentType("application/json").content(activityPayload(category.id)))
                .andExpect(status().isCreated());
        var activity = activities.findAll().stream().filter(item -> item.categoryId.equals(category.id)).findFirst().orElseThrow();

        mvc.perform(delete("/api/categories/" + category.id).with(user(owner.getEmail())).with(csrf()))
                .andExpect(status().isNoContent());
        assertThat(categories.findById(category.id).orElseThrow().active).isFalse();
        assertThat(activities.findById(activity.id)).isPresent();
        mvc.perform(get("/api/activities/" + activity.id).with(user(owner.getEmail())))
                .andExpect(status().isOk()).andExpect(jsonPath("$.categoryName").value("Branje"));
        mvc.perform(get("/api/categories").with(user(owner.getEmail())))
                .andExpect(status().isOk()).andExpect(jsonPath("$[?(@.id == '" + category.id + "')]").doesNotExist());
    }

    @Test
    void validatesGoalsAndPreventsCrossUserReadsWritesAndActivityUse() throws Exception {
        User owner = account(), other = account();
        Category category = create(owner.getEmail(), "Tek", 30);
        mvc.perform(post("/api/categories").with(user(owner.getEmail())).with(csrf())
                        .contentType("application/json").content("{\"name\":\"  \",\"dailyGoalMinutes\":0}"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fields.name").exists())
                .andExpect(jsonPath("$.fields.dailyGoalMinutes").exists());
        mvc.perform(get("/api/categories/mine").with(user(other.getEmail())))
                .andExpect(status().isOk()).andExpect(jsonPath("$[?(@.id == '" + category.id + "')]").doesNotExist());
        mvc.perform(put("/api/categories/" + category.id).with(user(other.getEmail())).with(csrf())
                        .contentType("application/json").content("{\"name\":\"Tuja\",\"dailyGoalMinutes\":10}"))
                .andExpect(status().isNotFound());
        mvc.perform(delete("/api/categories/" + category.id).with(user(other.getEmail())).with(csrf()))
                .andExpect(status().isNotFound());
        mvc.perform(post("/api/activities").with(user(other.getEmail())).with(csrf())
                        .contentType("application/json").content(activityPayload(category.id)))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fields.categoryId").exists());
        assertThat(categories.findById(category.id).orElseThrow().active).isTrue();
    }

    private String activityPayload(UUID categoryId) {
        return "{\"title\":\"Tek\",\"startAt\":\"2026-12-08T09:00:00Z\",\"endAt\":\"2026-12-08T09:30:00Z\",\"categoryId\":\""
                + categoryId + "\",\"confirmOverlap\":true}";
    }
}
