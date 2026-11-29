# StockIt — AI-Powered Inventory & Hyperlocal Promo Assistant

> **PromptWars X TECHVANZA Hackathon Submission**  
> Lightweight, zero-login retail intelligence platform designed specifically for Indian Kirana stores, bakeries, and neighborhood pharmacies.

---

## 📌 Executive Summary & Problem Statement

Independent Indian retail shopkeepers (Kiranas, pharmacies, neighborhood bakeries) face two acute daily inventory problems:
1. **Perishable Loss & Dead Stock**: High rates of expired dairy/bakery items and slow-moving capital locked in overstocked goods.
2. **Disconnected Marketing**: Merchants lack an automated way to alert nearby society/neighborhood customers about clearance bargains before items spoil.

**StockIt** solves this end-to-end:
* An **Automated Stock Triage Engine** identifies items expiring within 1–5 days or tied-up in slow turnover.
* A **Billing Counter** provides instant barcode/product lookup, 1-click clearance discount application, live inventory deduction, and receipt printing.
* A **Hyperlocal Promo Studio** produces neighborhood WhatsApp broadcasts and printable shelf posters in **Marathi, Hinglish, and English** using a hybrid AI pipeline (Groq + Google Gemini).
* **Zero Login Wall**: Opens straight into the merchant cockpit with zero auth friction.

---

## 🎨 Visual Design & Palette System

The UI strictly adheres to high-contrast, WCAG AA compliant design tokens crafted for busy shop environments:
* **Sidebar**: Deep Slate-Teal (`#213D48`) with ice-blue active highlights (`#DCEEF3` / `#1A333E`).
* **Main Canvas**: Ice-Blue backdrop (`#DCEEF3`) with crisp white surface cards (`#FFFFFF`).
* **Borders & Dividers**: High-definition framing (`#B8D4DE`).
* **Risk Accents**:
  * Near-Expiry: Amber / Coral (`#D99B78` / `#B36841`)
  * Dead Stock: Slate Steel (`#507382` / `#213D48`)
  * Stockout Alert: Carmine Orange (`#D9826C` / `#BA4931`)
  * Healthy Stock: Emerald Mint (`#E2F1EE` / `#065F46`)

---

## ⚙️ Core Architecture & Features

### 1. Automated Stock Triage Engine (`src/utils/triageEngine.js`)
Evaluates inventory in real time based on shelf life, daily sales velocity, and stock cover:
* **Near-Expiry (`NEAR_EXPIRY`)**:
  * Trigger: `daysToExpiry <= 5`
  * Dynamic Discount: **40% OFF** if `daysToExpiry <= 2`; **25% OFF** if `3 <= daysToExpiry <= 5`.
  * Computes total Rupee capital at risk (`quantity * unitPrice`).
* **Dead Stock / Overstock (`DEAD_STOCK`)**:
  * Trigger: `daysOfStockRemaining >= 30` days.
  * Recommends a **20% OFF** clearance promotion or bundle deal to unlock tied-up cash.
* **Stockout Risk (`STOCKOUT_RISK`)**:
  * Trigger: `daysOfStockRemaining <= 3` days AND `dailySalesVelocity >= 3` units/day.
  * Alerts the merchant to reorder immediately.
* **Healthy (`HEALTHY`)**:
  * Balanced turnover with safe expiry.

### 2. Billing Counter (`src/components/CounterPOS.jsx`)
* **Instant Product Search**: Search by name or barcode (e.g., `8901058001129`).
* **1-Click Clearance Discounts**: Toggles recommended 25%–40% discounts on near-expiry or dead stock items during checkout.
* **Live Stock Deduction**: Instantly updates local state and syncs to Supabase.
* **Printable Thermal Receipts (`src/components/InvoiceModal.jsx`)**: Itemized breakdown with savings and merchant GST/UPI footer.

### 3. Hyperlocal Promo Studio (`src/components/PromoStudioModal.jsx`)
* **Hybrid AI Pipeline**:
  * **Groq Cloud API** (`api/generate-promo.js`): Sub-second generation of localized WhatsApp broadcast copy.
  * **Google Gemini API** (`api/generate-poster.js`): Generates visual design tokens and Devanagari labels for printable shelf talkers.
  * **Deterministic Fallback Engine** (`src/services/promoService.js`): 100% offline-ready copy and poster generation if network fails.
* **Multilingual Support**:
  * **Marathi**: 100% Devanagari labels (`महा-बचत स्टॉक क्लिअरन्स`, `नियमित किंमत`, `खास सवलत किंमत`).
  * **Hinglish**: High-converting casual neighborhood Hindi-English mix.
  * **English**: Clean, neighborhood-focused format.
* **1-Click Actions**:
  * Direct WhatsApp Broadcast (`whatsapp://send?text=...`) with clean UTF-8 encoding.
  * High-Res PNG Poster Download via HTML5 Canvas.
  * Shelf Talker Direct Print styling (`@media print`).

