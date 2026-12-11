**AUTOCROSS**

Cars. Spare Parts. One Trusted Marketplace.

**Product Requirements, Screen Structure, Database Schema &
Implementation Plan**

| **Property**      | **Specification**                                                               |
|-------------------|---------------------------------------------------------------------------------|
| Product           | AUTOCROSS                                                                       |
| Market            | Rwanda-first                                                                    |
| Platforms         | Responsive website + Android + iOS                                              |
| Marketplace       | Cars and automotive spare parts                                                 |
| Transaction model | Direct contact with sellers by phone/WhatsApp; no in-app payments in MVP        |
| Languages         | English and Kinyarwanda                                                         |
| Design direction  | Premium: black, white and champagne gold                                        |
| Document status   | Planning blueprint; requirements and API examples are proposed, not implemented |

*Prepared as a development planning document • October 2026*

# 1. Executive summary and product definition

AUTOCROSS is a Rwanda-first automotive marketplace connecting buyers
with car dealers, spare-parts shops, wholesalers and individual owners.
The product contains two specialized catalogues—cars and spare
parts—inside one account system and one seller dashboard.

The website and Android/iOS apps share the same backend, database and
listing records. Buyers browse and contact sellers directly by phone or
WhatsApp. In-app payments and ownership transfers are out of scope for
the first release.

## Product goals

- Make it easy to find the correct car or compatible spare part.

- Make sellers easy to discover and contact.

- Build trust through transparent listing details, seller verification
  and fraud reporting.

- Work well on smartphones and slower internet connections.

- Support English and Kinyarwanda throughout the interface.

- Allow future expansion into payments, delivery, inspections and other
  services without rebuilding the core.

## In scope for the first release

- Shared account system for buyers and sellers.

- Car and spare-part catalogues, search and filters.

- Listing creation, editing, photos and seller dashboards.

- Seller profiles, direct phone/WhatsApp contact and enquiry tracking.

- Favorites, saved searches (MVP or early enhancement), reporting and
  moderation.

- Business verification workflow and English/Kinyarwanda interface.

- Responsive website and Android/iOS applications.

# 2. User roles and permissions

| **Role**                    | **Main permissions**                                                        |
|-----------------------------|-----------------------------------------------------------------------------|
| Visitor                     | Browse, search, filter and view public listings.                            |
| Registered buyer            | Save favorites, manage saved searches, contact sellers and report listings. |
| Individual seller           | Manage own profile and own car/parts listings.                              |
| Dealer                      | Manage dealership profile, vehicles, enquiries and authorized staff.        |
| Parts shop / wholesaler     | Manage shop profile, catalogue, inventory and enquiries.                    |
| Moderator                   | Review reported content and take permitted moderation actions.              |
| Administrator               | Manage accounts, listings, verification, categories, reports and settings.  |
| Owner / super administrator | Manage administrator access and high-risk platform settings.                |

One account can act as both buyer and seller. A dealership may list cars
and spare parts under the same business profile. Users may edit only
their own listings or business records for which they have authorized
membership.

# 3. Application and website structure

Mobile navigation: Home · Cars · Spare Parts · Sell · Account. On
desktop, use a top navigation bar and dedicated seller/admin dashboard
layouts.

- Home: search, featured listings, categories and trust guidance.

- Cars: vehicle results, filters, details, favorites and seller contact.

- Spare Parts: part results, compatibility filters, details, stock and
  seller contact.

- Sell: category-specific listing wizard.

- Account: profile, language, favorites, saved searches, enquiries and
  settings.

- Seller dashboard: listings, inventory, enquiries, business profile and
  performance.

- Admin portal: users, moderation, verification, catalogue, promotions,
  reports and audit logs.

# 4. Screen-by-screen requirements

## 1. Home

