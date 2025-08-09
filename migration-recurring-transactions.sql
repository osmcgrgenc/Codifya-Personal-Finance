-- Migration: Add Recurring Transactions System
-- Bu dosya Supabase projenizde SQL Editor'da çalıştırılmalıdır

-- Create recurring_transactions table
CREATE TABLE IF NOT EXISTS public.recurring_transactions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NULL,
    frequency VARCHAR(20) NOT NULL CHECK (frequency IN ('DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY')),
    type VARCHAR(50) NOT NULL CHECK (type IN ('INCOME', 'EXPENSE', 'SUBSCRIPTION', 'LOAN_PAYMENT', 'SALARY')),
    category VARCHAR(100),
    description TEXT,
    account_id UUID NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    is_active BOOLEAN DEFAULT true,
    next_execution_date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create recurring_transaction_logs table for tracking executions
CREATE TABLE IF NOT EXISTS public.recurring_transaction_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    recurring_transaction_id UUID NOT NULL REFERENCES public.recurring_transactions(id) ON DELETE CASCADE,
    transaction_id UUID NULL REFERENCES public.transactions(id) ON DELETE SET NULL,
    execution_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('SUCCESS', 'FAILED', 'SKIPPED')),
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on new tables
ALTER TABLE public.recurring_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recurring_transaction_logs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for recurring_transactions
CREATE POLICY "Users can view their own recurring transactions" ON public.recurring_transactions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own recurring transactions" ON public.recurring_transactions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own recurring transactions" ON public.recurring_transactions
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own recurring transactions" ON public.recurring_transactions
    FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for recurring_transaction_logs
CREATE POLICY "Users can view their own recurring transaction logs" ON public.recurring_transaction_logs
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.recurring_transactions rt 
            WHERE rt.id = recurring_transaction_logs.recurring_transaction_id 
            AND rt.user_id = auth.uid()
        )
    );

CREATE POLICY "System can insert recurring transaction logs" ON public.recurring_transaction_logs
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.recurring_transactions rt 
            WHERE rt.id = recurring_transaction_logs.recurring_transaction_id 
            AND rt.user_id = auth.uid()
        )
    );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_recurring_transactions_user_id ON public.recurring_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_recurring_transactions_account_id ON public.recurring_transactions(account_id);
CREATE INDEX IF NOT EXISTS idx_recurring_transactions_next_execution_date ON public.recurring_transactions(next_execution_date);
CREATE INDEX IF NOT EXISTS idx_recurring_transactions_type ON public.recurring_transactions(type);
CREATE INDEX IF NOT EXISTS idx_recurring_transactions_frequency ON public.recurring_transactions(frequency);
CREATE INDEX IF NOT EXISTS idx_recurring_transactions_is_active ON public.recurring_transactions(is_active);

CREATE INDEX IF NOT EXISTS idx_recurring_transaction_logs_recurring_id ON public.recurring_transaction_logs(recurring_transaction_id);
CREATE INDEX IF NOT EXISTS idx_recurring_transaction_logs_execution_date ON public.recurring_transaction_logs(execution_date);
CREATE INDEX IF NOT EXISTS idx_recurring_transaction_logs_status ON public.recurring_transaction_logs(status);

-- Create trigger for updated_at on recurring_transactions
CREATE TRIGGER update_recurring_transactions_updated_at BEFORE UPDATE ON public.recurring_transactions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to calculate next execution date
CREATE OR REPLACE FUNCTION calculate_next_execution_date(
    current_date DATE,
    frequency_type VARCHAR(20)
) RETURNS DATE AS $$
BEGIN
    CASE frequency_type
        WHEN 'DAILY' THEN
            RETURN current_date + INTERVAL '1 day';
        WHEN 'WEEKLY' THEN
            RETURN current_date + INTERVAL '1 week';
        WHEN 'MONTHLY' THEN
            RETURN current_date + INTERVAL '1 month';
        WHEN 'YEARLY' THEN
            RETURN current_date + INTERVAL '1 year';
        ELSE
            RETURN current_date + INTERVAL '1 month';
    END CASE;
END;
$$ LANGUAGE plpgsql;

