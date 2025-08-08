-- Migration Script: Add Missing Columns
-- Bu script mevcut veritabanına eksik kolonları ekler
-- Supabase SQL Editor'da çalıştırın

-- Add missing columns to accounts table
ALTER TABLE public.accounts 
ADD COLUMN IF NOT EXISTS currency VARCHAR(3) DEFAULT 'TRY',
ADD COLUMN IF NOT EXISTS description TEXT;

-- Add missing columns to transactions table
ALTER TABLE public.transactions 
ADD COLUMN IF NOT EXISTS category VARCHAR(100);

-- Add missing columns to reminders table
ALTER TABLE public.reminders 
ADD COLUMN IF NOT EXISTS is_completed BOOLEAN DEFAULT false;

-- Create indexes for new columns
CREATE INDEX IF NOT EXISTS idx_transactions_category ON public.transactions(category);
CREATE INDEX IF NOT EXISTS idx_reminders_is_completed ON public.reminders(is_completed);

-- Update existing reminders to have is_completed = false if NULL
UPDATE public.reminders 
SET is_completed = false 
WHERE is_completed IS NULL;

-- Update existing accounts to have currency = 'TRY' if NULL
UPDATE public.accounts 
SET currency = 'TRY' 
WHERE currency IS NULL;

-- Verify the changes
SELECT 'accounts' as table_name, column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'accounts' AND table_schema = 'public'
ORDER BY ordinal_position;

SELECT 'transactions' as table_name, column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'transactions' AND table_schema = 'public'
ORDER BY ordinal_position;

SELECT 'reminders' as table_name, column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'reminders' AND table_schema = 'public'
ORDER BY ordinal_position;