| **Component / section** | **Fields / behavior**                                                       |
|-------------------------|-----------------------------------------------------------------------------|
| Header                  | AUTOCROSS logo, language selector, login/account.                           |
| Main search             | Search query and category selector: Cars or Spare Parts.                    |
| Discovery               | Featured cars, popular parts, recently added listings and categories.       |
| Trust and location      | Verified seller indicators, optional district/city filter, safety guidance. |
| Footer                  | About, contact, terms, privacy, help.                                       |

**Requirements:** Browsing should not require registration. Search
should recognize common vehicle names and part numbers. Promoted
listings must be clearly labelled.

## 2. Cars search and results

| **Component / section** | **Fields / behavior**                                       |
|-------------------------|-------------------------------------------------------------|
| Vehicle identity        | Make, model, generation, trim.                              |
| Price                   | Minimum, maximum, currency.                                 |
| Age                     | Year from / year to.                                        |
| Technical               | Fuel, transmission, engine capacity, drive type, body type. |
| Condition and usage     | New/used; mileage minimum and maximum.                      |
| Location and seller     | District/city; dealer, shop or individual; verified status. |
| Sorting                 | Newest, price low-to-high, price high-to-low, mileage.      |

**Requirements:** Each card shows main image, make/model, year, mileage,
price, location, seller and verification status. Actions: details,
favorite, share and report.

## 3. Car details

| **Component / section** | **Fields / behavior**                                                            |
|-------------------------|----------------------------------------------------------------------------------|
| Media                   | Photo gallery and optional video.                                                |
| Summary                 | Title, price, currency, negotiability, make/model/year, mileage and location.    |
| Specifications          | Engine, fuel, transmission, drive type, body, colour and other relevant details. |
| History                 | Seller-provided accident/service history, known defects and inspection details.  |
| Seller                  | Profile, verification scope and public contact channels.                         |
| Actions                 | Call, WhatsApp, favorite, share, report; similar cars.                           |

**Requirements:** Keep price and contact actions prominent. Full VIN and
registration number should be private by default.

## 4. Spare-part search and results

| **Component / section** | **Fields / behavior**                                       |
|-------------------------|-------------------------------------------------------------|
| Product                 | Name, category, brand and part number.                      |
| Compatibility           | Vehicle make, model, year, engine code and variant.         |
| Condition/origin        | New, used, refurbished; OEM or aftermarket.                 |
| Price/availability      | Minimum, maximum, currency, in-stock or available-to-order. |
| Seller/location         | Shop or wholesaler, verification status, district/city.     |
| Sorting                 | Relevance, newest and lowest price.                         |

**Requirements:** Support vehicle-first search. Compatibility must not
be inferred from model name alone; display source/confidence and
seller-provided notes.

## 5. Spare-part details

| **Component / section** | **Fields / behavior**                                                       |
|-------------------------|-----------------------------------------------------------------------------|
| Identification          | Name, brand, OEM number, condition and authenticity status.                 |
| Fitment                 | Compatible vehicles, years, engine codes, notes and limitations.            |
| Commercial              | Price, currency, minimum order, quantity, stock, warranty and return terms. |
| Media and seller        | Images, shop profile, location and verification.                            |
| Actions                 | Call, WhatsApp, favorite, share and report.                                 |

**Requirements:** If stock is not updated reliably, display “Confirm
availability with seller” rather than guaranteeing stock.

## 6. Login and registration

| **Component / section** | **Fields / behavior**                                                          |
|-------------------------|--------------------------------------------------------------------------------|
| Authentication          | Phone with verification code and/or email/password via managed authentication. |
| Account                 | Display name, phone/email and preferred language.                              |
| Recovery                | Password/account recovery and support path.                                    |
| Consent                 | Terms and privacy notice.                                                      |

**Requirements:** Browsing should remain open to visitors. Require
registration only for features needing a persistent identity.

## 7. Create a listing

