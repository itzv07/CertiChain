# CertiChain

CertiChain is an enterprise blockchain and AI-powered digital credential verification platform. It combines cryptographic SHA-256 hashing, IPFS content addressing, Ethereum Sepolia Solidity smart contracts, constant-time Bloom Filter `O(1)` lookup, Gemini Vision AI forensic fraud detection, and real-time Firebase Firestore synchronization across a multi-role ecosystem.

---

## Core Features

- **Editorial Landing Page (`LandingPage`)**: Unified overview of the CertiChain lifecycle, live registry metrics, interactive 5-role portal explorer, instant Reference Key verification handoff, and direct navigation to every workspace module.
- **Public Verification Portal (`PublicVerify`)**:
  - Instant `O(1)` Bloom Filter lookup by Reference Key, SHA-256 Master Hash, IPFS CID, or student Register Number.
  - Direct shareable verification URLs (`/?verify=<REFERENCE_KEY>`).
  - Drag-and-drop PDF/image upload for automated Gemini Vision OCR extraction and authenticity verification.
  - Verification QR code modal, printable official proof summary, and guest rate-limit protection (1 check per 7 days for unauthenticated public verifiers; unlimited for registered accounts).
- **AI Fraud Detection Studio (`AiFraudStudio`)**: Interactive Gemini Vision forensic testing comparing authentic vs. tampered diplomas to detect altered CGPA grades, unauthorized issuers, font-layer overlays, ECDSA signature mismatches, and forged seals.
- **Solidity Contracts & Blockchain Explorer (`BlockchainExplorer`)**: Source inspector for the four platform smart contracts (`CertificateRegistry`, `InstitutionRegistry`, `Verification`, and `RoleAccessControl`) alongside live Sepolia transaction history and block heights.
- **Multi-Role Portals**:
  - **Student Wallet (`StudentPortal`)**: View issued credentials, inspect SHA-256 hashes and IPFS CIDs, share QR proofs, and submit verified job applications directly to employers.
  - **University Issuance Portal (`InstitutionPortal`)**: Approve/reject student registrations, mint single credentials or bulk-issue graduating cohorts via CSV, revoke credentials on-chain, and participate in peer institution governance voting.
  - **Employer Verification Desk (`EmployerPortal`)**: Review candidate job applications linked to Reference Keys, verify credentials on-chain, and trigger automated Gemini AI forensic risk checks.
  - **Global Governance Admin (`AdminPortal`)**: Approve pending universities and corporate verifiers, review issuance/fraud analytics charts, search immutable audit logs, and access admin-only tools (`RealtimeDbInspectorModal` and `ArchitectureModal`).
- **CertiChain AI Assistant (`AiChatbot`)**: Floating RAG-enabled multi-turn assistant powered by Gemini for natural-language verification lookups and governance guidance.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS 4, Lucide Icons, Recharts |
| **Backend API** | Node.js, Express 4, `tsx` (dev), `esbuild` (production bundle) |
| **AI & Forensics** | `@google/genai` (Gemini OCR, forensic fraud scoring, and AI assistant) |
| **Realtime Database** | Firebase Firestore (`onSnapshot` realtime listeners) |
| **Cryptography & Indexing** | SHA-256 digest generation, Merkle roots, 2048-bit Bloom Filter (`O(1)`) |
| **Smart Contracts** | Solidity `^0.8.20` (Ethereum Sepolia) + IPFS Content Identifiers (CIDs) |

---

## Project Structure

```text
.
├── index.html                        # HTML entry point & Google Fonts (Plus Jakarta Sans, JetBrains Mono)
├── server.ts                         # Express server + Gemini AI routes + Vite middleware
├── metadata.json                     # App metadata & capabilities
├── firestore.rules                   # Firestore security rules
├── firebase-applet-config.json       # Firebase project configuration
├── package.json                      # Dependencies & scripts
├── .env.example                      # Environment variable template
└── src/
    ├── App.tsx                       # Root application shell & view switcher
    ├── index.css                     # Dark editorial obsidian/emerald theme utilities
    ├── main.tsx                      # React DOM entry point
    ├── types.ts                      # TypeScript domain models
    ├── mockData.ts                   # Initial seed data for users, institutions, certificates, & logs
    ├── context/
    │   └── AppContext.tsx            # Global state, Firestore listeners, Bloom Filter, & domain actions
    ├── lib/
    │   └── firebase.ts               # Firebase app & Firestore initialization
    ├── services/
    │   └── firestoreService.ts       # Firestore collection helpers & seeding
    ├── utils/
    │   └── crypto.ts                 # SHA-256, Merkle root, BloomFilter, IPFS CID, & wallet helpers
    └── components/
        ├── LandingPage.tsx           # Single-page landing overview & instant verification launchpad
        ├── HeaderNavbar.tsx          # Editorial navigation bar, notifications, auth, & admin tools
        ├── PublicVerify.tsx          # Public verification search, file upload, & QR proof modal
        ├── StudentPortal.tsx         # Student credential wallet & verified job application desk
        ├── InstitutionPortal.tsx     # University student approvals, single/bulk minting, & voting
        ├── EmployerPortal.tsx        # Recruiter candidate verification & AI forensic inspection
        ├── AdminPortal.tsx           # Governance approvals, analytics, & audit trail
        ├── AiFraudStudio.tsx         # Interactive forensic fraud comparison lab
        ├── BlockchainExplorer.tsx    # Solidity smart contracts & live transaction explorer
        ├── AiChatbot.tsx             # Floating Gemini AI assistant drawer
        ├── AuthModal.tsx             # Multi-role login, registration, & account switcher
        ├── ArchitectureModal.tsx     # Admin-only production architecture blueprint
        └── RealtimeDbInspectorModal.tsx # Admin-only live Firestore collection inspector
```

---

## Server API Endpoints

Defined in `server.ts` (served on port `3000`):

- `GET /api/health` — Service health status and timestamp.
- `POST /api/ai/chat` — Multi-turn Gemini AI assistant endpoint with live system context.
- `POST /api/ai/fraud-detect` — Forensic inspection of certificate text/images against expected on-chain records, returning structured JSON risk scores and findings.
- `POST /api/ai/ocr` — Extracts student name, register number, institution, degree, CGPA, issue date, and reference key from uploaded certificate images.

---

## Environment Variables

Copy `.env.example` to `.env` and configure the required keys:

```env
GEMINI_API_KEY="your-gemini-api-key"
APP_URL="http://localhost:3000"
```

---

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Start the development server** (Express API + Vite middleware on port `3000`)

   ```bash
   npm run dev
   ```

3. **Type-check**

   ```bash
   npm run lint
   ```

4. **Build for production**

   ```bash
   npm run build
   ```

5. **Run the production build**

   ```bash
   npm start
   ```

---

## Sample Verification Reference Keys

You can test instant verification directly from the Landing Page or Public Verify portal using these seeded records:

- `REF1774170856412` — Erla Venkatesh (B.Tech, Artificial Intelligence & Machine Learning)
- `REF1773216529742` — Yendluru Pavan (B.Tech, Artificial Intelligence & Machine Learning)
- `REF1699881120019` — Alex Morgan (MIT, Computer Science)
- `REF_FAKE_99999999` — Sample invalid/unrecorded key for negative verification testing
