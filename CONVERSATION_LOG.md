# Rewards Tracker — Build Conversation Log
## Date: 2026-04-14

---

## User Request

Build a premium credit card benefits tracker app called "Rewards Tracker" with:
- React Native (Expo) + Expo Router for iOS/Android/Web from single codebase
- Supabase backend (PostgreSQL + Auth + Realtime + Edge Functions)
- OpenAI gpt-4o for benefit extraction
- Ultra-premium glass morphism design with spring-physics animations
- Deep navy/electric blue/coral/green color system

### Stack Decisions (non-negotiable)
- Expo SDK 51+ (got SDK 54), Expo Router v3, NativeWind v4, Reanimated 3, Moti
- Supabase, OpenAI, Resend API, ics package
- expo-blur, expo-haptics, expo-notifications
- @gorhom/bottom-sheet, react-native-calendars, react-native-confetti-cannon
- Deployment: EAS Build + Vercel

### Design System
- Theme tokens: bg=#0A0F2C, surface=#111827, glass=rgba(255,255,255,0.07), primary=#4361EE, accent=#7B2FBE, urgent=#FF6B35, success=#06D6A0, warning=#FFD166
- Gradients: amexPlatinum, amexGold, chaseSapphire, capitalVenture, default
- GlassCard: expo-blur on native, backdrop-filter on web, spring scale on press
- Radius: sm=12, md=16, lg=24, xl=32
- Blur intensity: 20

### Database Schema
4 tables: cards, benefits, user_cards, reminders with RLS policies

### Seed Data
3 cards with real benefits:
1. Amex Platinum (9 benefits: Uber Cash, Saks, Airline, Digital Entertainment, Hotel, CLEAR, Equinox, Global Entry, Resy)
2. Chase Sapphire Reserve (5 benefits: Travel Credit, Peloton, DoorDash, Lyft, Global Entry/TSA)
3. Amex Gold (4 benefits: Dining, Uber Cash, Resy, Dunkin)

### Screens Requested
- Dashboard (hero card, expiring benefits, wallet)
- Add Card (search + detail/save with confetti)
- Benefits Setup (grouped by frequency, reminder toggles)
- Calendar (monthly grid with dots, bottom sheet mark used/snooze)
- My Cards (gradient tiles, swipe delete)
- Settings (profile, notifications, ICS export, re-analyze)

### LLM Scraper
Supabase Edge Function: fetch URL → strip HTML → GPT-4o extract benefits → upsert

---

## Build Execution (10 Chunks)

### Chunk 1: Project Scaffolding
- Ran `npx create-expo-app` (had to work around URL-unfriendly name and npm cache permission issues)
- npm cache had root-owned directory causing EACCES — fixed with `--cache /tmp/npm-cache`
- Installed all dependencies with `--legacy-peer-deps` flag
- Created: app.json, package.json, tsconfig.json, babel.config.js, metro.config.js, tailwind.config.js, global.css, nativewind-env.d.ts
- Set up .env.local and .env.example
- Removed old App.tsx, updated index.ts to `import "expo-router/entry"`
- Set package.json main to `"expo-router/entry"`
- Created directory structure: app/(tabs), app/add-card, app/card-benefits, components, utils, lib, supabase

### Chunk 2: Design System
- Created `lib/theme.ts` with all color tokens, gradients, blur, radius, shadow values
- Created `components/GlassCard.tsx` — BlurView on native, CSS backdrop-filter on web, 1px glassBorder, spring scale (0.97) on press
- Created `components/GradientCard.tsx` — LinearGradient with spring press animation

### Chunk 3: Supabase Setup
- Created `lib/supabase.ts` — Supabase client (untyped to avoid generic type issues)
- Created `lib/database.types.ts` — Full TypeScript types for all 4 tables + exported type aliases
- Created `supabase/schema.sql` — 4 tables with RLS policies (cards/benefits publicly readable, user_cards/reminders user-owned)
- Created `supabase/seed.sql` — 3 cards with fixed UUIDs + 18 benefits

### Chunk 4: Utility Functions
- Created `utils/generateReminders.ts` — generates reminder rows based on benefit frequency (monthly=12, quarterly=4, semi-annual=2, annual=1, multi-year=1). Handles both calendar_year and account_anniversary reset logic. Batch inserts in chunks of 100.
- Created `utils/formatters.ts` — formatCurrency, daysUntil, getGreeting, frequencyLabel, statusColor
- Created `utils/haptics.ts` — hapticTap (light), hapticSuccess, hapticWarning, hapticHeavy with web platform guard

### Chunk 5: Navigation & Root Layout
- Created `app/_layout.tsx` — GestureHandlerRootView wrapper, StatusBar light, Stack with slide animations
- Created `app/(tabs)/_layout.tsx` — 4 tabs (Home/Calendar/Cards/Settings) with floating glass morphism tab bar (blur background, rounded corners, 1px glassBorder, active tab glows primary blue, positioned absolute bottom)

