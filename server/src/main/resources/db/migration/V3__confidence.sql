UPDATE settings SET confidence=0.50 WHERE confidence=0.25;
ALTER TABLE detections ADD COLUMN threshold DOUBLE;
UPDATE detections d JOIN inspections i ON i.id=d.inspection_id SET d.threshold=i.confidence;
ALTER TABLE detections MODIFY threshold DOUBLE NOT NULL;
