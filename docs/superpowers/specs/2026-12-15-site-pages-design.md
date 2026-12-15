# Working buttons and new pages: design

Date: 2026-12-15. Approved in chat ("Sounds right"), with Donate taken off for now.

## Intent

Nothing on https://noor-ul-islam.vercel.app should be a dead end. Every button leads somewhere. Where a button
points at content that has no page yet, that page is built from noorulislam.ca's content. The original brief
asks for a site "modeled strictly after the content and offerings of noorulislam.ca". The aim is a site that
feels finished, where visitors can find their way around as on the real masjid site.

## Current state (2026-12-15)

- The site is one long page (`App.tsx`).
- **Works:** the logo and Home (scroll to top), the facility arrows and dots, and the Hilal Committee link.
- **Does nothing:**
  - the header links Prayer Timings, Our Facility, Announcements and Ta'leem & Maktab, and Donate
  - the hero buttons View Prayer Times and Explore Programs
  - the Daily/Monthly tabs, which change the highlight only
  - the menu icon below 1024 px, so phones and tablets have no navigation at all
- **noorulislam.ca** has Home, About Us, Programs/Services and Contact Us. It publishes no email, no contact
  form and no donation details.

## Goals

- Every visible control does something sensible on phone, tablet and desktop.
- New pages, each with its own address and the shared header, UPDATE banner and footer: Prayer Timings,
  Ta'leem & Maktab, Our Facility, Announcements, About Us and Contact Us.
- The home page looks exactly as it does now.

## Non-goals

- **Donate:** the button comes off the site, with no donation page. The user said "we don't need donate feature
  right now" on 2026-12-13 and confirmed it on 2026-12-15.
- **Announcements:** the page shows the same fixed May 2026 notice as the home section. The user said "Not now"
  to admin-driven announcements on 2026-12-15.
- No contact form and no backend changes.

## Anti-goals

- Changing the look of the home page or the header. The user rolled back a build that changed them.
- Copying noorulislam.ca's paragraphs word for word. Condense them into our own wording, and keep names, dates
  and facts exact.

## Approaches considered

1. **Separate pages with their own web addresses, using Expo Router. Chosen.**
   - Links can be shared, and the browser's Back button works.
   - It follows AGENTS.md ("Use Expo Router for all navigation").
   - Cost: a one-time router setup, and moving `App.tsx` into routes.
2. **Links that scroll to sections of the one page.** Built in b4f0f55, which was part of the build the user
   rolled back. The user now asks for pages.
3. **Switching "pages" inside `App.tsx` with state, with no addresses.** No shareable links and no Back button,
   and it goes against AGENTS.md.

## Design

### Pages and addresses

| Page | Address |
| --- | --- |
| Home (unchanged) | `/` |
| Prayer Timings | `/prayer-times` |
| Ta'leem & Maktab | `/programs-services` |
| Our Facility | `/facility` |
| Announcements | `/announcements` |
| About Us | `/about-us` |
| Contact Us | `/contact` |

`/programs-services`, `/about-us` and `/contact` reuse noorulislam.ca's paths, so its old links keep working if
this site ever replaces it. That is the builder's call.

### Shared parts

- **Header:**
  - The logo goes to home.
  - On desktop: Home, Prayer Timings, Our Facility, Announcements and Ta'leem & Maktab, with the current page
    marked. Donate is removed.
  - Below 1024 px: the menu icon opens a menu listing every page, About Us and Contact Us included.
- **UPDATE banner:** as now, on every page.
- **Footer:**
  - links to every page, About Us and Contact Us included
  - the phone number is tap-to-call
  - the address opens directions

### Buttons

- **View Prayer Times** goes to `/prayer-times`.
- **Explore Programs** goes to `/programs-services`.
- **Prayer schedule**, on the home page and on `/prayer-times`:
  - Daily shows the Masjidal widget.
  - Monthly shows this month's timetable as a table. The data comes from Masjidal's
    `/timings?start_date=…&end_date=…`, the same account as the widget. noorulislam.ca's monthly calendar is the
    model.
  - If Masjidal can't be reached, Monthly says so and links to noorulislam.ca's monthly calendar. That fallback is
    the builder's call.

### Page content (facts from noorulislam.ca)

- **Prayer Timings:** the schedule, then 5 times daily salah in a large, accessible prayer area with a spacious
  wudu area.
- **Ta'leem & Maktab:**
  - Daily salah.
  - The Maktab: the Quran with tajweed, plus basic Islamic knowledge. Its key features are Quranic education,
    character development and community engagement. Still accepting new students.
  - Ta'leem: reading Ahadeeth, and its benefits.
  - Hifz: coming soon.
- **Our Facility:** the four photos, the prayer hall, the wudu area, and the building's story (an old church at
  659 Lincoln Road, transformed into the masjid).
- **Announcements:** the moon-sighting card and the Hilal Committee link, the same as the home page.
- **About Us:**
  - The mission.
  - The history: founded in Ramadan 1983 in rented space on Wyandotte Street, moved to 747 Lincoln Road as the
    community and the new Maktab grew, then to the old church at 659 Lincoln Road.
- **Contact Us:**
  - The phone number (tap to call).
  - The address, with a map and directions.
  - The feedback note: call with feedback or concerns.

## Left to the builder

- The Expo Router setup for SDK 57 (web output mode and routing on Vercel).
- How the code splits into components, and the page titles.
- Styling the new pages within the existing look.
- Testing the monthly table. Masjidal answers only the live origin, so it is tested with sample data locally and
  checked on the live site after publishing.
