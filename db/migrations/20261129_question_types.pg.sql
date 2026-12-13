-- Adds the hotspot and dragdrop question types (PostgreSQL). Safe to re-run.
ALTER TABLE question_bank DROP CONSTRAINT IF EXISTS question_bank_question_type_check;
ALTER TABLE question_bank ADD CONSTRAINT question_bank_question_type_check
  CHECK (question_type IN ('single','multi','true_false','hotspot','dragdrop'));

ALTER TABLE question_import_items DROP CONSTRAINT IF EXISTS question_import_items_question_type_check;
ALTER TABLE question_import_items ADD CONSTRAINT question_import_items_question_type_check
  CHECK (question_type IN ('single','multi','true_false','hotspot','dragdrop'));
