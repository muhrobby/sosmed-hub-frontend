# Store Detail Page - Visual Guide

## Page Layout

```
┌─────────────────────────────────────────────────────────────┐
│ ← Back   STORE001 - Store Name                    [Sync Now]│
│                                                               │
├───────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │  TikTok Account Profile                                 │ │
│  ├─────────────────────────────────────────────────────────┤ │
│  │                                                         │ │
│  │  [Avatar]    ┌──────────┬──────────┬──────────┬────────┐│
│  │              │ Followers│ Following│   Likes  │ Videos ││
│  │  @username   │  15.2K   │   150    │  50.1K   │  150  ││
│  │  STORE001    └──────────┴──────────┴──────────┴────────┘│
│  │  [Connected] Connected: Jan 15, 2025  Last Sync: 2h ago │
│  └─────────────────────────────────────────────────────────┘ │
│                                                               │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │  Performance Trend                                      │ │
│  │  Last 30 days - Followers, Likes, and Videos            │ │
│  ├─────────────────────────────────────────────────────────┤ │
│  │                                                         │ │
│  │      ╭─────────────────────────────────────╮            │ │
│  │  15K │        ╱─────────────────────       │ Followers │ │
│  │  10K │    ───╱                       ╲──   │ Likes     │ │
│  │   5K │  ╱╱                              ╲  │ Videos    │ │
│  │      └────────────────────────────────────┘            │ │
│  │      Jan 1    Jan 10    Jan 20    Jan 30               │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                               │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │  Video Performance                                      │ │
│  │  45 videos with performance metrics and changes         │ │
│  ├─────────────────────────────────────────────────────────┤ │
│  │  [Search descriptions...]                               │ │
│  │                                                         │ │
│  │  ┌────┬──────────┬───────┬───────┬──────┬───────┬─────┐│ │
│  │  │IMG │ Desc     │ Views │ Likes │ Cmts │ Share │Link ││ │
│  │  ├────┼──────────┼───────┼───────┼──────┼───────┼─────┤│ │
│  │  │[📷]│ Amazing..│ 100K  │ 5K    │ 200  │ 100   │[🔗] ││ │
│  │  │    │          │ +1.2K │ +250  │ +10  │ +5    │     ││ │
│  │  ├────┼──────────┼───────┼───────┼──────┼───────┼─────┤│ │
│  │  │[📷]│ Product..│ 80K   │ 4K    │ 150  │ 80    │[🔗] ││ │
│  │  │    │          │ +800  │ +100  │ +5   │ +2    │     ││ │
│  │  └────┴──────────┴───────┴───────┴──────┴───────┴─────┘│ │
│  │                                                         │ │
│  │  Showing 10 of 45 videos    [Previous] Page 1 of 5 [Next]│
│  └─────────────────────────────────────────────────────────┘ │
│                                                               │
└───────────────────────────────────────────────────────────────┘
```

## Component Breakdown

### 1. Page Header
```typescript
┌───────────────────────────────────────┐
│ ← Back   Store Name        [Sync Now] │
└───────────────────────────────────────┘
```
- Back button → `/stores`
- Store name (from store detail)
- TikTok username (from latest user stats)
- Sync button (triggers sync, shows spinner)

### 2. TikTok Profile Card
```typescript
┌─────────────────────────────────────┐
│ TikTok Account Profile              │
├─────────────────────────────────────┤
│ [Avatar]                            │
│ @username    ┌─────────────────┐    │
│ STORE001     │ 📊 Metric Cards │    │
│ [Badge]      └─────────────────┘    │
│ Connected: Jan 15  Sync: 2h ago     │
└─────────────────────────────────────┘
```

**Metric Cards (4):**
```
┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐
│ 👥 15.2K │ │ ➕ 150   │ │ ❤️ 50.1K │ │ 🎬 150   │
│ Followers│ │ Following│ │   Likes  │ │  Videos  │
└──────────┘ └──────────┘ └──────────┘ └──────────┘
```

