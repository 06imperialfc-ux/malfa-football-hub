# MALFA Competition Platform

A responsive multi-competition website for the Mamelodi Local Football Association.

## Review build improvements

- Search fixtures and results by team, ground or competition; search clubs by name or location.
- Show match times explicitly in South African time and leave unpublished scores blank.
- Give visitors a retry button when current competition data cannot load.
- Show the number of published divisions and keep expired fixtures off the homepage feature.
- Provide an accessible mobile menu with an Escape key close action and visible keyboard focus.
- Put the secretariat contact details and direct email, telephone and Facebook links on the contact page. These were copied from the reference MALFA site and should be confirmed by the association before publication.
- Trim public API responses to fields shown on each page. The homepage requests only the next 30 scheduled fixtures, three news items and four partners; the full story body loads on article pages only.
- Remove the external font import and refine the visual system with restrained red accents, warm white surfaces, a charcoal hero panel and tighter type and spacing.

The privacy notice still needs the association to confirm its official Information Officer email. Live tables, results, clubs and articles require approved records in Supabase; this project does not invent match data.

## Divisions

- U11
- U13
- U15
- U17
- U19
- Men's Promotional League (MPL)
- Super League
- Women's Promotional League (WPL)

## Public website

- `index.html` — homepage
- `matches.html` — verified results
- `fixtures.html` — upcoming fixtures
- `standings.html` — responsive league tables
- `clubs.html` and `club.html` — club directory and profiles
- `news.html` and `article.html` — association news
- `competitions.html` — division overview
- `tournaments.html` — hidden or public cup competitions
- `partners.html` — sponsors and partners
- `about.html` and `contact.html` — association information

## Administration

Open `https://malfa-football-hub.vercel.app/malfa-control/` after completing `CMS-SETUP.md`. The route is unlisted and still requires an authorised Supabase administrator account.

Authorised administrators can manage:

- divisions
- hidden and public tournaments
- clubs, division assignments and crest changes
- fixtures, live status and verified results
- league tables
- football news
- sponsors and partners

## Live data

The public website reads published records from Supabase. It does not substitute demo competition data when the CMS is unavailable.

The public Vercel deployment blocks `/admin` and `/admin.html` and exposes no administrator links. The authenticated dashboard is available through the unlisted `/malfa-control/` route until a separate admin domain is deployed.

## Launch order

1. Create and secure Supabase.
2. Run `supabase-schema.sql` and create and allow-list the first superadmin.
3. Run `malfa-security-hardening.sql`, `malfa-role-scope-migration.sql`, then `malfa-access-boundaries.sql` in that order.
4. Disable public Supabase sign-ups and connect `js/cms-config.js`.
5. Test locally and deploy the repository with Vercel using `vercel.json`.
6. Confirm admin sign-in at `/malfa-control/` and add official clubs, fixtures and news.
