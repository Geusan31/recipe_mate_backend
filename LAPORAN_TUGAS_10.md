# TUGAS PPW - WEEK 10

**Disusun Oleh:**  
Geusan Edurais Aria Daffa / 103122400026  
SE - 08 - 01  

**Dosen Pengampu:**  
Arif Amrulloh, S.Kom., M.Kom.  

**PROGRAM STUDI S1 SOFTWARE ENGINEERING**  
**FAKULTAS INFORMATIKA**  
**TELKOM UNIVERSITY PURWOKERTO**  
**2026**

---

## Tahapan Implementasi REST API + PostgreSQL + ORM (Prisma)

### 1. Persiapan Server PostgreSQL Lokal & Pembuatan Basis Data
Database `recipe_mate_db` dibuat pada server PostgreSQL lokal menggunakan perintah `psql`.

**Tangkapan Layar Pembuatan Database PostgreSQL:**  
![Create Database](docs/screenshots/t10_terminal_01_create_db.png)

---

### 2. Perancangan Model Prisma (`prisma/schema.prisma`)
Model `Recipe` dirancang pada `prisma/schema.prisma` sesuai entitas utama aplikasi **RecipeMate** dan dipetakan ke tabel `recipes` di PostgreSQL.

**Tangkapan Layar Kode `prisma/schema.prisma`:**  
![Schema Prisma](docs/screenshots/t10_code_01_schema_prisma.png)

---

### 3. Migrasi Awal Prisma (`npx prisma migrate dev`)
Migrasi awal dijalankan untuk membentuk tabel `recipes` secara permanen di PostgreSQL.

**Tangkapan Layar Terminal Migrasi Prisma:**  
![Prisma Migrate](docs/screenshots/t10_terminal_02_prisma_migrate.png)

**Tangkapan Layar Verifikasi Tabel & Data di PostgreSQL:**  
![Psql Verify](docs/screenshots/t10_terminal_03_psql_verify.png)

---

### 4. Pembuatan `PrismaService` & Integrasi ke `RecipesService`
`PrismaService` dibuat sebagai global provider (`@Global()`) pada `src/prisma/prisma.service.ts`, lalu diinjeksikan ke `RecipesService` untuk menggantikan penyimpanan array in-memory tanpa mengubah kode `RecipesController`.

**Tangkapan Layar Kode `PrismaService`:**  
![Prisma Service](docs/screenshots/t10_code_02_prisma_service.png)

---

### 5. Tampilan Aplikasi Fullstack (Desktop & Mobile)
Seluruh operasi CRUD (`GET`, `POST`, `PATCH`, `DELETE`) berjalan menggunakan Prisma Client dan tersimpan permanen di PostgreSQL.

**Tangkapan Layar Tampilan Desktop (`/kelola-resep`):**  
![Desktop View](docs/screenshots/t10_desktop_kelola_resep.png)

**Tangkapan Layar Tampilan Mobile (`/kelola-resep`):**  
![Mobile View](docs/screenshots/t10_mobile_kelola_resep.png)

---

### 6. Tautan Repository GitHub
- **Repository Backend NestJS + Prisma:** [https://github.com/Geusan31/recipe_mate_backend](https://github.com/Geusan31/recipe_mate_backend)  
- **Repository Frontend React:** [https://github.com/Geusan31/recipe_mate](https://github.com/Geusan31/recipe_mate)