| **Component / section** | **Fields / behavior**                                                                                                                               |
|-------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------|
| Car flow                | Make/model/year/trim; engine/fuel/transmission/mileage/condition; price; description/history; photos/video; location/contact; preview and submit.   |
| Parts flow              | Category/name/brand/OEM number; fitment; condition/authenticity; price/quantity/SKU; photos; warranty/returns; pickup/delivery; preview and submit. |
| Wizard features         | Drafts, save progress, photo reordering, validation, error recovery and editing.                                                                    |

**Requirements:** Submitted listings enter review when moderation is
enabled. Sellers cannot approve their own listing.

## 8. Seller dashboard

| **Component / section** | **Fields / behavior**                                                                     |
|-------------------------|-------------------------------------------------------------------------------------------|
| Overview                | Active listings, pending review, views and enquiries.                                     |
| Inventory               | Create, edit, pause, mark sold, renew and archive cars; update part quantities and stock. |
| Enquiries               | Contact intent/history and status, where recorded.                                        |
| Business                | Profile, logo, address, public contacts and verification status.                          |
| Performance             | Views, contact-button taps, listing status and optional promotion tools.                  |

**Requirements:** A WhatsApp click indicates contact intent, not a
completed sale.

## 9. Seller/dealership profile

| **Component / section** | **Fields / behavior**                                                   |
|-------------------------|-------------------------------------------------------------------------|
| Identity                | Display name, account type, logo/profile photo and description.         |
| Contact/location        | Public phone/WhatsApp, location and optional operating hours.           |
| Trust                   | Verification badge with precise scope; active listings and joined date. |
| Optional                | Reviews and ratings with moderation safeguards.                         |

**Requirements:** Verification must not imply that every vehicle or part
has been inspected.

## 10. Buyer account

| **Component / section** | **Fields / behavior**                                                                 |
|-------------------------|---------------------------------------------------------------------------------------|
| Profile                 | Name, contact details, preferred language and account security.                       |
| Discovery               | Favorites, saved searches, alerts and recently viewed listings.                       |
| Communication           | Recorded enquiry history where available.                                             |
| Privacy                 | Notification preferences, blocked sellers if supported, account deletion and support. |

**Requirements:** Provide clear privacy controls and a way to request
account deletion.

## 11. Administration portal

| **Component / section** | **Fields / behavior**                                                         |
|-------------------------|-------------------------------------------------------------------------------|
| Operations              | Dashboard, users, businesses and listing review queue.                        |
| Catalogue               | Manage vehicle makes/models/variants and parts categories/fitment references. |
| Trust                   | Reports, verification documents, moderation decisions and audit logs.         |
| Commercial              | Featured listings, ads, subscriptions and platform settings.                  |
| Localization            | Manage translated interface content.                                          |

**Requirements:** All admin actions must be permission-controlled and
sensitive actions audited.

# 5. Detailed listing fields

## 5.1 Car listing fields

### Basic information

- Listing ID

- Listing title

- Make / brand

- Model

- Year of manufacture

- Trim / version

- Vehicle type

- Condition

- Availability status

### Technical specifications

- Engine size (cc)

- Fuel type

- Transmission

- Drive type (4×2, 4×4, AWD)

- Mileage (km)

- Engine code

- Number of cylinders

- Horsepower (optional)

- Body type

- Number of doors

- Number of seats

- Exterior colour

- Interior colour

- Steering position

### Price and purchase

- Selling price

- Currency (RWF, USD, etc.)

- Negotiable

- Finance available

- Trade-in accepted

- VAT/tax information, if applicable

### History and condition

- Chassis / VIN (restricted access)

- Registration number (restricted access)

- Country of origin

- Import status

- Customs clearance status

- Accident history

- Service history

- Previous owners

- Inspection report

- Known mechanical problems

### Photos and location

- Main photo

- Additional photos

- Interior photos

- Engine photos

- Dashboard/odometer photo

- Video URL (optional)

- Country

- District/city

- Preferred viewing location

### Seller and management

- Seller ID

- Private owner or dealer

- Phone number

- WhatsApp number

- Verification status

- Date posted

- Last updated

- Featured status

- Listing expiration date

## 5.2 Spare-part listing fields