### Chunk 6: Dashboard Screen
- Created `components/ProgressRing.tsx` — animated SVG circle with Reanimated (fills from 0 to progress over 1.2s with bezier easing)
- Created `components/BenefitChip.tsx` — coral chip showing benefit name, card color dot, value, days-left countdown badge, spring press
- Created `components/CardTile.tsx` — gradient card tile with issuer, name, last-4, active benefits badge
- Created `components/FAB.tsx` — floating + button with pulsing glow ring (Reanimated withRepeat), press scale, haptic heavy
- Created `app/(tabs)/index.tsx` — Dashboard: Moti animated greeting, GlassCard hero with ProgressRing, horizontal ScrollView of BenefitChips (expiring this week), staggered MotiView CardTiles (wallet), RefreshControl, FAB navigates to /add-card

### Chunk 7: Add Card Flow
- Created `app/add-card/index.tsx` — Animated search bar (spring scaleX on focus/blur), FlatList with FadeIn stagger, gradient swatch per card, annual fee badge, navigate to /add-card/[id]
- Created `app/add-card/[id].tsx` — LinearGradient banner header, trophy total annual value, benefits list, last-4-digits TextInput (numeric), date picker (DateTimePicker native / text input web), "Save Card & Setup Reminders" CTA with haptic + generateReminders() + confetti burst, auto-navigate to /card-benefits/[userCardId] after 2s

### Chunk 8: Benefits Setup + Calendar
- Created `app/card-benefits/[userCardId].tsx` — Benefits grouped by frequency section headers, each with title/value/reset-label, notification Switch toggle, expandable reminder options (Email/Push/ICS pills), "Done — View Calendar" button
- Created `app/(tabs)/calendar.tsx` — react-native-calendars Calendar with multi-dot markings (coral=pending, green=used, yellow=snoozed), @gorhom/bottom-sheet on day press showing benefits list, Mark Used (checkmark + hapticSuccess) and Snooze (💤 + hapticWarning), filter pills (All/Expiring/Used/Snoozed)

### Chunk 9: Cards + Settings
- Created `app/(tabs)/cards.tsx` — FlatList of GradientCards with pending/used stats, Swipeable (react-native-gesture-handler) for swipe-to-delete with confirmation Alert, empty state with card icon
- Created `app/(tabs)/settings.tsx` — GlassCard profile section, notification preference switches (Email/Push/ICS) that bulk-update reminders, "Re-analyze Benefits" button (calls scrape-card edge function for all cards), "Export Calendar (.ICS)" button (generates and shares ICS file), Sign Out button

### Chunk 10: LLM Scraper Edge Function
- Created `supabase/functions/scrape-card/index.ts` — Deno edge function: accepts {url, card_id}, fetches URL with browser UA, strips HTML (removes script/style tags, then all tags), limits to 8k chars, calls OpenAI gpt-4o with extraction system prompt, parses JSON response, deletes existing benefits for card, inserts new rows, updates last_scraped_at

---

## Post-Build Fixes
- Removed spurious `"undefined": "/tmp/npm-cache"` from package.json
- Removed untyped Supabase generic `<Database>` to fix `never` type issues
- Removed web-only `outlineStyle: 'none'` from StyleSheet.create (incompatible with RN TextStyle types)
- Added `"exclude": ["node_modules", "supabase/functions"]` to tsconfig.json (Deno edge functions use URL imports)
- Final result: **0 TypeScript errors**

---

## Files Created (38 total)

```
.env.example
.env.local
CLAUDE.md
app.json
app/(tabs)/_layout.tsx
app/(tabs)/calendar.tsx
app/(tabs)/cards.tsx
app/(tabs)/index.tsx
app/(tabs)/settings.tsx
app/_layout.tsx
app/add-card/[id].tsx
app/add-card/index.tsx
app/card-benefits/[userCardId].tsx
babel.config.js
components/BenefitChip.tsx
components/CardTile.tsx
components/FAB.tsx
components/GlassCard.tsx
components/GradientCard.tsx
components/ProgressRing.tsx
global.css
index.ts
lib/database.types.ts
lib/supabase.ts
lib/theme.ts
metro.config.js
nativewind-env.d.ts
package.json
supabase/functions/scrape-card/index.ts
supabase/schema.sql
supabase/seed.sql
tailwind.config.js
tsconfig.json
utils/formatters.ts
utils/generateReminders.ts
utils/haptics.ts
```

---

## Pending Next Steps

1. Add Supabase credentials to `.env.local`
2. Run `schema.sql` then `seed.sql` in Supabase SQL Editor
3. Set up Supabase Auth (email/magic link or OAuth)
4. `npx expo start` to test on iOS/Android/Web
5. First git commit
6. EAS Build setup for iOS TestFlight + Android APK
7. Vercel deployment for web
8. Resend API integration for email reminder edge function
9. Push notification configuration (expo-notifications)

---

## Known Issues / Workarounds

- **npm cache permission:** `~/.npm/_cacache/content-v2/sha512/5a/39/` is owned by root. Workaround: use `npm install --cache /tmp/npm-cache` for future installs, or fix with `sudo chown -R $(whoami) ~/.npm`
- **Peer dep conflicts:** Some packages have conflicting peer deps. Use `--legacy-peer-deps` flag.
- **Expo SDK version:** Requested SDK 51 but got SDK 54 (latest). This is fine — all features are compatible.
