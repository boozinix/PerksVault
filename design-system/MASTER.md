# Rewards Tracker — Design System MASTER
> **Single source of truth for all visual implementation.**
> Read this file in full before touching any screen or component.
> Last updated: 2026-04-15 · Concept: "The Curator"
> Visual reference: open `ux/concept-1-prototype.html` in a browser — it shows every screen.

---

## CRITICAL: THIS APP HAS TWO DISTINCT LAYOUTS

**Mobile (iOS + Android native)** and **Desktop (Web browser)** are completely different layouts.
They share the same data, components, and color tokens — but the navigation, structure, and
proportions are entirely different. Both must be built. Neither is optional.

```
Platform detection:
- width < 768px  → MOBILE LAYOUT  (bottom tab bar, single column, full-width screens)
- width ≥ 768px  → DESKTOP LAYOUT (left sidebar, multi-column, wide content area)

In Expo Router / NativeWind:
- iOS / Android builds  → always MOBILE LAYOUT
- Web build (Vercel)    → DESKTOP LAYOUT at ≥768px, MOBILE LAYOUT below 768px
```

---

## PART A — DESKTOP LAYOUT
### (Web browser, width ≥ 768px)

---

### A1. Desktop Shell Structure

Every desktop screen uses this fixed shell. It never changes between screens.

```
┌─────────────────────────────────────────────────────────────────┐
│  SIDEBAR (240px fixed)  │  MAIN CONTENT AREA (flex: 1)         │
│  bg: #F2EFE9            │  bg: #FAFAF9                         │
│  border-right: 1px      │  overflow-y: scroll                  │
│  position: sticky       │  padding: 40px 48px                  │
│  top: 0                 │                                       │
│  height: 100vh          │                                       │
│                         │                                       │
│  [Logo block]           │  [Screen content renders here]        │
│  [Nav items]            │                                       │
│  [User chip]            │                                       │
└─────────────────────────────────────────────────────────────────┘
```

**Sidebar anatomy (top to bottom):**
```
┌──────────────────────────┐
│  Rewards Tracker          │  ← Playfair Display, 20px, #1C1917
│  The Editorial Curator    │  ← Inter, 9px, uppercase, #78716C
│                           │
│  ▣  Portfolio     ←active │  ← active: white bg + subtle shadow + left gold border
│  ☆  Benefits              │  ← inactive: #78716C, hover: bg #E2DDD6
│  📅 Calendar              │
│  🎧 Concierge             │
│                           │
│  ─────────────────────    │  ← spacer, flex: 1
│                           │
│  [Z] Zubair               │  ← avatar circle (gold bg, white initial)
│      Elite Member         │  ← 11px, #78716C
└──────────────────────────┘
```

**Sidebar specs:**
- Width: exactly 240px, never collapses on desktop
- Background: `#F2EFE9`
- Right border: `1px solid #E2DDD6`
- Padding: 32px 20px
- Nav item font: Playfair Display, 14px
- Nav item padding: 10px 12px, border-radius 8px
- Active nav: `background #FFFFFF`, `box-shadow 0 1px 4px rgba(0,0,0,.06)`, `color #1C1917`
- Inactive nav: `color #78716C`, hover `background #E2DDD6`
- User chip: `background #FFFFFF`, `border 1px solid #E2DDD6`, `border-radius 10px`, padding 10px 12px

