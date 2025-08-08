-- Test kullanıcısı oluşturma (Supabase SQL Editor'da çalıştırın)
-- Bu kodu Supabase Dashboard > SQL Editor'da çalıştırın

-- Test kullanıcısı ekleme (eğer auth.users tablosuna direkt erişim varsa)
-- INSERT INTO auth.users (email, encrypted_password, email_confirmed_at, created_at, updated_at)
-- VALUES ('test@example.com', crypt('123456', gen_salt('bf')), NOW(), NOW(), NOW());

-- Alternatif: Supabase Dashboard > Authentication > Users > Add User
-- Email: test@example.com
-- Password: 123456

-- Test hesabı ekleme (kullanıcı ID'sini değiştirin)
-- INSERT INTO public.accounts (name, type, balance, user_id) VALUES 
-- ('Test Cüzdan', 'wallet', 1000.00, 'your-user-id-here');

-- Test işlemi ekleme
-- INSERT INTO public.transactions (type, amount, description, date, account_id, user_id) VALUES 
-- ('income', 5000.00, 'Test Maaş', '2024-01-15', 'account-id-here', 'your-user-id-here');
