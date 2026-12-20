-- Swasthya Saathi core schema (ALGORITHM.md section 6)
CREATE TABLE sources (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, url TEXT, licence TEXT, parser TEXT, schedule TEXT, last_hash TEXT, last_fetched TEXT
);
CREATE TABLE data_versions (version INTEGER PRIMARY KEY, note TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);

CREATE TABLE diseases (
  id TEXT PRIMARY KEY, icd_code TEXT, name_en TEXT NOT NULL, name_hi TEXT NOT NULL, category TEXT,
  notifiable INTEGER DEFAULT 0, summary_en TEXT, summary_hi TEXT, self_care TEXT, prevention TEXT,
  when_to_see_doctor TEXT, severity INTEGER DEFAULT 1, prevalence REAL DEFAULT 0.01,
  source_id INTEGER REFERENCES sources(id), source_name TEXT, source_url TEXT, retrieved_on TEXT,
  reviewed_by TEXT, reviewed_on TEXT, is_sample INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE symptoms (
  id TEXT PRIMARY KEY, name_en TEXT NOT NULL, name_hi TEXT NOT NULL, synonyms_json TEXT DEFAULT '[]', body_area TEXT, icon TEXT,
  is_sample INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE disease_symptom (
  disease_id TEXT NOT NULL REFERENCES diseases(id), symptom_id TEXT NOT NULL REFERENCES symptoms(id),
  weight REAL NOT NULL CHECK (weight BETWEEN 0 AND 1), is_core INTEGER DEFAULT 0, is_red_flag INTEGER DEFAULT 0, typical_onset_days INTEGER,
  PRIMARY KEY (disease_id, symptom_id)
);
CREATE TABLE disease_context (disease_id TEXT NOT NULL REFERENCES diseases(id), state TEXT NOT NULL, month INTEGER NOT NULL, prevalence REAL, season_mult REAL DEFAULT 1, PRIMARY KEY (disease_id, state, month));
CREATE TABLE outbreaks (disease_id TEXT NOT NULL, district TEXT NOT NULL, week TEXT NOT NULL, cases INTEGER NOT NULL, source_id INTEGER, PRIMARY KEY (disease_id, district, week));
CREATE TABLE weather_rules (
  id TEXT PRIMARY KEY, conditions_json TEXT NOT NULL, diseases_json TEXT NOT NULL, base_level TEXT NOT NULL CHECK (base_level IN ('green','yellow','orange','red')),
  why_en TEXT, why_hi TEXT, precautions_en TEXT, precautions_hi TEXT, vulnerable_json TEXT DEFAULT '[]', is_sample INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE drugs (
  drug_id TEXT PRIMARY KEY, brand_name TEXT NOT NULL, generic_name TEXT, composition TEXT, strength TEXT, form TEXT, manufacturer TEXT,
  therapeutic_class TEXT, uses_en TEXT, uses_hi TEXT, schedule TEXT, cautions_en TEXT, cautions_hi TEXT, pregnancy_note TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','banned','recalled')),
  jan_aushadhi_equivalent TEXT, approx_mrp REAL, gtin TEXT, source TEXT, last_verified TEXT, condition_tags TEXT,
  is_sample INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX idx_drugs_gtin ON drugs(gtin);
CREATE VIRTUAL TABLE drugs_fts USING fts5(brand_name, generic_name, content='drugs', content_rowid='rowid');
CREATE TRIGGER drugs_ai AFTER INSERT ON drugs BEGIN INSERT INTO drugs_fts(rowid, brand_name, generic_name) VALUES (new.rowid, new.brand_name, new.generic_name); END;
CREATE TRIGGER drugs_ad AFTER DELETE ON drugs BEGIN INSERT INTO drugs_fts(drugs_fts, rowid, brand_name, generic_name) VALUES ('delete', old.rowid, old.brand_name, old.generic_name); END;
CREATE TRIGGER drugs_au AFTER UPDATE ON drugs BEGIN
  INSERT INTO drugs_fts(drugs_fts, rowid, brand_name, generic_name) VALUES ('delete', old.rowid, old.brand_name, old.generic_name);
  INSERT INTO drugs_fts(rowid, brand_name, generic_name) VALUES (new.rowid, new.brand_name, new.generic_name);
END;

CREATE VIRTUAL TABLE diseases_fts USING fts5(name_en, name_hi, summary_en, summary_hi);

CREATE TABLE facilities (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, type TEXT, layer TEXT NOT NULL CHECK (layer IN ('govt','pmjay','janaushadhi','pharmacy')),
  lat REAL NOT NULL, lon REAL NOT NULL, cell_id INTEGER, district TEXT, state TEXT, phone TEXT, hours TEXT, ayushman INTEGER DEFAULT 0,
  source TEXT NOT NULL, last_verified TEXT
);
CREATE INDEX idx_fac_cell ON facilities(cell_id, layer);

CREATE TABLE helplines (id TEXT PRIMARY KEY, name_en TEXT, name_hi TEXT, number TEXT NOT NULL, scope TEXT DEFAULT 'national', hours TEXT, last_verified TEXT);
CREATE TABLE feedback (id INTEGER PRIMARY KEY, helpful INTEGER, doctor_said TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP); -- anonymous
CREATE TABLE staging_outbreaks (id INTEGER PRIMARY KEY, source_id INTEGER, payload_json TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', reason TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