-- Function to process recurring transactions
CREATE OR REPLACE FUNCTION process_recurring_transactions()
RETURNS TABLE(processed_count INTEGER, failed_count INTEGER) AS $$
DECLARE
    rec_transaction RECORD;
    new_transaction_id UUID;
    processed INTEGER := 0;
    failed INTEGER := 0;
BEGIN
    -- Get all active recurring transactions that should be executed today
    FOR rec_transaction IN 
        SELECT * FROM public.recurring_transactions 
        WHERE is_active = true 
        AND next_execution_date <= CURRENT_DATE
        AND (end_date IS NULL OR end_date >= CURRENT_DATE)
    LOOP
        BEGIN
            -- Check if transaction already exists for today
            IF NOT EXISTS (
                SELECT 1 FROM public.recurring_transaction_logs 
                WHERE recurring_transaction_id = rec_transaction.id 
                AND execution_date = CURRENT_DATE
                AND status = 'SUCCESS'
            ) THEN
                -- Create new transaction
                INSERT INTO public.transactions (
                    type, amount, description, category, date, account_id, user_id
                ) VALUES (
                    CASE rec_transaction.type
                        WHEN 'INCOME' THEN 'income'
                        WHEN 'SALARY' THEN 'salary'
                        WHEN 'EXPENSE' THEN 'expense'
                        WHEN 'SUBSCRIPTION' THEN 'expense'
                        WHEN 'LOAN_PAYMENT' THEN 'expense'
                        ELSE 'expense'
                    END,
                    rec_transaction.amount,
                    rec_transaction.title || COALESCE(' - ' || rec_transaction.description, ''),
                    rec_transaction.category,
                    CURRENT_DATE,
                    rec_transaction.account_id,
                    rec_transaction.user_id
                ) RETURNING id INTO new_transaction_id;

                -- Log successful execution
                INSERT INTO public.recurring_transaction_logs (
                    recurring_transaction_id, transaction_id, execution_date, status
                ) VALUES (
                    rec_transaction.id, new_transaction_id, CURRENT_DATE, 'SUCCESS'
                );

                -- Update next execution date
                UPDATE public.recurring_transactions 
                SET next_execution_date = calculate_next_execution_date(CURRENT_DATE, frequency)
                WHERE id = rec_transaction.id;

                processed := processed + 1;
            ELSE
                -- Log skipped execution
                INSERT INTO public.recurring_transaction_logs (
                    recurring_transaction_id, transaction_id, execution_date, status
                ) VALUES (
                    rec_transaction.id, NULL, CURRENT_DATE, 'SKIPPED'
                );
            END IF;
        EXCEPTION WHEN OTHERS THEN
            -- Log failed execution
            INSERT INTO public.recurring_transaction_logs (
                recurring_transaction_id, transaction_id, execution_date, status, error_message
            ) VALUES (
                rec_transaction.id, NULL, CURRENT_DATE, 'FAILED', SQLERRM
            );
            failed := failed + 1;
        END;
    END LOOP;

    RETURN QUERY SELECT processed, failed;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Insert sample recurring transactions (for testing)
-- Uncomment and modify user_id and account_id values before running

/*
INSERT INTO public.recurring_transactions (
    title, amount, start_date, end_date, frequency, type, category, account_id, user_id, next_execution_date
) VALUES 
(
    'Maaş', 
    80000.00, 
    '2024-01-01', 
    NULL, 
    'MONTHLY', 
    'SALARY', 
    'Gelir', 
    'your-account-id-here', 
    'your-user-id-here',
    '2024-01-01'
),
(
    'Netflix Aboneliği', 
    150.00, 
    '2025-01-01', 
    NULL, 
    'MONTHLY', 
    'SUBSCRIPTION', 
    'Eğlence', 
    'your-account-id-here', 
    'your-user-id-here',
    '2025-01-01'
),
(
    'iPhone 15 Taksit', 
    5000.00, 
    '2025-06-01', 
    '2026-05-01', 
    'MONTHLY', 
    'LOAN_PAYMENT', 
    'Teknoloji', 
    'your-account-id-here', 
    'your-user-id-here',
    '2025-06-01'
);
*/