### Product identification

- Part listing ID

- Part name

- Category

- Subcategory

- Manufacturer / brand

- OEM part number

- Alternative part number

- Barcode (optional)

- Product description

### Vehicle compatibility

- Compatible make

- Compatible model

- Start year

- End year

- Engine code

- Engine capacity

- Fuel type

- Transmission compatibility where relevant

- Chassis/generation code

- Fitment notes

- Universal fit

### Condition and authenticity

- New, used, refurbished or reconditioned

- OEM or aftermarket

- Genuine/authenticity status

- Country of manufacture

- Warranty period

- Return policy

- Damage/wear description

### Price and inventory

- Unit price

- Currency

- Wholesale price (optional)

- Minimum order quantity

- Available quantity

- SKU

- In stock/out of stock

- Discount

- Bulk purchase availability

### Images and delivery

- Main image

- Additional images

- Part-number photo

- Packaging photo

- Pickup location

- Delivery available

- Delivery fee

- Estimated delivery time

### Seller information

- Seller ID

- Shop name

- Shop location

- Contact number

- WhatsApp number

- Verification status

- Date listed

- Listing status

## 5.3 Shared buyer and seller fields

| **Section**      | **Fields / features**                                          |
|------------------|----------------------------------------------------------------|
| Account          | User ID, full name, email, phone                               |
| Security         | Authentication provider, account status, recovery method       |
| Business profile | Business name, TIN if applicable, business type                |
| Verification     | Identity/business document status; private document references |
| Location         | Country, province, district, sector                            |
| Communication    | Contact channels, enquiry records                              |
| Buyer tools      | Favorites, saved searches, notifications                       |
| Seller tools     | Listings, inventory, lead metrics                              |
| Trust            | Reviews, ratings, reports, moderation status                   |

# 6. Database schema and relationships

Use PostgreSQL or an equivalent relational database. Keep vehicle
variants, parts catalogue records, listings and fitment records
normalized so the marketplace can filter accurately and enforce
permissions.

| **Table**           | **Important fields**                                                                                                   |
|---------------------|------------------------------------------------------------------------------------------------------------------------|
| users               | id, auth_provider_id, email, phone, status, created_at                                                                 |
| user_profiles       | user_id, display_name, avatar_url, preferred_language, district_id                                                     |
| businesses          | id, owner_user_id, business_name, business_type, description, phone, whatsapp, address, verification_status            |
| business_members    | business_id, user_id, business_role, status                                                                            |
| roles / permissions | role_id, permission_key, scope                                                                                         |
| locations           | id, country_code, province, district, sector, display_name                                                             |
| vehicle_makes       | id, name, slug                                                                                                         |
| vehicle_models      | id, make_id, name, generation, start_year, end_year                                                                    |
| vehicle_variants    | id, model_id, trim, engine_code, fuel_type, transmission, drive_type                                                   |
| car_listings        | id, seller_user_id, business_id, variant_id, year, mileage_km, price_amount, currency, condition, status, published_at |
| car_details         | listing_id, vin_private, registration_private, colour, body_type, accident_history, service_history, known_issues      |
| part_categories     | id, parent_id, name_en, name_rw, slug                                                                                  |
| parts_catalog       | id, name_en, name_rw, brand, oem_number, description                                                                   |
| part_listings       | id, seller_user_id, business_id, catalog_part_id, condition, price_amount, currency, quantity, sku, status             |
| part_fitments       | part_listing_id, vehicle_variant_id, year_from, year_to, fitment_notes, source_type                                    |
| listing_media       | id, listing_type, listing_id, storage_key, media_type, sort_order, alt_text                                            |
| favorites           | user_id, listing_type, listing_id, created_at                                                                          |
| saved_searches      | id, user_id, category, filters, alert_enabled                                                                          |
| enquiries           | id, buyer_user_id nullable, listing_type, listing_id, seller_user_id, business_id, channel, status, created_at         |
| listing_reports     | id, reporter_user_id, listing_type, listing_id, reason, status                                                         |
| verification_cases  | id, subject_type, subject_id, document_keys, review_status, reviewer_id                                                |
| reviews             | id, reviewer_user_id, business_id, rating, comment, status                                                             |
| promotions          | id, listing_type, listing_id, starts_at, ends_at, status                                                               |
| notifications       | id, user_id, type, payload, read_at, created_at                                                                        |
| audit_logs          | id, actor_user_id, action, target_type, target_id, created_at                                                          |

