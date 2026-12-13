-- Records which page a broker link was clicked from. Additive: existing rows keep a null page.
ALTER TABLE broker_clicks ADD COLUMN IF NOT EXISTS source_page TEXT;
CREATE INDEX IF NOT EXISTS broker_clicks_clicked_at_idx ON broker_clicks (clicked_at);