### 4. Supabase Integration (`supabase/schema.sql` & `src/services/inventoryService.js`)
* Realtime Postgres database with schema for `products`, `invoices`, and `invoice_items`.
* Automatic offline fallback: If Supabase credentials are missing or the connection is offline, all triage, billing, and promo features continue functioning seamlessly in memory.

---

## 📂 Project Structure

```
StockIt/
├── api/                        # Local & serverless API handlers
│   ├── generate-promo.js       # Groq sub-second copy endpoint
│   └── generate-poster.js      # Gemini visual shelf talker endpoint
├── src/
│   ├── components/
│   │   ├── AnalyticsRow.tsx    # Native SVG Donut chart & priority progress bars
│   │   ├── CounterPOS.jsx      # Billing Counter (POS) with barcode lookup & cart
│   │   ├── HeaderBar.tsx       # Search bar, CSV template download & file upload
│   │   ├── InvoiceModal.jsx    # Itemized receipt modal with printable styling
│   │   ├── OnboardingModal.jsx # First-time store setup & catalog picker
│   │   ├── OverviewCards.tsx   # 4 KPI cards with WCAG AA risk highlights
│   │   ├── PromoStudioModal.jsx# WhatsApp copy & Marathi/Hinglish shelf poster
│   │   ├── Sidebar.tsx         # Left navigation with active pill styling
│   │   └── TriageTable.tsx     # Filterable inventory table with sorting
│   ├── data/
│   │   └── sampleInventory.ts  # Indian Kirana, Bakery, and Pharmacy catalogs
│   ├── lib/
│   │   └── supabaseClient.js   # Supabase client initializer
│   ├── services/
│   │   ├── inventoryService.js # Supabase upserts, deduction & fallback handlers
│   │   └── promoService.js     # Hybrid AI promo pipeline & fallbacks
│   ├── utils/
│   │   ├── inventoryEngine.ts  # Currency and number formatters
│   │   └── triageEngine.js     # Core triage mathematics and CSV validation
│   ├── App.tsx                 # Main application state and tab routing
│   ├── main.tsx                # React DOM root
│   └── index.css               # Tailwind CSS & print media stylesheets
├── supabase/
│   └── schema.sql              # Supabase tables, RLS policies & indexes
├── tests/
│   ├── inventory.test.ts       # Stock level calculations
│   ├── pos_triage.test.ts      # Billing checkout and stock updates
│   ├── promoService.test.js    # Multilingual copy, discounts & urgency hooks
│   ├── promo_studio.test.ts    # Hybrid AI promo pipeline verification
│   └── triageEngine.test.js    # Triage math, discounts & CSV parser validation
├── .env.example                # Sample environment configuration
├── .gitignore                  # Clean exclusions (node_modules, dist, .env)
├── package.json                # Project dependencies and test scripts
├── tailwind.config.js          # Custom color tokens and font configurations
├── tsconfig.json               # TypeScript compiler configuration
└── vite.config.ts              # Vite server with API proxy middleware
```

---

## 🚀 Setup & Local Execution

### Prerequisites
* Node.js (v18 or higher)
* npm

### Installation
```bash
# Clone the repository
git clone <repo-url> StockIt
cd StockIt

# Install dependencies
npm install
```

### Environment Configuration (Optional)
Copy `.env.example` to `.env` to configure live API keys for Supabase, Groq, and Gemini:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_GROQ_API_KEY=your-groq-api-key
VITE_GEMINI_API_KEY=your-gemini-api-key
```
*(Note: StockIt runs fully offline with deterministic fallbacks even without API keys!)*

### Start Local Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🧪 Testing & Verification

Run the full automated test suite with Vitest:
```bash
npm test
```

### Test Coverage Highlights:
* **Triage Engine (`tests/triageEngine.test.js`)**:
  * Near-expiry detection and 25% vs. 40% discount math.
  * Dead stock detection based on supply cover >= 30 days.
  * Fast-moving stockout alerts.
  * CSV parser safety against negative quantities, invalid prices, and missing columns.
* **Promo Service (`tests/promoService.test.js`)**:
  * Marathi, Hinglish, and English message generation.
  * Price reduction calculations and clearance urgency hooks.
  * Visual poster design tokens with Devanagari labels.
* **POS & Inventory Flow (`tests/pos_triage.test.js` & `tests/inventory.test.ts`)**:
  * Barcode lookup, cart operations, stock deductions, and preset switching.

---

## 🛡️ Accessibility & Repository Hygiene

* **WCAG AA Compliance**: High-contrast ratios (`#213D48` on `#DCEEF3`, `#162B33` on `#FFFFFF`).
* **Screen Reader & Keyboard Friendly**:
  * Explicit `aria-label`, `role="button"`, and `aria-pressed` states on all interactive elements.
  * Full keyboard navigation with visible focus rings (`focus-visible:ring-2`).
* **Repository Size**:
  * Complete source code is under **0.5 MB** (well below the 10 MB hackathon requirement).
  * `.gitignore` cleanly excludes `node_modules/`, `dist/`, `.env`, and build caches.