## Key relationships

- One user can have one profile and may own or join one or more
  businesses.

- One business can have multiple authorized members and multiple
  car/part listings.

- One vehicle make has many models; one model has many variants.

- Each car listing references a vehicle variant and an individual seller
  or business.

- Each part listing references a catalogue part and can have many
  fitment records.

- Fitment records link part listings to vehicle variants, creating a
  many-to-many compatibility relationship.

- Each listing can have multiple ordered media records.

- Users can save listings as favorites and create saved searches.

- Enquiries and reports refer to a listing, seller and/or business and
  must preserve a valid target.

- Verification cases and audit logs record decisions and sensitive
  actions.

## Schema rules and implementation notes

- Prices should use integer minor units or fixed-precision decimals,
  never floating point, and every listing should store a currency.

- Use stable database IDs for relationships and readable slugs only for
  URLs.

- Index listing status, publication date, price, make/model, part
  number, district and seller ID.

- Use soft deletion or archival where audit history or dispute
  resolution requires it.

- Store dates consistently and display them in Rwanda local time.

## Part compatibility data

- One part listing can have multiple fitment records; one vehicle
  variant can be compatible with many parts.

- Record fitment source: manufacturer/authorized catalogue, verified
  supplier, seller-provided or unverified imported data.

- Show source/confidence labels and do not imply manufacturer
  certification for seller-provided fitment.

# 7. Core API design

Use a versioned API shared by mobile and web. The following endpoints
are proposed contracts and must be implemented with validation,
pagination, structured errors and authorization.

| **Endpoint**                   | **Purpose**                             |
|--------------------------------|-----------------------------------------|
| GET /api/v1/cars               | Search and filter vehicles.             |
| GET /api/v1/cars/:id           | Retrieve a published car listing.       |
| POST /api/v1/cars              | Create a draft car listing.             |
| PATCH /api/v1/cars/:id         | Update an authorized car listing.       |
| POST /api/v1/cars/:id/submit   | Submit a car for review.                |
| GET /api/v1/parts              | Search spare parts.                     |
| GET /api/v1/parts/:id          | Retrieve a published part listing.      |
| POST /api/v1/parts             | Create a part listing.                  |
| PATCH /api/v1/parts/:id        | Update an authorized part listing.      |
| GET /api/v1/vehicles/makes     | Retrieve vehicle makes.                 |
| GET /api/v1/vehicles/models    | Retrieve models for a make.             |
| GET /api/v1/vehicles/variants  | Retrieve model variants.                |
| GET /api/v1/parts/:id/fitments | Retrieve declared compatibility.        |
| GET /api/v1/sellers/:id        | Retrieve public seller information.     |
| POST /api/v1/favorites         | Save a favorite.                        |
| DELETE /api/v1/favorites/:id   | Remove a favorite.                      |
| POST /api/v1/enquiries         | Record enquiry/contact intent.          |
| POST /api/v1/reports           | Report a listing.                       |
| GET /api/v1/me/listings        | Retrieve the current seller’s listings. |
| GET /api/v1/admin/review-queue | Retrieve authorized moderation queue.   |

Direct-contact behavior: phone and WhatsApp buttons use approved public
seller contact details. YuRwa may record contact-button taps subject to
the privacy notice, but a tap is not proof of a completed sale.

# 8. Security, privacy and moderation

