# OEL web app prototype

Next.js 16 + Payload CMS 3 + SQLite.

## Start

```bash
npm install
npm run dev        # http://localhost:3000, panel: /admin
npm run seed       # opcjonalnie: przykładowe dane (czyści itemy, publikacje, obrazy, PDF-y)
```

Konfiguracja w `.env` (`DATABASE_URL`, `PAYLOAD_SECRET`). Baza: `oel.db`, pliki: `uploads/`.

## Struktura

- `/` — duży tytuł + 3 elementy otwierające okienka-dymki (content: panel → Strona główna)
- `/galeria`, `/galeria/[id]` — siatka itemów i widok z subitemami (panel → Itemy siatki)
- `/publikacje` — PDF-y do pobrania, okładka generowana z 1. strony (panel → Publikacje)

Kod: modele w `src/collections` i `src/globals`, frontend w `src/app/(frontend)`, komponenty w `src/components`.
