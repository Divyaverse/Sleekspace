# SleekSpace – Luxury UPVC Home & Office Interiors

SleekSpace is a modern, responsive web application for a premier 100% lead-free, waterproof, and termite-proof UPVC interior solutions provider based in Dombivali, Thane. Built with Next.js 16 (App Router), React 19, and Tailwind CSS.

---

## Features

- **Luxury Modern UI**: Responsive design with bespoke dark/light themes, Framer Motion animations, and custom typography.
- **Interactive Work Gallery**: Genuine project catalog featuring modular kitchens, sliding wardrobes, partitions, false ceilings, temples, and office furniture.
- **Dynamic Happy Customers Carousel**: Verified feedback carousel with a 5-indicator sliding-window pagination system and touch-swipe navigation.
- **Smart Lead Qualification System**:
  - Cloudflare Turnstile bot protection.
  - Honeypot anti-spam trap.
  - In-memory & Redis-ready rate limiting.
  - Zod server-side input schema validation.
  - Unique human-readable reference IDs (`SLK-XXXX`).
  - Customer-initiated WhatsApp direct follow-up flow.
- **Google Sheets Integration**: Automatic, real-time lead synchronization with Google Sheets using Google Cloud service account authentication and idempotency duplicate prevention.
- **Supabase PostgreSQL CRM Backend**: Database schemas, role-based administration, and audit activity logging.

---

## Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router & Turbopack)
- **Library**: [React 19](https://react.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Validation**: [Zod](https://zod.dev/)
- **Spreadsheets**: `google-spreadsheet` & `google-auth-library`
- **Database**: [Supabase](https://supabase.com/) (`@supabase/supabase-js`, `@supabase/ssr`)

---

## Getting Started

### 1. Prerequisites

- Node.js 18+ (tested on Node 20 / Node 24)
- npm, yarn, or pnpm

### 2. Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/Divyaverse/Sleekspace.git
cd Sleekspace
npm install
```

### 3. Environment Configuration

Copy the example environment file and configure your credentials:

```bash
cp .env.example .env.local
```

Refer to `.env.example` for detailed instructions on setting up:
- Google Sheets Service Account credentials
- Cloudflare Turnstile keys
- Supabase project URL and keys

### 4. Running the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Production Build

```bash
npm run build
npm start
```

---

## License

Private and proprietary. All rights reserved by SleekSpace India.

