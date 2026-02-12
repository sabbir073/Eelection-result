# নির্বাচনী ফলাফল মনিটর - Election Vote Monitor

## Project Overview
A real-time vote result display web app for **১৩তম জাতীয় সংসদ নির্বাচন ২০২৬** (113th Parliament Election, Dhaka-18). Displays live vote counts on a big screen/TV with admin panel for data input. WebSocket-powered real-time updates. Full Bangla UI.

## Tech Stack
- **Next.js 15** (App Router, TypeScript, Tailwind CSS v4)
- **SQLite** (better-sqlite3) - fully offline, no external database
- **WebSocket** (ws library) via custom `server.js`
- **Bangla Font**: Noto Sans Bengali (self-hosted via next/font)

## Candidates
| # | Name | Symbol |
|---|------|--------|
| 1 | S M Jahangir Hossain (এস এম জাহাঙ্গীর হোসেন) | ধানের শীষ (dhaner-sish.png) |
| 2 | Ariful Islam (আরিফুল ইসলাম) | শাপলা কলি (shapla_koli.png) |

## Database Schema
```sql
candidates (id INTEGER PK, name TEXT)
centers (id INTEGER PK, name TEXT, position INTEGER UNIQUE, total_voter INTEGER)
votes (id INTEGER PK, center_id FK, candidate_id FK, vote_count INTEGER) -- UNIQUE(center_id, candidate_id)
settings (key TEXT PK, value TEXT)  -- key: "result_found"
```

## Data
- 210 vote centers from `centers.json` (serial 1-218 with some gaps)
- Each center has: serial number, Bangla name, total voter count

## Frontend Display Page (/)
### Layout: Two-column (Left 70% | Right 30%)

### Left Side - Scrolling Vote Table
- **Header Banner**: "১১৩তম জাতীয় সংসদ নির্বাচন ২০২৬"
- **Table Columns**: ক্রমিক | ভোট কেন্দ্র | মোট ভোটার | ধানের শীষ | শাপলা কলি
- Shows 20 centers at a time
- Smooth auto-scrolling bottom-to-top, one row at a time
- **Infinite seamless loop** - after last center, starts from first without any gap
- **Digit Flip Animation** (split-flap/cricket scoreboard style) for vote counts
- **Red/Green color flash** when vote counts increase/decrease

### Right Side - Summary Panel
- **ফলাফল সংক্ষেপ (Result Summary)**:
  - মোট কেন্দ্র (Total Centers): 218 (fixed)
  - ফলাফল প্রাপ্ত (Result Found): from admin input
  - ফলাফল অপ্রাপ্ত (Result Not Found): auto-calculated (Total - Found)
- **সর্বমোট ভোট (Total Votes)**:
  - Candidate 1 icon + total votes across all centers
  - Candidate 2 icon + total votes across all centers
- **Footer**: "Advertised by S M Jahangir - Dhaka 18"

### Theme
- Dark navy gradient, TV-broadcast election night aesthetic (CNN/BBC style)
- Amber/Cyan accent colors, large fonts for TV viewing
- Light, colorful, animated design

## Admin Panel (/admin)
### Layout: Left sidebar + main content

### Sidebar Menus
1. **ফলাফল (Result)** - `/admin/result`
2. **কেন্দ্র (Centers)** - `/admin/centers`

### Result Page
- Single numeric input: "How many centers' results received?"
- Auto-calculates "Result Not Found" on display

### Centers Page
- All 218 centers listed with search/filter
- Each center shows:
  - Center name (read-only, Bangla)
  - Total voters (read-only)
  - Vote input for ধানের শীষ
  - Vote input for শাপলা কলি
  - Save button
- On save: instant real-time update to display via WebSocket

## Real-time Data Flow
```
Admin saves vote → PUT /api/votes/:id → SQLite update → WebSocket broadcast
  → Display client receives → State update → Digit flip animation
```

## File Structure
```
monitor/
├── server.js                           # Custom server: Next.js + WebSocket
├── scripts/seed.js                     # DB seeder (reads centers.json)
├── data/election.db                    # SQLite database (created at runtime)
├── public/symbols/
│   ├── dhaner-sish.png
│   └── shapla_koli.png
├── src/
│   ├── data/centers.json
│   ├── lib/
│   │   ├── db.ts                       # SQLite singleton + table init
│   │   ├── utils.ts                    # toBanglaNumber(), TypeScript types
│   │   └── websocket.ts               # useWebSocket() React hook
│   ├── app/
│   │   ├── layout.tsx                  # Root layout (Bangla font)
│   │   ├── globals.css                 # Tailwind + animations
│   │   ├── page.tsx                    # Display page (/)
│   │   ├── api/
│   │   │   ├── votes/route.ts          # GET all votes + summary
│   │   │   ├── votes/[centerId]/route.ts  # PUT update votes
│   │   │   ├── settings/route.ts       # GET/PUT result_found
│   │   │   └── centers/route.ts        # GET all centers
│   │   └── admin/
│   │       ├── layout.tsx              # Admin layout with sidebar
│   │       ├── page.tsx                # Redirect to /admin/centers
│   │       ├── result/page.tsx         # Result found input
│   │       └── centers/page.tsx        # Per-center vote input
│   └── components/
│       ├── display/
│       │   ├── Header.tsx
│       │   ├── ScrollingTable.tsx
│       │   ├── DigitFlip.tsx
│       │   ├── SummaryPanel.tsx
│       │   └── Footer.tsx
│       └── admin/
│           ├── Sidebar.tsx
│           ├── CenterVoteForm.tsx
│           └── ResultForm.tsx
```

## How to Run
```bash
npm install          # Install dependencies
npm run seed         # Seed database with centers and candidates
npm run dev          # Start dev server at http://localhost:3000

# Display: http://localhost:3000
# Admin:   http://localhost:3000/admin
```

## Key Technical Details
- **Infinite Scroll**: Data array doubled (render 210 centers twice), when scroll position passes first set, reset to 0 invisibly
- **Digit Flip**: CSS 3D transforms with perspective, each digit animates independently
- **WebSocket**: Custom server.js attaches `ws` to same HTTP server, API routes broadcast via `global.__broadcast()`
- **Bangla Numbers**: All display numbers converted via `toBanglaNumber()` utility (0-9 → ০-৯)
- **Admin inputs**: Keep English numerals for easy data entry