| **Area**         | **Required control**                                                    |
|------------------|-------------------------------------------------------------------------|
| Authentication   | Use managed authentication; do not build password storage from scratch. |
| Authorization    | Enforce server-side role checks for every protected operation.          |
| Database         | Use row-level security where supported; deny access by default.         |
| Ownership        | Check listing ownership or business membership before edits.            |
| Admin            | Use least privilege, stronger authentication and audit logs.            |
| Documents        | Private storage with restricted access and short-lived signed links.    |
| Privacy          | Collect only necessary data; define retention and deletion rules.       |
| Contact          | Let sellers choose which contact channels are public.                   |
| Abuse prevention | Rate limits, spam controls and suspicious listing detection.            |
| Uploads          | Validate file type, size and content; block executable files.           |
| Backups          | Scheduled backups and tested restoration.                               |
| Monitoring       | Error monitoring, security alerts and uptime monitoring.                |

## Listing status workflow

1.  Draft

2.  Submitted for review

3.  Approved and published OR returned for changes (basing on plate
    number field)

4.  Later states may include paused, sold, out of stock, expired,
    rejected or archived

Record who changed status, when and why. Sellers must not approve their
own listings or alter their verification status. Keep sensitive admin
actions in an audit log.

# 9. English and Kinyarwanda localization

Use translation files for interface labels. Keep listing content
separate from translated interface text. Sellers may provide
descriptions in either or both languages. Preserve brand names, OEM
numbers, VINs and model codes exactly. Use locale-aware date and number
formatting.

| **English**     | **Kinyarwanda**       |
|-----------------|-----------------------|
| Cars for sale   | Imodoka zigurishwa    |
| Spare parts     | Ibikoresho by'imodoka |
| Contact seller  | Vugana n'ugurisha     |
| Price           | Igiciro               |
| Used            | Yakoreshejwe          |
| In stock        | Birahari              |
| Verified seller | Ugurisha wemejwe      |

Have a fluent Kinyarwanda speaker review the final translations before
launch. The architecture should allow French or Swahili to be added
later.

# 10. Recommended technology stack

| **Layer**           | **Recommendation**                                                                                                           |
|---------------------|------------------------------------------------------------------------------------------------------------------------------|
| Mobile              | Flutter — shared Android and iOS codebase.                                                                                   |
| Website             | Next.js — responsive pages and search-engine-friendly public listings.                                                       |
| Database            | PostgreSQL — structured vehicle data, fitment, pricing and permissions.                                                      |
| Backend services    | Supabase or equivalent — managed authentication, database, storage and access controls.                                      |
| Supporting services | Object storage/image resizing, verification messaging, monitoring, backups, optional search indexing and push notifications. |

Keep the data model portable and avoid unnecessary vendor lock-in. Never
place privileged API keys or database credentials in the mobile app or
browser.

# 11. Phased implementation plan

## Phase 1 — Product definition and UI/UX

**Indicative duration:** 2–3 weeks

- Confirm brand identity and visual system.

- Create mobile and desktop wireframes.

- Design home, search, detail, listing and dashboard screens.

- Test car and spare-part search journeys.

- Review English and Kinyarwanda layouts.

**Deliverable:** Approved clickable prototype and design specifications.

## Phase 2 — Backend and database

**Indicative duration:** 2–4 weeks

- Authentication and user profiles.

- Seller/business accounts and permissions.

- Vehicle makes, models and variants.

- Parts categories, catalogue and compatibility.

- Image storage, listing status and search API.

**Deliverable:** Tested backend and database with sample listings.

## Phase 3 — Minimum viable marketplace

**Indicative duration:** 4–7 weeks

- Home, car search and car details.

- Parts search and parts details.

- Create and manage listings.

- Seller profiles and phone/WhatsApp contact.

- Favorites, reports and basic moderation.

**Deliverable:** First usable website and mobile builds.

## Phase 4 — Trust and localization

**Indicative duration:** 2–4 weeks

- Dealer and business verification workflow.

- English/Kinyarwanda interface.

- Listing approval and fraud reporting.

- Seller dashboards and enquiries.