**Status Badges:**
- 🟢 Connected (green)
- 🔴 Disconnected (gray)
- 🟠 Token Expired (orange)

### 3. Performance Trend Chart
```typescript
┌─────────────────────────────────────┐
│ Performance Trend                   │
│ Last 30 days - Followers, Likes...  │
├─────────────────────────────────────┤
│                                     │
│  15K ╭────────────────╮             │
│  10K │  ──╱──────╲─   │ Legend:     │
│   5K │╱╱          ╲╲  │ Followers   │
│      └────────────────┘ Likes       │
│      Jan 1   →   Jan 30 Videos      │
└─────────────────────────────────────┘
```

**Chart Features:**
- 3 lines (Followers, Likes, Videos)
- X-axis: Date (formatted "Jan 15")
- Y-axis: Formatted numbers (15K, 1.2M)
- Tooltip on hover
- Responsive (350px height)

### 4. Video Performance Table
```typescript
┌────────────────────────────────────────────────────┐
│ Video Performance                                  │
│ 45 videos with performance metrics and changes     │
├────────────────────────────────────────────────────┤
│ [🔍 Search descriptions...]                        │
│                                                    │
│ ┌─────┬─────────┬─────────┬────────┬───────┬────┐│
│ │ IMG │  DESC   │  VIEWS  │ LIKES  │ CMTS  │LINK││
│ ├─────┼─────────┼─────────┼────────┼───────┼────┤│
│ │ 📷  │ Amazing │ 100,000 │ 5,000  │  200  │ 🔗 ││
│ │     │ prod... │ +1.2K ↗│ +250 ↗│ +10 ↗│Open││
│ └─────┴─────────┴─────────┴────────┴───────┴────┘│
│                                                    │
│ Showing 10 of 45   [◀ Prev] Page 1/5 [Next ▶]    │
└────────────────────────────────────────────────────┘
```

**Table Columns:**
1. **Video** - Thumbnail (14×20)
2. **Description** - Truncated to 80 chars
3. **Views** - Number + Delta badge
4. **Likes** - Number + Delta badge
5. **Comments** - Number + Delta badge
6. **Shares** - Number + Delta badge
7. **Posted** - Relative time
8. **Link** - External link button

**Delta Badges:**
```
Positive: [+1.2K ↗]  (green)
Negative: [-250 ↘]   (red)
Zero:     [  0  –]   (gray)
```

---

## Responsive Breakpoints

### Mobile (< 640px)
```
┌─────────────────┐
│ Header          │
├─────────────────┤
│ [Avatar]        │
│ @username       │
│ ┌──────────┐    │
│ │ Metric 1 │    │
│ │ Metric 2 │    │
│ │ Metric 3 │    │
│ │ Metric 4 │    │
│ └──────────┘    │
├─────────────────┤
│ Chart (full)    │
├─────────────────┤
│ Table (scroll)  │
└─────────────────┘
```

### Tablet (640px - 1024px)
```
┌───────────────────────┐
│ Header                │
├───────────────────────┤
│ [Avatar]  ┌────┬────┐ │
│ @username │ M1 │ M2 │ │
│           ├────┼────┤ │
│           │ M3 │ M4 │ │
│           └────┴────┘ │
├───────────────────────┤
│ Chart (full width)    │
├───────────────────────┤
│ Table (full width)    │
└───────────────────────┘
```

### Desktop (> 1024px)
```
┌─────────────────────────────────┐
│ Header                          │
├─────────────────────────────────┤
│ [Avatar]  ┌───┬───┬───┬───┐     │
│ @username │M1 │M2 │M3 │M4 │     │
│           └───┴───┴───┴───┘     │
├─────────────────────────────────┤
│ Chart (full width)              │
├─────────────────────────────────┤
│ Table (full width, all columns) │
└─────────────────────────────────┘
```

