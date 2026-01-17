-- Migration: Fix question_id type from INTEGER to VARCHAR
-- This fixes the error: 'invalid input syntax for type integer: "A1"'

-- Step 1: Drop the existing table if it has data issues
-- (Only if you don't have important data to preserve)
-- DROP TABLE IF EXISTS test_responses CASCADE;

-- Step 2: Alter the column type from INTEGER to VARCHAR
-- This is the safer option if you want to preserve data
ALTER TABLE test_responses 
    ALTER COLUMN question_id TYPE VARCHAR(10) 
    USING question_id::VARCHAR;

-- Step 3: Verify the change
-- You can run this query to confirm the column type:
-- SELECT column_name, data_type 
-- FROM information_schema.columns 
-- WHERE table_name = 'test_responses' AND column_name = 'question_id';

