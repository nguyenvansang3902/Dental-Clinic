ALTER TABLE service_staff ADD COLUMN assigned BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE price_items ADD COLUMN note TEXT NULL;
INSERT INTO settings (id,name,value,updated_utc) VALUES (UUID(),'catalog',JSON_OBJECT('revision',0,'hidden',JSON_ARRAY()),UTC_TIMESTAMP(3));
