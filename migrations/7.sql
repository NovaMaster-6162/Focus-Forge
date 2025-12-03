
CREATE TABLE shared_progress (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  partner_id INTEGER NOT NULL,
  shared_date DATE NOT NULL,
  tasks_completed INTEGER DEFAULT 0,
  focus_minutes INTEGER DEFAULT 0,
  message TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_shared_progress_user_id ON shared_progress(user_id);
CREATE INDEX idx_shared_progress_partner_id ON shared_progress(partner_id);
