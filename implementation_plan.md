# System Architecture and Database Design for AI Fitness App

## Problem Statement
The current application successfully connects a React frontend to an n8n webhook, generating personalized fitness and nutrition plans based on user input. However, it lacks user authentication, state persistence, and a database. The user wants to:
1. Create a user registration (Sign Up) and login system.
2. Save generated programs to a database so users don't have to re-enter data upon returning.
3. Allow users to view past programs upon login.
4. Provide a "Create New Program" option for generating and saving new plans.

## Architectural Decision

The user asked which backend approach is better:
1.  **n8n as the main Backend (Handling Auth + DB + AI Logic)**
2.  **Custom Node.js/Express Backend (Handling Auth + DB) + n8n as the "AI Engine"**

### Recommendation: Custom Node.js/Express Backend + n8n Engine
**Bu senaryo için kesinlikle kendi Node.js (Express) backend'imizi yazıp, n8n'i sadece bir "Program Üretme Motoru (AI Engine)" olarak kullanmak en doğru ve profesyonel yaklaşımdır.**

Nedenleri:
1.  **Güvenlik (Security):** Kullanıcı şifreleme (bcrypt), yetkilendirme (JWT token), ve oturum yönetimi n8n üzerinde çok zorlama ve güvensiz olur. Express ile standart ve güvenli bir Auth sistemi kurabiliriz.
2.  **Hız ve Performans:** Login olma, geçmiş programları listeleme gibi basit veritabanı okuma işlemleri için n8n webhooklarını tetiklemek gereksiz bir gecikmeye (latency) sebep olur. Express, veritabanından saniyeler içinde veriyi çeker.
3.  **Ölçeklenebilirlik (Scalability):** Proje büyüdüğünde (örneğin şifremi unuttum epostası, profil resmi yükleme, ödeme sistemi ekleme) n8n spagetti haline gelir. Temiz bir API mimarisi (Express) projeyi yönetilebilir kılar.
4.  **İş Bölümü (Separation of Concerns):** 
    *   **Frontend (React):** Sadece arayüzü gösterir.
    *   **Backend (Express):** Veritabanı (PostgreSQL), kullanıcı girişleri, veri doğrulama ve güvenliği yönetir.
    *   **n8n:** Sadece kompleks AI süreçlerini (kullanıcı bilgilerini alıp yapay zekaya sorma ve sonucu dönme) yönetir. Uzman olduğu işi yapar.

## System Flow (Önerilen Akış)

1.  **Kayıt/Giriş (Auth):**
    *   Kullanıcı React'tan (Kullanıcı Adı/Şifre) girer.
    *   Express API'ye istek gider. Express şifreyi doğrular (bcrypt) ve JWT Token üretip React'a döner.
2.  **Geçmiş Programları Görüntüleme:**
    *   Login sonrası React, `/api/programs` endpoint'ine istek atar.
    *   Express API, PostgreSQL'den kullanıcının daha önceki programlarını çeker ve React'a yollar. Ekran açılır.
3.  **Yeni Program Oluşturma (n8n Entegrasyonu):**
    *   Kullanıcı formu doldurup "Oluştur"a basar.
    *   React, formu **Express API**'ye gönderir.
    *   Express API, arka planda **n8n Webhook'una (http://localhost:5678/webhook/...)** bu verileri paslar.
    *   n8n çalışır, AI'dan sonucu alır ve Express API'ye döner.
    *   Express API giden sonucu (Antrenman ve Beslenme programını) PostgreSQL'e **kaydeder**.
    *   Express API sonucu React'a döner, kullanıcı ekranda görür.

## Proposed Changes

### Setup Backend Node.js
We will create a new directory inside the project (or alongside it) for the Express server.
- `mkdir backend`
- `cd backend && npm init -y`
- `npm install express cors pg jsonwebtoken bcrypt dotenv`
- `npm install --save-dev nodemon`

### Database Schema (PostgreSQL)

We will need two tables in PostgreSQL:

#### `users` table
- `id` (UUID, Primary Key)
- `username` (VARCHAR, Unique)
- `password_hash` (VARCHAR)
- `created_at` (TIMESTAMP)

#### `programs` table
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key referencing `users(id)`)
- `form_data` (JSONB - Stores the data user inputted like age, weight, goal)
- `diet_plan` (TEXT)
- `workout_plan` (TEXT)
- `created_at` (TIMESTAMP)

### Backend Endpoints
- `POST /api/auth/register` - Create a new user.
- `POST /api/auth/login` - Authenticate and return JWT.
- `GET /api/programs` - Get all saved programs for the logged-in user.
- `POST /api/programs/generate` - The complex endpoint: Receives user form data -> Calls n8n -> Receives result -> Saves to DB -> Returns result to frontend.

### Frontend Changes (React)
- **Routing Setup:** Introduce `react-router-dom` to manage navigation (`/login`, `/register`, `/dashboard`, `/create-program`).
- **Auth Context:** Create a React Context to manage user state (loggedIn status, token).
- **Dashboard Component:** A new screen showing lightweight cards of previous programs.
- **Update App.js:** Wrap with AuthProvider and Router.
- **Update API Calls:** Point all fetches to `http://localhost:3001/api/...` instead of the proxy to n8n directly.

## User Review Required

> [!IMPORTANT]
> **Veritabanı Kurulumu (PostgreSQL):**
> Kendi bilgisayarında PostgreSQL yüklü mü? Değilse [Neon.tech](https://neon.tech/) veya [Supabase](https://supabase.com/) gibi bir hizmet kullanarak 1 dakikada ücretsiz bir veritabanı adresi almak istersen sana adım adım yardımcı olabilirim. Kendi bilgisayarına kurmak istersen o da uygundur.

> [!NOTE]
> Bu mimari senin için uygunsa, backend klasörünü oluşturup Express API kodlarını yazmaya başlayacağım. Onaylıyor musun?
