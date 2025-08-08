# 🧭 CONTRIBUTING.md – Kişisel Finans Uygulaması Geliştirme Kuralları

Bu döküman, proje boyunca sürdürülebilir, güvenli ve okunabilir bir kod yapısını korumak amacıyla belirlenmiş kuralları içermektedir.

## ✅ 1. Genel Yazılım Kuralları

- **KISS:** Her şeyi mümkün olduğunca basit tut.
- **YAGNI:** Şu anda ihtiyaç duyulmayan özellikleri yazma.
- **DRY:** Kod tekrarından kaçın.
- **Single Responsibility:** Her modül/bileşen yalnızca tek bir işi yapmalı.
- **Type Safety:** TypeScript kullan, Zod ile verileri doğrula.
- **Atomic Design:** UI bileşenleri atomik yaklaşımla tasarlanmalı.
- **Modülerlik:** Feature bazlı klasör yapısı kullanılmalı.
- **Sunucu işlemleri:** Server Actions veya Supabase Edge Functions tercih edilmeli.
- **İsimlendirme:** Fonksiyonlar `camelCase`, componentler `PascalCase`, dosyalar `kebab-case`, API route'lar `snake_case` olmalı.

## 🧾 2. Kod Kalitesi

- `Prettier`, `ESLint`, `Husky` ve `lint-staged` entegre edilmeli.
- Commit öncesi kod kalitesi otomatik kontrol edilmeli.
- Fonksiyonlara JSDoc / TSDoc açıklamaları eklenmeli.
- API response’ları standart yapıda olmalı: `success`, `error`, `message`, `data`

## 🛡️ 3. Güvenlik Kuralları

- Her sayfa için session kontrolü yapılmalı.
- Supabase `row-level security` aktif olmalı.
- Her tabloda `user_id = auth.uid()` policy'si yazılmalı.
- Formlara gelen input'lar Zod ile doğrulanmalı.

## 📱 4. Frontend UI

- Mobile-first responsive tasarım uygulanmalı.
- Dashboard’da şu widget’lar bulunmalı:
  - Toplam bakiye
  - Son işlemler
  - Hatırlatmalar
- Sayfalarda loading skeleton kullanılmalı.
- `Toast` ile bildirim sistemi entegre edilmeli.

## 🔄 5. Veri ve API Yönetimi

- Kullanıcıya özel veriler server actions ile çekilmeli.
- Her işlem loglanabilir (opsiyonel `logs` tablosu).
- Transaction işlemleri atomik olmalı.

## 🔬 6. Kod İnceleme ve Test

- PR açıklamaları yazılmalı, kodlar gözden geçirilmeli.
- Geliştirme `feature/xxx` dallarında yapılmalı.
- Gelişmiş testler için Jest + Testing Library kullanılabilir.
- `.env.local` dosyasında ortam değişkenleri ayrılmalı.

---

Her katkı için teşekkürler! Kod kalitesine gösterdiğin özen bu projenin uzun ömürlü olmasını sağlar 🚀