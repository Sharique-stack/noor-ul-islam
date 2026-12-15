# Working Buttons and New Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make every button on noor-ul-islam.vercel.app work, and give each destination its own page built from noorulislam.ca's content.

**Architecture:**
- Expo Router replaces the single `App.tsx`.
- `src/app/_layout.tsx` holds what every page shares: the header with its phone menu, the UPDATE banner, and the home-data fetch.
- Each page is a route file that renders inside a `Page` frame: a scroll view, the page content, then the footer.
- Pure logic lives in `src/lib/` and is tested with `node --test`: the navigation model and the monthly timetable.

**Tech Stack:**
- Expo SDK 57 (~57.0.26), Expo Router (single-page web output), react-native-web 0.21 and TypeScript strict.
- Masjidal's `/timings` API, read from the browser.
- Vercel static hosting.

**Spec:** `docs/superpowers/specs/2026-12-15-site-pages-design.md`

## Global Constraints

- **Home page look:**
  - The home page looks as it does now at 375, 768 and 1280 px wide.
  - The only exceptions are the removed Donate button and the newly working tabs.
- **Header links:**
  - On desktop (1024 px and up), exactly: Home, Prayer Timings, Our Facility, Announcements, Ta’leem & Maktab.
    The apostrophe in "Ta’leem" is U+2019, as now.
  - No Donate button or page anywhere.
- **Page addresses:** `/`, `/prayer-times`, `/programs-services`, `/facility`, `/announcements`, `/about-us` and
  `/contact`.
- **Announcements:** the fixed card that is in `App.tsx` today, unchanged. No admin-post rendering (the user said
  "Not now").
- **No backend changes and no contact form.**
- **Copy:**
  - Page text condenses noorulislam.ca into our own wording.
  - Names, dates, addresses and times stay exact.
  - Facts are listed per page in Task 4 and Task 5.
- **Packages:** installed only with `npx expo install`, and `web.output` is `"single"`.
- **Masjidal:**
  - The key is the one inline in `App.tsx` today. It is origin-locked, so local requests get 403.
  - The timetable request is `GET https://api.masjidal.com/timings?start_date=YYYY-MM-DD&end_date=YYYY-MM-DD`
    with headers `x-api-key: <key>` and `Accept: application/vnd.masjidal.com.v1+json`.
- **Commits:**
  - Commit on branch `site-pages`. Leave `.claude/` uncommitted.
  - `main` is pushed only when the user says to publish, because pushing main publishes the site.
- **Tests:**
  - Frontend tests live in `C:/Users/shari/AppData/Local/Temp/claude/s/161929171262/scratchpad/fe-tests/`, as before.
  - They import modules through `file:///C:/Users/shari/Downloads/noorulislam/noor-ul-islam-app/src/lib/<name>.ts`.
  - Run all of them with `node --test C:/Users/shari/AppData/Local/Temp/claude/s/161929171262/scratchpad/fe-tests/`.

## Review Focus

1. **Opening or reloading a page address directly** (`/about-us`, `/about-us/`, `/prayer-times`) on the live
   site shows that page, not a 404. This is pinned by the Task 1 `vercel.json` and the Task 6 SPA-server and
   live checks.
2. **Masjidal can't be reached** (403 on localhost, an ad blocker, an outage, or no answer in 10 s). The Monthly
   tab then shows a message and a link to noorulislam.ca's monthly calendar, never an endless spinner or a blank
   space. Pinned by Task 3 step 7.
3. **Month edges:**
   - January, where the day before is in the previous year.
   - February in a leap year.
   - A day whose times are "N/A" or missing.
   - Masjidal sending fewer days than asked.

   The table shows what exists, with "—" for gaps. Pinned by the Task 3 tests.
4. **The phone menu:**
   - It opens and closes from the icon, and closes after choosing a page.
   - It marks the current page.
   - It sits above the banner at 375 and 768 px.

   Pinned by Task 2 step 8.
