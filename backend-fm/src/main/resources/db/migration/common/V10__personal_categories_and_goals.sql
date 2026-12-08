ALTER TABLE category ADD COLUMN owner_id UUID REFERENCES app_user(id);
ALTER TABLE category ADD COLUMN daily_goal_minutes INTEGER;

ALTER TABLE category ADD CONSTRAINT category_owner_goal_consistency
    CHECK ((owner_id IS NULL AND daily_goal_minutes IS NULL)
        OR (owner_id IS NOT NULL AND daily_goal_minutes IS NOT NULL AND daily_goal_minutes > 0));

CREATE INDEX category_owner_active_name ON category(owner_id, active, name);