---

## User Interactions

### 1. Navigation
- **Back button** → Returns to `/stores`
- **"View details" in stores list** → Opens `/stores/[code]`

### 2. Data Actions
- **Sync Now button** → Triggers sync, shows spinner, toast on success
- **Search input** → Filters videos by description (client-side)
- **Sort columns** → Click column header to sort
- **Pagination** → Previous/Next buttons

### 3. External Links
- **Video link** → Opens TikTok video in new tab
- **Avatar click** → (No action, could link to TikTok profile)

---

## Loading States

### Initial Load
```
┌─────────────────────────────────┐
│ [■■■■    ] Loading...           │ ← Skeleton
├─────────────────────────────────┤
│ [■■■■■■■■■] [■■■■] [■■■■] [■■■■]│ ← Card skeleton
├─────────────────────────────────┤
│ [■■■■■■■■■■■■■■■■■■■■■■■■■■■■]  │ ← Chart skeleton
├─────────────────────────────────┤
│ [■■■■■■■■■■] [■■■■] [■■■■]      │ ← Table skeleton
└─────────────────────────────────┘
```

### Sync in Progress
```
┌─────────────────────────────────┐
│ ← Back   STORE001    [⟳ Syncing...]│
└─────────────────────────────────┘
```
- Button shows spinner
- Toast notification appears
- Data refetches after 3 seconds

---

## Error States

### Store Not Found
```
┌─────────────────────────────────┐
│ ⚠️ Failed to load store details │
│    Please try again later        │
└─────────────────────────────────┘
```

### No Data Available
```
┌─────────────────────────────────┐
│ Performance Trend               │
├─────────────────────────────────┤
│                                 │
│   ╭─────────────────╮           │
│   │  No trend data  │           │
│   │   available     │           │
│   ╰─────────────────╯           │
└─────────────────────────────────┘
```

---

## Data Flow

```
User visits /stores/STORE001
         ↓
Page loads with loading skeletons
         ↓
┌────────┴────────┐
│                 │
↓                 ↓                 ↓
GET /stores/     GET /user-stats   GET /video-stats
{storeCode}      ?days=30           ?days=30
         ↓                 ↓                 ↓
Store Detail     UserStats[]       VideoStats[]
         ↓                 ↓                 ↓
Profile Card     Trend Chart       Video Table
                                   (with deltas)
```

---

## Key Features

### 1. Delta Calculation
**Algorithm:**
1. Group video stats by `videoId`
2. Sort each group by `snapshotDate` (newest first)
3. Take latest and previous snapshots
4. Calculate delta: `latest.views - previous.views`
5. Render badge based on delta value

### 2. Responsive Grid
**CSS:**
```css
grid-cols-1          /* Mobile: 1 column */
sm:grid-cols-2       /* Tablet: 2 columns */
lg:grid-cols-4       /* Desktop: 4 columns */
```

### 3. Smart Formatting
**Numbers:**
- 1,234 → "1.2K"
- 1,234,567 → "1.2M"

**Dates:**
- < 1 hour → "Just now" / "5 minutes ago"
- < 1 day → "3 hours ago"
- 1 day → "Yesterday"
- < 7 days → "3 days ago"
- < 30 days → "2 weeks ago"
- > 30 days → "Jan 15, 2025"

---

## Performance

### Optimizations
- **React Query caching** (5-minute stale time)
- **Client-side pagination** (only 10 rows rendered)
- **Image optimization** (Next.js Image, lazy load)
- **Memoized calculations** (TanStack Table)

### Data Size
- User stats: 30 snapshots (~5KB)
- Video stats: N videos × 30 days (~500KB for 100 videos)
- Charts: 30 data points
- Table: 10 rows visible at a time

---

*Visual Guide Created: February 1, 2025*  
*Component: Store Detail Page*  
*Phase 4: COMPLETE* ✅