**Main content area:**
- Left margin: 240px (to clear sidebar)
- Padding: 40px 48px
- Max-width: 1100px (content doesn't stretch on ultra-wide monitors)
- Background: `#FAFAF9`

---

### A2. Desktop Screen: Dashboard (Portfolio)

```
SIDEBAR │  [Search bar]                              [🔔] [⚙]
        │
        │  MEMBER DASHBOARD · Good afternoon, Zubair
        │  A legacy of                    ← Playfair Display italic, 42px
        │  refined
        │  accumulation.
        │  [subtitle text]
        │
        │  ┌──────────────────┐ ┌──────────────────────┐ ┌──────────────────┐
        │  │ PORTFOLIO HEALTH │ │ EXPIRING SOON        │ │ THE CURATOR'S   │
        │  │                  │ │                      │ │ INSIGHT         │
        │  │  [Ring Chart     │ │ │ Amex Platinum       │ │ (dark card,     │
        │  │   180px,         │ │ │ Uber Cash ($15)     │ │  white text)    │
        │  │   multi-segment] │ │ │ EXPIRES IN 3 DAYS  │ │                 │
        │  │                  │ │ │ [MARK AS USED]      │ │ [EXECUTE        │
        │  │  Active:    3    │ │ │ [SNOOZE]            │ │  STRATEGY]      │
        │  │  Benefits:  18   │ │ │                     │ │                 │
        │  │  Savings: $9,840 │ │ │ Chase Sapphire Res. │ │ [Intelligence   │
        │  │                  │ │ │ DoorDash Credit ($5)│ │  Update card]   │
        │  │  [Quote block]   │ │ │ EXPIRES IN 18 DAYS │ │                 │
        │  │                  │ │ │ [MARK AS USED]      │ │ [Monthly Yield  │
        │  │                  │ │ │ [SNOOZE]            │ │  +$842 card]    │
        │  └──────────────────┘ └──────────────────────┘ └──────────────────┘
        │
        │  MY WALLET                                    [+ ADD TO VAULT]
        │  ┌────────────────┐ ┌────────────────┐ ┌────────────────┐
        │  │ Amex Platinum  │ │ Chase Sapphire │ │ Amex Gold      │
        │  │ (dark gradient)│ │ (blue gradient)│ │ (gold gradient)│
        │  │ ·· 1007        │ │ ·· 4521        │ │ ·· 8832        │
        │  │ 9 benefits     │ │ 5 benefits     │ │ 4 benefits     │
        │  └────────────────┘ └────────────────┘ └────────────────┘
        │
        │  "True luxury is..." [QuoteBlock]
```

**3-column bento grid:**
- `grid-template-columns: 1fr 1.2fr 1fr`
- Gap: 20px
- Column 1 (Portfolio Health): ring chart + stats rows + quote
- Column 2 (Expiring Soon): BenefitRows with left border urgency accents
- Column 3 (Curator): dark CuratorInsightCard + intelligence card + yield card

**Wallet grid:** `grid-template-columns: repeat(3, 1fr)`, gap 16px

---

### A3. Desktop Screen: Calendar

```
SIDEBAR │  October 2025    [‹] [›]
        │  Your curated benefits schedule.
        │
        │  [Legend: Travel● Dining● Fitness● Used●]
        │
        │  ┌─────────────────────────────────────┐  ┌──────────────────────┐
        │  │  SUN  MON  TUE  WED  THU  FRI  SAT  │  │  DETAILS             │
        │  │   27   28   29   30   31    1    2   │  │  Selected: Oct 12    │
        │  │                              •       │  │                      │
        │  │    3    4    5    6    7    8    9   │  │  [BenefitRow]        │
        │  │         •                   ••       │  │  Travel pill         │
        │  │   10   11   12   13   14   15   16   │  │  Uber Cash ($15)     │
        │  │  [12 selected=dark]    •             │  │  Amex Gold · Monthly │
        │  │   17   18   19   20   21   22   23   │  │  [MARK AS USED]      │
        │  │                  •                   │  │  [SNOOZE]            │
        │  │   24   25   26   27   28   29   30   │  │                      │
        │  │             •         •              │  │  [BenefitRow]        │
        │  └─────────────────────────────────────┘  │  Dining pill         │
        │                                            │  DoorDash ($5)       │
        │  [CuratorNote below calendar]              │  Chase Sapphire      │
        │                                            │  [MARK AS USED]      │
        │                                            │  [SNOOZE]            │
        │                                            │                      │
        │                                            │  Coming Up:          │
        │                                            │  [upcoming list]     │
        │                                            └──────────────────────┘
```

**Layout:** `display: flex` with:
- Left: calendar grid + legend + curator note — `flex: 1`, padding 40px 40px 40px 48px
- Right: detail panel — `width: 320px`, `border-left: 1px solid #E2DDD6`, `background #FFFFFF`, padding 32px 24px, sticky

---

### A4. Desktop Screen: My Cards (Portfolio)

```
SIDEBAR │  CURRENT ASSETS
        │  My Portfolio
        │  A curated overview of your premium financial instruments.
        │
        │  ┌──────────────────────┐  ┌──────────────────────┐  ┌──────────────────────┐
        │  │ [dark gradient       │  │ [blue gradient       │  │ [gold gradient       │
        │  │  banner, card name   │  │  banner]             │  │  banner]             │
        │  │  last 4 digits]      │  │  Chase Sapphire      │  │  Amex Gold           │
        │  │  Amex Platinum       │  │  Reserve             │  │  ·· 8832             │
        │  │  ·· 1007             │  │  ·· 4521             │  │                      │
        │  ├──────────────────────┤  ├──────────────────────┤  ├──────────────────────┤
        │  │  9    $695   $5.4k   │  │  5    $550   $1.5k   │  │  4    $250   $480    │
        │  │  Ben  Fee    Value   │  │  Ben  Fee    Value   │  │  Ben  Fee    Value   │
        │  ├──────────────────────┤  ├──────────────────────┤  ├──────────────────────┤
        │  │  [Travel] [Dining]   │  │  [Travel] [Dining]   │  │  [Dining] [Travel]   │
        │  │  [Fitness] [Entmnt]  │  │  [Fitness]           │  │                      │
        │  ├──────────────────────┤  ├──────────────────────┤  ├──────────────────────┤
        │  │  [View Details btn]  │  │  [View Details btn]  │  │  [View Details btn]  │
        │  └──────────────────────┘  └──────────────────────┘  └──────────────────────┘
        │
        │  "The ability to ignore the noise..." [QuoteBlock]
```

**Grid:** `grid-template-columns: repeat(3, 1fr)`, gap 20px
**Card banner height:** 100px with card brand gradient
**Stats row:** 3-cell grid inside card, `border: 1px solid #E2DDD6`, rounded 8px

---

### A5. Desktop Screen: Add Card

```
SIDEBAR │  ACQUISITION GALLERY
        │  Curated Financial Instruments
        │  A bespoke collection of premium credit assets.
        │
        │  ┌──────────────────────────────────────┐  ┌──────────────────────┐
        │  │  [🔍 Search bar, underline style]    │  │  CARD SPECIFICATIONS │
        │  │                                      │  │                      │
        │  │  [All] [Premium] [Travel] [Dining]   │  │  [selected card      │
        │  │  (filter pills)                      │  │   gradient preview   │
        │  │                                      │  │   100px tall]        │
        │  │  ┌──────────────┐ ┌──────────────┐  │  │                      │
        │  │  │[dark gradient│ │[blue gradient│  │  │  LAST 4 DIGITS       │
        │  │  │ Amex Plat    │ │ Chase Saph   │  │  │  [____]              │
        │  │  │ ← selected   │ │]             │  │  │                      │
        │  │  │ gold border  │ │              │  │  │  OPEN DATE           │
        │  │  └──────────────┘ └──────────────┘  │  │  [__________] 📅    │
        │  │  ┌──────────────┐ ┌──────────────┐  │  │                      │
        │  │  │[gold gradient│ │[slate gradient│  │  │  [SECURE TO WALLET] │
        │  │  │ Amex Gold    │ │ Venture X    │  │  │                      │
        │  │  └──────────────┘ └──────────────┘  │  │  ── Benefits ──      │
        │  └──────────────────────────────────────┘  │  Monthly: Uber Cash  │
        │                                            │  Annual: Airline Fee │
        │                                            └──────────────────────┘
```

**Layout:** `grid-template-columns: 1fr 360px`, gap 32px
**Search input:** underline-only style (no box border), bottom border only
**Filter pills:** `padding: 6px 14px`, rounded-full, active = dark filled
**Catalog grid:** `grid-template-columns: 1fr 1fr` inside left panel
**Selected card:** `border: 2px solid #92400E`

---

### A6. Desktop Screen: Benefit Detail

```
SIDEBAR │  ← Back to Dashboard
        │
        │  [Travel pill]  Amex Platinum
        │
        │  ┌──────────────────────────────────────────────────────┐
        │  │  Active — Expires Oct 31, 2025   (green status bar)  │
        │  └──────────────────────────────────────────────────────┘
        │
        │  CURRENT BALANCE
        │  $15.00          ← Playfair Display, 52px
        │  Your monthly Uber Cash benefit from Amex Platinum.
        │
        │  ┌──────────────────────────────────────────────────────┐
        │  │  Card              Amex Platinum ·· 1007             │
        │  │  ─────────────────────────────────────────────────   │
        │  │  Period            October 2025                      │
        │  │  ─────────────────────────────────────────────────   │
        │  │  Resets            Monthly · 1st of month           │
        │  │  ─────────────────────────────────────────────────   │
        │  │  Days remaining    3 days  ← urgent color           │
        │  │  ─────────────────────────────────────────────────   │
        │  │  Annual value      $180.00                          │
        │  └──────────────────────────────────────────────────────┘
        │
        │  [CuratorNote — amber bg, AI recommendation]
        │
        │  [MARK AS USED]    [Snooze 3 Days]    [Snooze 7 Days]
        │  (primary dark)    (ghost outlined)   (ghost outlined)
```

**Max-width:** 760px, centered in main content area
**Amount size:** 52px desktop, 44px mobile

---

## PART B — MOBILE LAYOUT
### (iOS / Android native, and web < 768px)

---

### B1. Mobile Shell Structure

```
┌─────────────────────────┐
│  [status bar]           │  ← 9:41, signal icons
├─────────────────────────┤
│  [top header]           │  ← "The Curator" logo + avatar/notifications
│  bg: #FAFAF9            │
├─────────────────────────┤
│                         │
│  [screen content]       │  ← scrollable, padding 0 20px 100px
│                         │
│  bg: #FAFAF9            │
│                         │
├─────────────────────────┤
│  [BOTTOM TAB BAR]       │  ← fixed, 4 tabs
│  bg: rgba(250,250,249,  │
│       0.92) + blur      │
│  Portfolio│Benefits│    │
│  Calendar │Concierge    │
└─────────────────────────┘
```

**Bottom tab bar specs:**
- Height: ~83px total (tabs + safe area)
- Background: `rgba(250,250,249,0.92)` + `backdrop-filter: blur(12px)`
- Border-top: `1px solid #E2DDD6`
- 4 tabs: Portfolio / Benefits / Calendar / Concierge
- Active: `#92400E` gold color, filled icon variant
- Inactive: `#78716C` muted
- Label: 9px, uppercase, letter-spacing .04em
- Safe area: `padding-bottom: env(safe-area-inset-bottom)` + 10px

**Top header specs:**
- Padding: 16px 20px
- Logo: "Rewards Tracker" (Playfair Display, 15px) + "The Editorial Curator" (9px, uppercase, muted)
- Right: notification bell + settings icon

---

### B2. Mobile Screen: Dashboard (Portfolio tab)

```
┌─────────────────────────┐
│ Rewards Tracker    🔔 ⚙ │
├─────────────────────────┤
│ Member Dashboard        │
│ A legacy of             │  ← Playfair italic, 30px
│ refined                 │
│ accumulation.           │
│ 2 benefits expiring     │
│                         │
│  ┌───────────────────┐  │
│  │   [Ring 140px]    │  │  ← multi-segment SVG ring
│  │  Captured $9,840  │  │
│  │  of $13,200       │  │
│  │  [category pills] │  │
│  └───────────────────┘  │
│                         │
│ ┌───┐ ┌───┐ ┌────────┐  │
│ │ 3 │ │18 │ │  74%   │  │  ← stats row
│ │Crd│ │Ben│ │Captured│  │
│ └───┘ └───┘ └────────┘  │
│                         │
│ ╔═══════════════════╗   │
│ ║ Curator's Insight ║   │  ← amber bg curator note
│ ╚═══════════════════╝   │
│                         │
│ Expiring Soon  View all │
│ ┌─────────────────────┐ │
│ │● Uber Cash  $15 3d  │ │  ← BenefitChip
│ └─────────────────────┘ │
│ ┌─────────────────────┐ │
│ │● DoorDash   $5  18d │ │
│ └─────────────────────┘ │
│                         │
│ My Wallet        + Add  │
│ ┌──────────────────── ┐ │
│ │ Amex Platinum  9ben │ │  ← WalletCard full width
│ └─────────────────────┘ │
│ ┌─────────────────────┐ │
│ │ Chase Sapphire 5ben │ │
│ └─────────────────────┘ │
│                         │
│ "True luxury..."        │  ← QuoteBlock
├─────────────────────────┤
│ Portfolio│Ben│Cal│Conc  │
└─────────────────────────┘
```

---

### B3. Mobile Screen: Calendar tab

```
┌─────────────────────────┐
│ The Curator         🔔  │
├─────────────────────────┤
│ Rewards Tracker         │  ← Playfair Display, 28px
│ NOVEMBER 2024           │  ← Inter, 11px, uppercase, muted
│   [‹]              [›]  │
│                         │
│ [Legend dots]           │
│                         │
│ S  M  T  W  T  F  S    │
│ ┌──────────────────── ┐ │
│ │27 28 29 30 31  1  2 │ │
│ │              •      │ │
│ │ 3  4  5  6  7  8  9 │ │
│ │    •           ••   │ │
│ │10 11 12 13 14 15 16 │ │
│ │   [12=selected dark]│ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │  ← selected day sheet (NOT modal)
│ │ SELECTION: NOV 08   │  │    inline below calendar
│ │ Active Benefits     │  │
│ │                     │  │
│ │ │AMEX PLATINUM      │  │  ← left border accent
│ │ │Uber Cash ($15)    │  │
│ │ │Expires in 22 days │  │
│ │ │[MARK AS USED]     │  │
│ │ │[SNOOZE]           │  │
│ │                     │  │
│ │ │CHASE SAPPHIRE     │  │
│ │ │DoorDash ($5)      │  │
│ └─────────────────────┘ │
│                         │
│ [CuratorNote]           │
├─────────────────────────┤
│ Portfolio│Ben│Cal│Conc  │
└─────────────────────────┘
```

---

### B4. Mobile Screen: Benefit Detail

```
┌─────────────────────────┐
│ The Curator         👤  │
│ ← Back to Calendar      │
├─────────────────────────┤
│ [Travel pill] Amex Plat │
│                         │
│ ┌─────────────────────┐ │
│ │✓ Active — Oct 31    │ │  ← green status bar
│ └─────────────────────┘ │
│                         │
│ CURRENT BALANCE         │  ← 9px uppercase muted
│ $15.00                  │  ← Playfair Display, 44px
│ Monthly Uber Cash from  │
│ American Express        │
│                         │
│ ┌─────────────────────┐ │
│ │ Card   Amex Plat    │ │
│ │ Period Oct 2025     │ │
│ │ Resets Monthly      │ │
│ │ Days   3 ← urgent   │ │
│ │ Value  $180/yr      │ │
│ └─────────────────────┘ │
│                         │
│ ╔═════════════════════╗ │
│ ║ Curator's Note      ║ │
│ ╚═════════════════════╝ │
│                         │
│ [MARK AS USED]          │  ← full width primary
│ [Snooze 3d] [Snooze 7d] │  ← half width ghost × 2
├─────────────────────────┤
│ Portfolio│Ben│Cal│Conc  │
└─────────────────────────┘
```

---

## PART C — Color Tokens

All in `lib/theme.ts`. Never hardcode hex in components.

### Base
| Token | Hex | Usage |
|---|---|---|
| `bg` | `#FAFAF9` | App/screen background |
| `sidebar` | `#F2EFE9` | Desktop sidebar background |
| `surface` | `#FFFFFF` | Cards, panels, bottom sheets |
| `border` | `#E2DDD6` | All borders and dividers |
| `text` | `#1C1917` | Primary text |
| `muted` | `#78716C` | Secondary text, labels |

### Gold (brand accent)
| Token | Hex | Usage |
|---|---|---|
| `gold` | `#92400E` | CTAs, active nav, prices, left border accents, ring arc |
| `goldBg` | `#FEF3C7` | Curator note bg, calendar today cell |

### Semantic
| Token | Hex | Usage |
|---|---|---|
| `urgent` | `#C2410C` | Expiring ≤7 days |
| `urgentBg` | `#FFF1EE` | Urgent backgrounds |
| `warn` | `#B45309` | Expiring 8–30 days |
| `warnBg` | `#FEF3C7` | Warning backgrounds |
| `success` | `#166534` | Used / completed |
| `successBg` | `#DCFCE7` | Success backgrounds |

### Category colors
| Category | Text | Background |
|---|---|---|
| Travel | `#1D4ED8` | `#DBEAFE` |
| Dining | `#B45309` | `#FEF3C7` |
| Entertainment | `#6D28D9` | `#F3E8FF` |
| Fitness | `#166534` | `#DCFCE7` |
| Hotel | `#BE123C` | `#FFF1F2` |
| Shopping | `#C2410C` | `#FFF7ED` |

### Card brand gradients
| Card | Gradient stops |
|---|---|
| Amex Platinum | `#2D2D2D → #5A5A5A → #3A3A3A` |
| Chase Sapphire Reserve | `#0F2B5B → #1D4ED8` |
| Amex Gold | `#92400E → #D97706 → #FCD34D` |
| Capital One Venture X | `#1E293B → #334155` |
| Default | `#374151 → #6B7280` |

---

## PART D — Typography

| Role | Font | Weight | Mobile size | Desktop size |
|---|---|---|---|---|
| Hero / display | Playfair Display italic | 700 | 28–32px | 40–52px |
| Section heading | Playfair Display | 600 | 18–22px | 28–36px |
| Card title | Playfair Display | 600 | 15–16px | 18–20px |
| Dollar amounts | Playfair Display | 700 | varies | varies |
| Body text | Inter | 400 | 13–14px | 14–15px |
| Labels / captions | Inter | 500 | 10–11px | 11–12px |
| Badge / button text | Inter | 600–700 | 10–12px | 11–12px |

Google Fonts import:
```
Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,700
Inter:wght@300;400;500;600;700
```

---

## PART E — Components

### SurfaceCard (replaces GlassCard)
No glass morphism. All cards are:
- `background: #FFFFFF`
- `border: 1px solid #E2DDD6`
- `border-radius: 14–16px`
- No blur, no transparency, no backdrop-filter

### BenefitRow
Used in Expiring Soon list and Calendar day panel.
- Left border: 3px solid — urgent (#C2410C) if ≤7d, warn (#B45309) if ≤30d, border (#E2DDD6) if ok
- Card name: 10px, uppercase, letter-spacing .06em, muted
- Expiry badge: filled pill — "EXPIRES IN 3 DAYS" (urgent) or "EXPIRES IN 18 DAYS" (warn) or "42 DAYS" (success)
- Benefit name: Playfair Display 15–16px, weight 600
- Buttons: "MARK AS USED" (dark filled, uppercase) + "SNOOZE" (outlined)
- Padding-left: 16px (inside the left border)

### BenefitChip (mobile expiring list)
- `background #FFFFFF`, `border 1px solid #E2DDD6`, `border-radius 12px`
- Left: 8px circle dot in category color
- Middle: benefit name (13px, 500) + card name (11px, muted)
- Right: dollar value (Playfair, gold) + urgency badge pill

### CategoryPill
- `font-size 11px`, `font-weight 500`, `padding 3px 9px`, `border-radius 9999px`
- Uses category text + background colors from tokens above

### WalletCard
- Card brand gradient as background, `border-radius 16–18px`
- Card name (Playfair Display, white, 15–16px) + last 4 (white, 10px, opacity .6)
- Annual fee + benefit count badge (white, 10px, `background rgba(255,255,255,.15)`)
- Mobile: full-width. Desktop: 1/3 column width

### CuratorInsightCard (dark, desktop right column)
- `background #1C1917`, white text, `border-radius 14px`
- Title: "THE CURATOR'S INSIGHT" — 10px, uppercase, `rgba(255,255,255,.5)`
- Heading: Playfair Display italic, 20px, white
- Body: 12px, `rgba(255,255,255,.7)`
- CTA button: "EXECUTE STRATEGY" — `background #92400E`, white text, full-width, uppercase, `letter-spacing .06em`

### CuratorNote (amber, mobile + desktop)
- `background #FFFBEB`, `border 1px solid #FDE68A`, `border-radius 12px`
- Icon: star/sparkle in gold
- Title: "CURATOR'S INSIGHT" — 10px, uppercase, gold
- Body: 13px, `#78350F`

### RingChart
- SVG donut, multi-segment (one arc per category)
- `transform: rotate(-90deg)` so arc starts at 12 o'clock
- Track: `#E2DDD6`
- Segment colors: category colors (travel, dining, fitness, entertainment)
- Center: label (9–10px uppercase muted) + amount (Playfair, 22–28px bold) + sub (10–11px muted)
- Mobile: 140px diameter. Desktop: 180px diameter

### QuoteBlock
- `border-left: 2px solid #92400E`
- `padding: 10–16px 0 10–16px 16–28px`
- Quote text: Playfair Display italic, 13–22px, `#1C1917`
- Attribution: Inter 10px, uppercase, letter-spacing .1em, muted

---

## PART F — Navigation

### Desktop sidebar tabs (4 items)
1. **Portfolio** — `dashboard` icon — main dashboard screen
2. **Benefits** — `star` icon — dedicated benefits list
3. **Calendar** — `calendar_today` icon
4. **Concierge** — `support_agent` icon — AI assistant

### Mobile bottom tabs (same 4 items)
Same order, same labels. Active = gold color + filled icon.

---

## PART G — Spacing & Radius

4pt base grid.

| Token | Value |
|---|---|
| `xs` | 4px |
| `sm` | 8px |
| `md` | 16px |
| `lg` | 24px |
| `xl` | 32px |
| `2xl` | 48px |

| Element | Radius |
|---|---|
| Buttons, inputs, badges | 8px |
| Chips, small cards | 12px |
| Cards, panels | 14–16px |
| Wallet cards | 16–18px |
| Avatars, dots, pills | 9999px |

---

## PART H — Interactions

- Press scale: 0.97 → spring back 1.0 (stiffness 200, damping 20)
- List stagger: 80ms between items
- Ring chart fill: 0 → value over 1.2s, cubic-bezier(0.34, 1.56, 0.64, 1)
- Tab crossfade: 150ms
- Mobile bottom sheet: slide up, spring physics
- Haptics: light on tap, success on mark used, warning on snooze, heavy on add card
- Reduced motion: disable all animations if `prefers-reduced-motion: reduce`

---

## PART I — Do Not Use

- ❌ Dark background `#0A0F2C` — replaced with `#FAFAF9`
- ❌ Glass morphism / BlurView / backdrop-filter — replaced with solid surface + border
- ❌ Electric blue `#4361EE` primary — replaced with gold `#92400E`
- ❌ Neon glows / pulsing rings
- ❌ Emoji as icons — use Ionicons exclusively
- ❌ Sidebar on mobile — bottom tab bar only
- ❌ "Settings" tab — replaced with "Concierge"
- ❌ "Save Card" button copy — use "SECURE TO WALLET"
- ❌ "Add Card" button copy — use "ADD TO VAULT"

---

## PART J — lib/theme.ts Expected Structure

```ts
export const colors = {
  bg: '#FAFAF9',
  sidebar: '#F2EFE9',
  surface: '#FFFFFF',
  border: '#E2DDD6',
  text: '#1C1917',
  muted: '#78716C',
  gold: '#92400E',
  goldBg: '#FEF3C7',
  urgent: '#C2410C',
  urgentBg: '#FFF1EE',
  warn: '#B45309',
  warnBg: '#FEF3C7',
  success: '#166534',
  successBg: '#DCFCE7',
  category: {
    travel: '#1D4ED8',        travelBg: '#DBEAFE',
    dining: '#B45309',        diningBg: '#FEF3C7',
    entertainment: '#6D28D9', entertainmentBg: '#F3E8FF',
    fitness: '#166534',       fitnessBg: '#DCFCE7',
    hotel: '#BE123C',         hotelBg: '#FFF1F2',
    shopping: '#C2410C',      shoppingBg: '#FFF7ED',
  },
  gradients: {
    amexPlatinum:   ['#2D2D2D', '#5A5A5A', '#3A3A3A'],
    chaseSapphire:  ['#0F2B5B', '#1D4ED8'],
    amexGold:       ['#92400E', '#D97706', '#FCD34D'],
    capitalVenture: ['#1E293B', '#334155'],
    default:        ['#374151', '#6B7280'],
  },
}
```

---

## PART K — Visual Reference

Open `ux/concept-1-prototype.html` in a browser.

The black bar at the top has two sections:
- **DESKTOP** — 5 screens: Dashboard, Calendar, My Cards, Benefit Detail, Add Card
  → These show the full sidebar layout at wide width
- **MOBILE** — 3 screens: Dashboard, Calendar, Benefit
  → These show phone frame (390px) with bottom tabs

Both must match when implemented. Desktop screens in the prototype are the ground truth for the web build. Mobile screens are the ground truth for iOS/Android builds.
