# Laundry Management System (LMS) - UI First

Next.js App Router + TypeScript based Laundry Management System UI. Semua data memakai mock service layer (in-memory) agar siap dihubungkan ke backend di fase berikutnya.

## Quick Start

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

## Demo Accounts

Email demo yang tersedia:
- `admin@lms.id`
- `supervisor.central@lms.id`
- `operator.central@lms.id`
- `courier.central@lms.id`

Password default semua akun seed: `laundry123`.

## Tech Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS + shadcn/ui (Radix)
- Redux Toolkit + RTK Query skeleton
- @tanstack/react-table v8
- React Hook Form + Zod
- Recharts

## Folder Structure

```
app/
  (auth)/login
  (app)/dashboard
  (app)/orders
  (app)/customers
  (app)/inventory
  (app)/delivery
  (app)/reports
  (app)/notifications
  (app)/staff
  (app)/outlets
  (app)/settings
src/
  components/
    ui/               # shadcn/ui components
    layout/           # AppShell, Sidebar, Topbar
    data-table/       # reusable DataTable (tanstack)
    shared/           # StatusPill, MoneyText, etc.
  mock/               # seed generators & data store
  services/           # mock service layer (Promise + delay)
  store/              # redux slices + RTK Query baseApi
  types/              # types + zod schemas
  lib/                # utils, permissions
```

## shadcn/ui Setup (Reference)

Project sudah menggunakan struktur shadcn/ui. Jika ingin regenerate komponen:

```bash
npx shadcn@latest init
```

Tambahkan komponen yang dipakai:

```bash
npx shadcn@latest add button input select dialog dropdown-menu tabs badge card table skeleton sheet label
```

## Backend Integration Notes

Semua data diakses via `src/services/*.service.ts`. Saat migrasi ke backend:

1. Ganti implementasi service agar memanggil API nyata.
2. Pertahankan types/DTO di `src/types`.
3. RTK Query baseApi sudah disiapkan di `src/store/api/baseApi.ts`.

## Scripts

- `npm run dev` - start dev server
- `npm run build` - build production
- `npm run start` - run production build

## Notes

- UI-ready dengan mock data, tanpa backend.
- Guards berbasis role ada di `src/components/layout/auth-guard.tsx`.
- Export CSV tersedia di `/reports`.
