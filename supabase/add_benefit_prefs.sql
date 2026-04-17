-- Per-user benefit preferences: enable/disable individual benefits, custom reminder days
-- Run this in the Supabase SQL editor after the main schema

CREATE TABLE IF NOT EXISTS user_benefit_prefs (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  user_card_id    uuid NOT NULL REFERENCES user_cards(id) ON DELETE CASCADE,
  benefit_id      uuid NOT NULL REFERENCES benefits(id) ON DELETE CASCADE,
  enabled         boolean NOT NULL DEFAULT true,
  -- null = use system default (reminder_default_days from benefits table)
  reminder_days_before integer,
  created_at      timestamptz DEFAULT now(),
  updated_at      timestamptz DEFAULT now(),
  UNIQUE (user_card_id, benefit_id)
);

-- RLS: users can only see/edit their own prefs
ALTER TABLE user_benefit_prefs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users manage own benefit prefs"
  ON user_benefit_prefs
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Index for fast lookups
CREATE INDEX idx_ubp_user_card ON user_benefit_prefs (user_card_id);
CREATE INDEX idx_ubp_benefit ON user_benefit_prefs (benefit_id);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER ubp_updated_at
  BEFORE UPDATE ON user_benefit_prefs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