- Privacy controls and audit logs.

**Deliverable:** Release candidate for controlled pilot.

## Phase 5 — Testing and Rwanda pilot

**Indicative duration:** 2–3 weeks

- Recruit initial dealers and parts shops.

- Seed catalogue data.

- Test real devices and slower networks.

- Fix search, listing, security and language issues.

- Publish website and deploy mobile apps.

**Deliverable:** Operational first release with support and monitoring.

## Phase 6 — Growth

**Indicative duration:** After launch

- Paid featured listings.

- Dealer and shop subscriptions.

- Saved-search notifications.

- Expanded compatibility catalogue.

- Analytics and seller lead reports.

- Optional payment, delivery or inspection partnerships.

**Deliverable:** Scalable commercial platform based on real user demand.

Planning estimate: about 12–20 weeks for an initial release, depending
on team size, catalogue complexity, revisions, testing and app-store
approval. This is not a guaranteed schedule.

# 12. Launch acceptance criteria

## Marketplace

- Visitors can browse without signing in (but by opening the app and
  read the terms and condition of the app  
  he/she must receive the OTP code to confirm the awareness of the
  terms).

- Search, filters, sorting and pagination return correct results.

- Published listings have valid seller, price, status and category.

- Listing details and contact actions work on web and mobile.

## Seller experience

- Authorized sellers can create, edit, pause and archive own listings.

- Car and parts forms validate required fields.

- Part quantities and out-of-stock status update correctly.

- Photos upload, display and reorder reliably.

## Trust and security

- Unauthorized users cannot edit other sellers’ listings.

- Private documents and restricted vehicle identifiers are not public.

- Reported listings reach moderation queue.

- Sensitive admin actions are logged.

## Localization and performance

- Core navigation and forms work in English and Kinyarwanda.

- Layouts work on small screens and desktop.

- Images are optimized for mobile data.

- Backups, monitoring and recovery are tested.

# 13. Commercial model

| **Revenue stream**               | **How it works**                          | **Priority** |
|----------------------------------|-------------------------------------------|--------------|
| Featured car listings            | Pay for greater visibility                | High         |
| Featured spare parts             | Shops promote selected products           | High         |
| Dealer subscriptions             | Monthly fee for tools or listing capacity | High         |
| Shop subscriptions               | Bulk inventory and catalogue tools        | High         |
| Advertising                      | Clearly labelled relevant advertisements  | Later        |
| Lead services                    | Optional analytics and enquiry insights   | Later        |
| Inspection/delivery partnerships | Referral or service fees where permitted  | Later        |

Start with direct contact and paid visibility/subscriptions only when
the marketplace has enough active sellers and buyer traffic. Clearly
disclose promotion duration, subscription renewal and refund terms.

# 14. Launch checklist and decisions

## First release priorities

5.  Shared account system and role permissions.

6.  Complete car and spare-part listing forms.

7.  Search, filters, details, photos, prices, location and seller
    profiles.

8.  Vehicle compatibility records for supported parts.

9.  Phone/WhatsApp contact, favorites and reporting.

10. Seller listing management and admin moderation.

11. Business verification, English/Kinyarwanda and responsive website.

12. Android/iOS builds, monitoring, backups and support process.

## Items to decide before development

- Final legal entity, ownership, domain name and brand clearance for
  “YuRwa”.

- Whether sellers are reviewed before every listing or only for selected
  categories/risks.

- Initial districts and the first group of dealers/parts shops.

- Source and licensing terms for vehicle/parts catalogue and fitment
  data.

- Exact public/private rules for contact details, VINs and registration
  numbers.

- Whether saved-search alerts and reviews are included in the first MVP
  or shortly after launch.

- Hosting location, privacy compliance, document retention and customer
  support ownership.

# Final recommendation

Approve the user journeys and data model first, create a clickable
prototype second, and implement the marketplace third. This reduces
redesign risk and gives developers a testable specification rather than
a collection of visual ideas.
