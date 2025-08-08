# 🏦 Codifya Personal Finance App

Modern kişisel finans yönetimi uygulaması. Next.js 14, TypeScript, Tailwind CSS ve Supabase ile geliştirilmiştir.

## ✨ Özellikler

- 🔐 **Güvenli Kimlik Doğrulama** - Supabase Auth ile kayıt/giriş
- 💰 **Hesap Yönetimi** - Cüzdan, Banka, Kredi Kartı, Multinet hesapları
- 📊 **İşlem Takibi** - Gelir, gider, transfer, maaş işlemleri
- ⏰ **Hatırlatmalar** - Abonelik, fatura, maaş hatırlatmaları
- 📱 **Responsive Tasarım** - Mobil uyumlu arayüz
- 🎨 **Modern UI** - Tailwind CSS ve Shadcn/UI
- 🔒 **Güvenlik** - Row Level Security (RLS) ile veri koruması

## 🚀 Kurulum

### 1. Projeyi Klonlayın
```bash
git clone <repository-url>
cd codifya-personal-finance
```

### 2. Bağımlılıkları Yükleyin
```bash
npm install
```

### 3. Supabase Projesi Oluşturun
1. [Supabase](https://supabase.com) hesabı oluşturun
2. Yeni proje oluşturun
3. Project Settings > API bölümünden URL ve anon key'i alın

### 4. Environment Variables
`.env.local` dosyası oluşturun:
```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 5. Veritabanı Şemasını Kurun
1. Supabase Dashboard > SQL Editor
2. `supabase-schema.sql` dosyasındaki SQL kodunu çalıştırın

### 6. Uygulamayı Başlatın
```bash
npm run dev
```

## 📁 Proje Yapısı

```
src/
├── app/                    # Next.js App Router
│   ├── auth/              # Kimlik doğrulama sayfaları
│   ├── dashboard/         # Ana dashboard
│   ├── accounts/          # Hesap yönetimi
│   ├── transactions/      # İşlem yönetimi
│   ├── reminders/         # Hatırlatmalar
│   └── settings/          # Ayarlar
├── components/            # React bileşenleri
│   ├── ui/               # UI bileşenleri
│   ├── forms/            # Form bileşenleri
│   └── layout/           # Layout bileşenleri
├── lib/                  # Yardımcı kütüphaneler
├── types/                # TypeScript tip tanımları
├── utils/                # Yardımcı fonksiyonlar
└── hooks/                # Custom React hooks
```

## 🗄️ Veritabanı Şeması

### Accounts Tablosu
- `id` - UUID (Primary Key)
- `name` - Hesap adı
- `type` - Hesap türü (wallet, bank, credit_card, multinet)
- `balance` - Bakiye
- `user_id` - Kullanıcı ID (Foreign Key)

### Transactions Tablosu
- `id` - UUID (Primary Key)
- `type` - İşlem türü (income, expense, transfer, salary)
- `amount` - Tutar
- `description` - Açıklama
- `date` - İşlem tarihi
- `account_id` - Hesap ID (Foreign Key)
- `user_id` - Kullanıcı ID (Foreign Key)

### Reminders Tablosu
- `id` - UUID (Primary Key)
- `title` - Başlık
- `type` - Hatırlatma türü (subscription, salary, bill)
- `amount` - Tutar
- `due_date` - Vade tarihi
- `recurring` - Tekrarlayan mı?
- `user_id` - Kullanıcı ID (Foreign Key)

## 🔒 Güvenlik

- **Row Level Security (RLS)** - Her kullanıcı sadece kendi verilerini görebilir
- **Session Kontrolü** - Her sayfada oturum kontrolü
- **Input Validation** - Zod ile form doğrulaması
- **Type Safety** - TypeScript ile tip güvenliği

## 🎨 Teknolojiler

- **Frontend**: Next.js 14, React 19, TypeScript
- **Styling**: Tailwind CSS, Shadcn/UI
- **Backend**: Supabase (Auth, Database, Storage)
- **Forms**: React Hook Form, Zod
- **State Management**: React Hooks

## 📱 Kullanım

### Dashboard
- Toplam bakiye görüntüleme
- Son işlemler listesi
- Yaklaşan hatırlatmalar

### Hesaplar
- Hesap ekleme/düzenleme
- Bakiye takibi
- Hesap türü yönetimi

### İşlemler
- Gelir/gider kaydetme
- Transfer işlemleri
- Maaş kayıtları

### Hatırlatmalar
- Abonelik takibi
- Fatura hatırlatmaları
- Tekrarlayan ödemeler

## 🚀 Deployment

### Vercel (Önerilen)
1. GitHub'a projeyi push edin
2. Vercel'de yeni proje oluşturun
3. Environment variables'ları ekleyin
4. Deploy edin

### Diğer Platformlar
- Netlify
- Railway
- Render

## 🤝 Katkıda Bulunma

1. Fork edin
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit edin (`git commit -m 'Add amazing feature'`)
4. Push edin (`git push origin feature/amazing-feature`)
5. Pull Request oluşturun

## 📄 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

## 📞 İletişim

- GitHub: [@your-username](https://github.com/your-username)
- Email: your-email@example.com

---

⭐ Bu projeyi beğendiyseniz yıldız vermeyi unutmayın!