5. **Tapping the link of the page you're on** scrolls it to the top, and the browser's Back button returns to the
   previous page. Pinned by Task 2 step 8.

---

### Task 1: Run the site on Expo Router, home page unchanged

**Files:**
- Modify: `package.json` (`main`), `app.json`
- Create: `src/app/_layout.tsx`, `vercel.json`
- Move: `App.tsx` → `src/app/index.tsx` (`git mv`, then fix the relative paths)
- Delete: `index.ts`

**Interfaces:**
- Produces: the route tree under `src/app/`, with `src/app/index.tsx` default-exporting the home page component
  (today's `App`, renamed `HomePage`).

- [ ] **Step 1: Branch.** Run `git checkout -b site-pages`.
- [ ] **Step 2: Install the router.** Run
  `npx expo install expo-router react-native-safe-area-context react-native-screens expo-linking expo-constants expo-status-bar`.
  Expected: it exits 0, and `package.json` lists `expo-router` ~57.
- [ ] **Step 3: Configure the app.**
  - `package.json`: set `"main": "expo-router/entry"`.
  - `app.json`: add `"scheme": "noorulislam"` and `"plugins": ["expo-router"]`, and set `"web": { "favicon": "./assets/favicon.png", "output": "single" }`.
  - Delete `index.ts`.
- [ ] **Step 4: Move the page.**
  - Run `git mv App.tsx src/app/index.tsx`.
  - Change `require('./assets/…')` to `require('../../assets/…')`, and `./src/lib/…` to `../lib/…`.
  - Rename the component `HomePage`.
  - Create `src/app/_layout.tsx` default-exporting `RootLayout`, which returns `<Slot />` from `expo-router`.
- [ ] **Step 5: Add `vercel.json`,** as the Expo docs give it for single-page output:

```json
{
  "buildCommand": "expo export -p web",
  "outputDirectory": "dist",
  "devCommand": "expo",
  "cleanUrls": true,
  "framework": null,
  "rewrites": [{ "source": "/:path*", "destination": "/" }]
}
```

- [ ] **Step 6: Typecheck and diagnose.** Run `npx tsc --noEmit`.
  - Expected: only the existing `position: 'sticky'` error.
  - Run `npx expo-doctor`. Expected: no new dependency problems.
- [ ] **Step 7: Check that nothing changed on screen.**
  - Restart the `expo-web` preview with `--clear`.
  - At 1280, 768 and 375 px, confirm the header, hero, prayer section, Ayat/Hadith, facility slider,
    announcements, programs and footer render as before.
  - Confirm the facility arrows still work, and that the console shows no new errors apart from Masjidal's
    expected 403.
- [ ] **Step 8: Check the production build.**
  - Run `npx expo export -p web --clear --output-dir <scratchpad>/export-router`.
  - Expected: `index.html` contains `widgets.masjidal.com/timetable/v0/widget.js` and the Render API address.
- [ ] **Step 9: Commit.**
  - `git add -A -- package.json package-lock.json app.json vercel.json src docs index.ts App.tsx`
  - `git commit` with the message "Run the site on Expo Router".

### Task 2: Shared site shell (header, phone menu, footer, page frame)

**Files:**
- Create:
  - `src/lib/navigation.ts`, `src/lib/contact.ts`, `src/lib/webLink.ts`, `src/lib/usePageTitle.ts`,
    `src/lib/siteData.tsx`
  - `src/components/Header.tsx`, `src/components/MarqueeBanner.tsx`, `src/components/Footer.tsx`,
    `src/components/Page.tsx`, `src/components/sectionStyles.ts`
  - `src/app/+not-found.tsx`
- Modify: `src/app/_layout.tsx`, `src/app/index.tsx`
- Test: `<fe-tests>/navigation.test.ts`

**Interfaces:**
- Produces (`navigation.ts`):

  ```ts
  type SitePath = '/' | '/prayer-times' | '/programs-services' | '/facility' | '/announcements' | '/about-us' | '/contact'
  interface SitePage { label: string; path: SitePath; inHeader: boolean }
  SITE_PAGES: readonly SitePage[]
  HEADER_PAGES: readonly SitePage[]
  isCurrentPage(pathname: string, path: SitePath): boolean
  pageTitle(label: string | null): string
  ```

- Produces (`contact.ts`):
  - `MASJID_ADDRESS = '659 Lincoln Road, Windsor, Ontario N8Y-2G8'`
  - `MASJID_PHONE = '519-999-2561'`
  - `PHONE_URL = 'tel:+15199992561'`
  - `DIRECTIONS_URL = 'https://www.google.com/maps/dir/?api=1&destination=659%20Lincoln%20Road%2C%20Windsor%2C%20ON%20N8Y%202G8'`
  - `MAP_EMBED_URL`: the Google Maps embed `src` from noorulislam.ca's About Us iframe.
- Produces (`webLink.ts`): `externalLinkProps(url: string, newTab: boolean): object`.
  - On web: `{ href, hrefAttrs: newTab ? { target: '_blank', rel: 'noopener noreferrer' } : undefined, accessibilityRole: 'link' }`.
    react-native-web then renders a real `<a>`.
  - Elsewhere: `{ accessibilityRole: 'link', onPress: () => Linking.openURL(url) }`.
- Produces (`usePageTitle.ts`): `usePageTitle(title: string): void`, which sets `document.title` on web.
- Produces (`siteData.tsx`):
  - `AnnouncementData`, `SpiritualData` and `OfferingData`, plus `DEFAULT_OFFERINGS` and `DEFAULT_MARQUEE_TEXT`,
    all moved from `App.tsx`.
  - `SiteDataProvider({ children })`, which runs today's `fetchBackendData` logic once.
  - `useSiteData(): { marqueeText: string; ayatItem: SpiritualData | null; hadithItem: SpiritualData | null; offerings: OfferingData[] }`.
- Produces (`Page.tsx`):
  - `PageScrollContext`, which holds a `RefObject<ScrollView | null>`.
  - `useScrollPageToTop(): () => void`.
  - `Page({ title, children })`: sets the title, then renders `ScrollView` (the ref, `scrollContent` style), the
    children and `<Footer />`.
  - `PageHeading({ title, subtitle? })`: a dark green band with a white title and a mint subtitle, using the
    existing `sectionTitleWhite` and `sectionSubtitleWhite` look.
- Produces (`sectionStyles.ts`): `sectionStyles`, with the section, title and subtitle styles moved verbatim from
  `App.tsx`.

- [ ] **Step 1: Write the failing test** `<fe-tests>/navigation.test.ts`:

```ts
test('the header keeps its five links, in order, and nothing for Donate', () => {
  assert.deepEqual(HEADER_PAGES.map((p) => p.label),
    ['Home', 'Prayer Timings', 'Our Facility', 'Announcements', 'Ta’leem & Maktab']);
  assert.deepEqual(SITE_PAGES.map((p) => p.path),
    ['/', '/prayer-times', '/facility', '/announcements', '/programs-services', '/about-us', '/contact']);
  assert.ok(SITE_PAGES.every((p) => !/donat/i.test(p.label)));
});
test('marks the current page, ignoring a trailing slash', () => {
  assert.equal(isCurrentPage('/', '/'), true);
  assert.equal(isCurrentPage('/facility', '/'), false);
  assert.equal(isCurrentPage('/about-us/', '/about-us'), true);
  assert.equal(isCurrentPage('/announcements', '/about-us'), false);
});
test('page titles', () => {
  assert.equal(pageTitle('Contact Us'), 'Contact Us – Noor Ul Islam Windsor');
  assert.equal(pageTitle(null), 'Noor Ul Islam – Islamic Center of Windsor');
});
```

- [ ] **Step 2: Run it.** Expected: it fails because `navigation.ts` doesn't exist.
- [ ] **Step 3: Implement `navigation.ts`** with About Us and Contact Us as `inHeader: false`, last.
  Then run the test. Expected: PASS.
- [ ] **Step 4: Move the shared pieces out of `src/app/index.tsx`,** with their styles verbatim:
  - The nav bar becomes `Header`. The sticky style is cast, which ends the `tsc` error.
  - `MarqueeBanner` moves as it is.
  - The footer becomes `Footer`.
  - The types and the fetch move into `siteData.tsx`.
  - `_layout.tsx` renders today's `SafeAreaView` and `StatusBar`, then
    `SiteDataProvider > PageScrollContext.Provider > Header + MarqueeBanner(message = useSiteData().marqueeText) + <Slot />`.
  - `index.tsx` wraps its sections in `<Page title={pageTitle(null)}>`.
- [ ] **Step 5: Write `Header`.**
  - The logo and every link are `Link`s (with `asChild` where the child is a `Pressable`).
  - Pressing the link of the current page calls `useScrollPageToTop()`.
  - Desktop shows `HEADER_PAGES`. The current page's text is `#004B39` with a 2 px `#D4AF37` underline.
  - Donate is removed.
  - Below 1024 px:
    - The menu icon is a `Pressable` with `accessibilityLabel` "Open menu" or "Close menu" and
      `aria-expanded` on web.
    - It toggles a panel absolutely positioned under the nav bar (white, shadow, `zIndex` above the banner).
    - The panel lists all `SITE_PAGES` with the current one marked.
    - The panel closes when `usePathname()` changes.
- [ ] **Step 6: Write `Footer` and the not-found page.**
  - `Footer` keeps today's brand, address, phone, line and copyright.
  - The address uses `externalLinkProps(DIRECTIONS_URL, true)`, and the phone uses
    `externalLinkProps(PHONE_URL, false)`.
  - Add a wrapped row of `Link`s to every `SITE_PAGES` entry.
  - `+not-found.tsx`: `Page` titled "Page not found", with a `PageHeading` and a `Link` to `/`.
- [ ] **Step 7: Wire the hero buttons.** In `index.tsx`, wrap View Prayer Times in
  `Link href="/prayer-times" asChild` and Explore Programs in `Link href="/programs-services" asChild`.
- [ ] **Step 8: Check in the browser** at 1280, 768 and 375 px.
  - Every header, menu, hero and footer link reaches its address. Pages not built yet show the not-found page.
  - The current page is marked.
  - The logo and Home on `/` scroll it to the top.
  - Back returns to the previous page.
  - The menu opens and closes, sits above the banner, and closes after choosing a page.
  - The tab title changes per page.
  - The footer phone is `<a href="tel:+15199992561">`, and the address opens directions in a new tab.
  - The home page looks as before.
  - Run `npx tsc --noEmit`. Expected: 0 errors.
- [ ] **Step 9: Commit:** "Add the site header, phone menu and footer with page links".

### Task 3: Prayer schedule with working Daily and Monthly tabs

**Files:**
- Create:
  - `src/lib/masjidal.ts`, `src/lib/monthlyTimetable.ts`
  - `src/components/MasjidalWidget.tsx`, `src/components/MonthlyTimetable.tsx`,
    `src/components/PrayerSchedule.tsx`
- Modify: `src/app/index.tsx` (its prayer section becomes `<PrayerSchedule />`)
- Test: `<fe-tests>/monthlyTimetable.test.ts`

**Interfaces:**
- Produces (`masjidal.ts`):
  - `MASJIDAL_API_KEY`, `MASJIDAL_WIDGET_ID` (`'X75jYowIfSoHRax6y0mjT'`) and
    `MONTHLY_CALENDAR_URL = 'https://noorulislam.ca/?masjidal_monthly=1'`.
  - `timingsUrl(start: string, end: string): string`.
  - `MASJIDAL_HEADERS`.
- Produces (`monthlyTimetable.ts`):
  - `PRAYERS = ['fajr', 'zuhr', 'asr', 'maghrib', 'isha'] as const`, and `type Prayer`.
  - `interface PrayerTimes { athan: string | null; iqamah: string | null; iqamahChanged: boolean }`.
  - `interface MonthlyRow { date: string; day: number; weekday: string; hijri: string; sunrise: string | null; prayers: Record<Prayer, PrayerTimes>; isToday: boolean }`.
  - `monthRequestRange(today: Date): { start: string; end: string }`.
  - `buildMonthlyRows(body: unknown, start: string, today: Date): MonthlyRow[]`.
  - `jummahTime(body: unknown): string | null`.
- Masjidal's data, as captured on 2026-12-15:
  - `data.timings[i]` is `{ date: 'Tuesday, Dec 1, 2026', hijri_date: '21, 1448', hijri_month: 'Jumada al-Thani', iqamah: { fajr: '6:50 AM', zuhr, asr, maghrib, isha, jummah1: '1:30 PM', jummah2: 'N/A', jummah3 }, salah: { fajr: '6:07 AM', sunrise: '7:42 AM', zuhr, asr, maghrib, isha } }`.
  - Each day's date comes from `start` plus its index, not from the `date` text.

- [ ] **Step 1: Write the failing tests** `<fe-tests>/monthlyTimetable.test.ts`.
  - A helper `day(overrides)` builds a day shaped like the capture. Its defaults are hijri `'21, 1448'`
    Jumada al-Thani, and these times:

    | | Fajr | Sunrise | Zuhr | Asr | Maghrib | Isha | Jumu’ah 1 |
    | --- | --- | --- | --- | --- | --- | --- | --- |
    | Iqamah | 6:50 AM | | 1:00 PM | 3:45 PM | 5:05 PM | 7:30 PM | 1:30 PM |
    | Salah | 6:07 AM | 7:42 AM | 12:27 PM | 3:19 PM | 5:03 PM | 6:34 PM | |

  - Overrides replace whole fields.
  - The main test's `body` is these three days: the day before with Fajr iqamah 6:45 AM and hijri `'20, 1448'`,
    then `day({})`, then a day with hijri `'22, 1448'`.

```ts
test('asks for the day before the month through its last day', () => {
  assert.deepEqual(monthRequestRange(new Date(2026, 11, 15)), { start: '2026-11-30', end: '2026-12-31' });
  assert.deepEqual(monthRequestRange(new Date(2027, 0, 1)), { start: '2026-12-31', end: '2027-01-31' });
  assert.deepEqual(monthRequestRange(new Date(2028, 1, 10)), { start: '2028-01-31', end: '2028-02-29' });
});
test('builds one row per day of the month, marking changed iqamah times', () => {
  // timings: Nov 30 (fajr iqamah 6:45 AM), Dec 1 (6:50 AM, hijri 21 Jumada al-Thani), Dec 2 (6:50 AM, hijri 22)
  const rows = buildMonthlyRows(body, '2026-11-30', new Date(2026, 11, 2));
  assert.equal(rows.length, 2);
  assert.deepEqual([rows[0].date, rows[0].day, rows[0].weekday, rows[0].hijri], ['2026-12-01', 1, 'Tue', '21 Jumada al-Thani']);
  assert.deepEqual(rows[0].prayers.fajr, { athan: '6:07', iqamah: '6:50', iqamahChanged: true });
  assert.equal(rows[0].sunrise, '7:42');
  assert.deepEqual([rows[1].hijri, rows[1].prayers.fajr.iqamahChanged, rows[1].isToday, rows[0].isToday], ['22', false, true, false]);
});
test('names the Hijri month again when it changes', () => {
  const body = { data: { timings: [day({ hijri_date: '28, 1448' }), day({ hijri_date: '29, 1448' }),
    day({ hijri_date: '1, 1448', hijri_month: 'Rajab' })] } };
  assert.deepEqual(buildMonthlyRows(body, '2026-12-08', new Date(2026, 11, 1)).map((r) => r.hijri),
    ['29 Jumada al-Thani', '1 Rajab']);
});
test('gaps stay empty: N/A, missing times and malformed answers', () => {
  const body = { data: { timings: [day({}), day({ iqamah: { fajr: 'N/A' }, salah: undefined }), day({})] } };
  const rows = buildMonthlyRows(body, '2026-11-30', new Date(2026, 11, 15));
  assert.deepEqual(rows[0].prayers.fajr, { athan: null, iqamah: null, iqamahChanged: false });
  assert.equal(rows[0].sunrise, null);
  assert.equal(rows[1].prayers.fajr.iqamahChanged, false); // compared with the last known time, 6:50
  for (const bad of [null, {}, { data: { timings: 'x' } }]) assert.deepEqual(buildMonthlyRows(bad, '2026-11-30', new Date()), []);
});
test('finds the Jumu’ah time', () => {
  assert.equal(jummahTime(body), '1:30 PM');
  assert.equal(jummahTime(allNotAvailableBody), null);
});
```

- [ ] **Step 2: Run them.** Expected: they fail because `monthlyTimetable.ts` doesn't exist.
- [ ] **Step 3: Implement `monthlyTimetable.ts`.**
  - Times: `'6:50 AM'` becomes `'6:50'`, ignoring case and spacing. `'N/A'` and blanks become `null`.
  - The Hijri label is `'<day> <month>'` on the first row and whenever the month changes, otherwise `'<day>'`.
  - Run the tests. Expected: PASS.
- [ ] **Step 4: Move the Masjidal pieces.** Create `masjidal.ts`, and move today's web `<div>` with
  `<masjidal-widget>` into `MasjidalWidget` (with its native placeholder), using the constants.
- [ ] **Step 5: Write `MonthlyTimetable`.**
  - On mount it takes `{ start, end } = monthRequestRange(new Date())` and fetches `timingsUrl(start, end)` with
    `MASJIDAL_HEADERS` and a 10 s abort.
  - The rows come from `buildMonthlyRows(body, start, new Date())`. An empty result counts as a failure.
  - The table has a header row (Date, Hijri, Fajr, Sunrise, Zuhr, Asr, Maghrib, Isha) and one row per
    `MonthlyRow`.
  - Each prayer cell shows the athan over the iqamah. A changed iqamah is bold `#B45309`, today's row has a
    `#FEF3C7` background, and gaps show "—".
  - The table sits in a horizontal `ScrollView` with fixed column widths, so phones scroll it sideways.
  - Above it: "Iqamah times in bold · Jumu’ah <jummahTime>", where `jummahTime` is not null.
- [ ] **Step 6: Write `PrayerSchedule`.**
  - It holds today's section header: "Prayer Schedule" with the Daily/Monthly switcher, in its existing styles.
  - Daily renders `MasjidalWidget` and Monthly renders `MonthlyTimetable`.
  - It replaces section 4 in `index.tsx`.
- [ ] **Step 7: Check the error path.**
  - Locally Masjidal answers 403, so Monthly must show: "This month's timetable couldn't be loaded here." plus a
    link "Open the monthly calendar on noorulislam.ca" (`externalLinkProps(MONTHLY_CALENDAR_URL, true)`).
  - Run the check at 375 and 1280 px.
- [ ] **Step 8: Check the table with real-shaped data.**
  - In the browser pane, replace `window.fetch` for `api.masjidal.com` with the captured December sample, then
    open Monthly.
  - Expected: 31 rows, the Dec 1 Fajr, Maghrib and Isha iqamah times bold, today highlighted, and sideways
    scrolling at 375 px.
  - Run `npx tsc --noEmit` (0 errors) and all `fe-tests`.
- [ ] **Step 9: Commit:** "Make the Daily and Monthly prayer tabs work".

### Task 4: Prayer Timings, Our Facility and Announcements pages

**Files:**
- Create:
  - `src/components/FacilitySlider.tsx`, `src/components/AnnouncementCard.tsx`, `src/components/InfoCard.tsx`
  - `src/app/prayer-times.tsx`, `src/app/facility.tsx`, `src/app/announcements.tsx`
- Modify: `src/app/index.tsx`, so it uses the moved components

**Interfaces:**
- Produces:
  - `FacilitySlider()` and `AnnouncementCard()`, moved with their styles and with `FACILITY_PHOTOS` and
    `webAriaCurrent` beside the slider.
  - `InfoCard({ icon, title, children })`: a white card with a `FontAwesome5` icon in today's
    `programIconWrapper`, a title in `academyTitleText` style, and children.
- Consumes: `Page`, `PageHeading`, `sectionStyles` and `pageTitle` from Task 2, and `PrayerSchedule` from Task 3.

- [ ] **Step 1: Move the two sections.** Move the slider and the announcements card out of `index.tsx`
  unchanged. Recheck the home page at 1280 and 375 px: it should be identical.
- [ ] **Step 2: Build `/prayer-times`.**
  - `PageHeading` "Prayer Timings" with the subtitle "Daily and monthly salah times".
  - Then `PrayerSchedule`.
  - Then an `InfoCard` "5 Times Daily Salah": a large, accessible prayer area for all five daily prayers, and a
    spacious wudu (ablution) area.
- [ ] **Step 3: Build `/facility`.**
  - `PageHeading` "Our Facility" with the subtitle "Masjid Noor Ul Islam & Cultural Center".
  - Then `FacilitySlider` on today's dark facility background.
  - Then three `InfoCard`s:
    - "Prayer Hall": large and accessible, for the five daily prayers.
    - "Wudu Area": spacious.
    - "From Church to Masjid": an old church at 659 Lincoln Road, transformed into Noor-ul-Islam Masjid.
- [ ] **Step 4: Build `/announcements`.** `PageHeading` "Announcements" with the subtitle "Moon sighting and masjid
  news", then `AnnouncementCard`.
- [ ] **Step 5: Check them.**
  - Each page at 375, 768 and 1280 px, its title, its header marking, the slider arrows on `/facility`, and the
    Hilal link on `/announcements`.
  - Reload each address.
  - Run `npx tsc --noEmit`. Expected: 0 errors.
- [ ] **Step 6: Commit:** "Add the Prayer Timings, Our Facility and Announcements pages".

### Task 5: Ta’leem & Maktab, About Us and Contact Us pages

**Files:**
- Create: `src/components/OfferingCard.tsx`, `src/app/programs-services.tsx`, `src/app/about-us.tsx`,
  `src/app/contact.tsx`
- Modify: `src/app/index.tsx` (uses the moved `OfferingCard`)

**Interfaces:**
- Produces: `OfferingCard({ title, subtitle, desc, icon })`, moved with its styles.
- Consumes: `InfoCard` from Task 4. From Task 2: `useSiteData().offerings`, `externalLinkProps`, and `PHONE_URL`,
  `MASJID_PHONE`, `MASJID_ADDRESS`, `DIRECTIONS_URL` and `MAP_EMBED_URL`.

- [ ] **Step 1: Build `/programs-services`.**
  - `PageHeading` "Ta’leem & Maktab" with the subtitle "Programs & Services".
  - Then the offering cards, as on home.
  - Then `InfoCard`s:
    - "5 Times Daily Salah".
    - "Maktab Program":
      - It teaches children the Quran with proper tajweed, plus basic Islamic knowledge.
      - It lists the three key features: Quranic Education (tajweed, memorizing key surahs), Character
        Development (manners, respect, kindness, honesty), and Community Engagement (events, Quran competitions,
        communal prayers).
      - It has a gold badge "Still accepting new students", and a "Call 519-999-2561 to ask about the Maktab"
        link using `PHONE_URL`.
    - "Ta’leem Program": Ahadeeth read after salah, with four benefits: a stronger connection with the Sunnah,
      growth in knowledge, guidance for everyday life, and steady spiritual growth.
    - "Hifz Program": "Coming soon".
- [ ] **Step 2: Build `/about-us`.**
  - `PageHeading` "About Us" with the subtitle "Masjid Noor-ul-Islam".
  - The mission: a place of worship, learning and community, fostering a deeper connection with Allah (SWT)
    through worship, knowledge and Islamic values, and welcoming Muslims of all ages.
  - A three-step history:
    - Ramadan 1983: a small rented space on Wyandotte Street.
    - Then 747 Lincoln Road, as the community and the new Maktab grew.
    - Today: an old church at 659 Lincoln Road, transformed into the masjid.
  - A closing line on the journey "from a small start to a thriving community".
- [ ] **Step 3: Build `/contact`.**
  - `PageHeading` "Contact Us" with the subtitle "Feedback, questions and directions".
  - `InfoCard`s:
    - "Call Us": `MASJID_PHONE`, tap to call.
    - "Visit Us": `MASJID_ADDRESS`, with a "Get directions" link.
    - "Feedback": "If you have feedback or a concern, please call us at 519-999-2561."
  - On web, an `<iframe src={MAP_EMBED_URL}>`, 100% wide, 380 px high, no border, rounded 12 px, with the title
    "Map to Masjid Noor Ul Islam".
- [ ] **Step 4: Check them.**
  - Each page at 375, 768 and 1280 px, with its title and header marking.
  - The phone link is `tel:+15199992561`, directions open in a new tab, and the map loads.
  - Reload each address.
  - Run `npx tsc --noEmit`. Expected: 0 errors.
- [ ] **Step 5: Commit:** "Add the Ta’leem & Maktab, About Us and Contact Us pages".

### Task 6: Full check, then publish on the user's word

**Files:**
- Create: `<scratchpad>/scripts/spa_server.py`. It serves a folder like Vercel does here: an existing file, else
  `<path>.html`, else `index.html`.
- Possibly modified: `package.json` and `eslint.config.js`, if `npx expo lint` sets up ESLint.

- [ ] **Step 1: Run the checks.**
  - `npx tsc --noEmit`: 0 errors.
  - `npx expo lint`: 0 errors. Fix anything it reports in the new files.
  - All `fe-tests`: pass.
- [ ] **Step 2: Build and serve it like Vercel.**
  - Run `npx expo export -p web --clear --output-dir <scratchpad>/export-pages`, and serve it with
    `spa_server.py` on 127.0.0.1:5050.
  - Expected:
    - `/`, `/about-us`, `/about-us/`, `/prayer-times` and `/contact` all load the right page.
    - An unknown path shows "Page not found".
    - `index.html` still has the Masjidal script.
- [ ] **Step 3: Click every button** on the served build at 375, 768 and 1280 px:
  - the header links, the menu, the logo and the hero buttons
  - the Daily/Monthly tabs
  - the facility arrows and dots, the Hilal link
  - the footer links, phone and directions
  - the Maktab call link and the map

  Expected: none is a dead end.
- [ ] **Step 4: Ask the user to publish.** On their yes:
  - `git checkout main && git merge --ff-only site-pages && git push origin main && git branch -d site-pages`.
- [ ] **Step 5: Check the live site** after Vercel's new bundle appears (about 30 s).
  - The page addresses load directly.
  - Monthly shows the real December table from Masjidal.
  - The Daily widget loads.
  - The console is clean apart from known blockers.
