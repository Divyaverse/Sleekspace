# SleekSpace Website Project Structure

This document provides a comprehensive guide to the folders and files of the SleekSpace UPVC website, explaining the purpose and design of each item in the workspace.

---

## 📁 Root Directories and Configuration Files

### `.gitignore`
Standard Git configuration file that prevents temporary files, compiled output (`.next/`), dependencies (`node_modules/`), and environmental variable files from being committed to version control.

### `AGENTS.md`
Contains developer rules and safety warnings regarding the codebase. It alerts AI coders to Next.js API deprecations and file conventions.

### `CLAUDE.md`
Contains guidelines and config for other AI developer assistants working on the repository.

### `README.md`
The standard documentation guide detailing how to set up the development environment, run the local dev server (`npm run dev`), build the application (`npm run build`), and deploy the app.

### `eslint.config.mjs`
ESLint static code analysis configuration. Ensures consistent code styles and flags common React/Next.js syntax issues.

### `jsconfig.json`
Specifies JavaScript configuration. It establishes path mapping (`@/*` maps to `src/*`), allowing cleaner import paths like `import Navbar from '@/components/Navbar'` instead of complex relative paths.

### `next.config.mjs`
Next.js framework configuration. Used to enable compiler optimization flags, experimental features, or configure Turbopack/redirect rules.

### `package.json`
NPM manifest listing project metadata, scripts (`dev`, `build`, `start`, `lint`), and dependency libraries:
* **`next`**: Framework core.
* **`react` & `react-dom`**: Frontend library.
* **`framer-motion`**: Used for page animations, transitions, and carousels.
* **`lucide-react`**: Vector icons set.
* **`tailwindcss` & `@tailwindcss/postcss`**: Modern utility CSS library.

### `package-lock.json`
Locks specific dependency tree versions, ensuring identical package installations across all developer machines.

### `postcss.config.mjs`
PostCSS config file that integrates TailwindCSS v4 with Next.js compilation stylesheets.

---

## 📁 Static Assets Directory (`public/`)

Files in `public` are served directly under the root URL path (e.g., `http://localhost:3000/images/door.png`).

* **`images/`**: Stores visual picture files.
  * `door.png`: Standard door interior design preview.
  * `kitchen.png`: Kitchen portfolio display image.
  * `tv_console.png`: TV unit console showcase thumbnail.
  * `wardrobe.png`: Wardrobe interior design preview.
* **`video/`**: Stores media video files.
  * `intro.mp4`: Ambient showreel video played as a background in the top Hero header.

---

## 📁 Code Source Directory (`src/`)

All React code, styles, API endpoints, and raw data are located inside the `src` folder.

### 🗂️ App Routing and Configuration (`src/app/`)

Next.js App Router files defining pages, layouts, global styling, and backend endpoints.

* **`api/leads/route.js`**: Serverless API route handler. Responds to `POST /api/leads` queries to collect name, email, phone, and notes from design request forms, printing details to console telemetry.
* **`favicon.ico`**: Web page icon displayed in browser tabs.
* **`globals.css`**: Global style definition file containing Tailwind imports, color themes (forest greens, oaks, charcoals), custom web scrollbars, and smooth scrolling configurations.
* **`layout.js`**: Parent application layout. Configures basic page markup (`<html>`, `<body>`), custom metadata (titles, descriptions, fonts), and viewport attributes.
* **`page.js`**: Core website entry page. Renders all landing components sequentially (Navbar, Hero, About, Showcase, reviews, etc.).

### 🗂️ React UI Components (`src/components/`)

Modular, isolated user interface components.

* **`Navbar.jsx`**: Responsive navigation header containing the site logo, scroll navigation triggers, and the primary contact CTA button.
* **`Hero.jsx`**: Premium landing header featuring a looping background video showreel (`intro.mp4`), bold typography overlays, and quick access buttons.
* **`AboutUPVC.jsx`**: "What is UPVC" details card. Explains why polymer furniture is superior to wood, and offers an interactive wood-comparison toggle.
* **`Showcase.jsx`**: Custom UPVC Work Gallery featuring the 15 categories from SleekSpace's actual catalog (Furniture, T.V Cabinet, Bed, Modular Kitchen, Door, Partition, Wall Ceiling, Wall Paneling, Temple, Malia, Wardrobe, Dressing Table, Louvers, Table, Office Furniture) with expand/collapse accordion drawers, photo lightbox preview, and instant quote enquiry buttons.
* **`SocialShowcase.jsx`**: Review section featuring an animated carousel displaying 9 customer testimonials, along with YouTube video installation walkthrough cards.
* **`Trust.jsx`**: Trust panel listing certifications, lead-free safety standards, and commercial grade warranties.
* **`FAQ.jsx`**: Smooth expandable Accordion panel answering questions about pricing, material safety, EMI options, and fire safety.
* **`ContactBanner.jsx`**: Interactive banner highlighting showroom coordinates at Katai Naka, Dombivali, and listing quick 6-icon CTAs for instant maps/calls/chats.
* **`ContactModal.jsx`**: Accessible contact form popup that registers customer design inquiries.
* **`OfferPopup.jsx`**: Timer popup displaying special seasonal packages and coupon codes after a scroll trigger is met.

### 🗂️ Local Database Data (`src/data/`)

* **`catalog.js`**: Static JSON databases holding local content structures including portfolio category cards, FAQs list, YouTube video lists, and testimonials feedback (`TESTIMONIALS`).
