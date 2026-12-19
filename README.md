<div align="center">
  <img src="https://raw.githubusercontent.com/hamzasherif565-rgb/ANA_REFI_FRONTEND/main/public/favicon.png" alt="ANA REFI logo" width="112" />
  <h1>ANA REFI</h1>
  <p><strong>From Village to the World</strong></p>
  <br />
  <img src="docs/screenshots/ana-refi-homepage.png" alt="ANA REFI website homepage screenshot" width="100%" />
  <p>A bilingual rural tourism marketplace connecting travelers, hosts, local businesses, and communities across Egypt.</p>
  <p>
    <img src="https://img.shields.io/badge/Frontend-React%20%7C%20TypeScript-087ea4?style=for-the-badge" alt="Frontend: React and TypeScript" />
    <img src="https://img.shields.io/badge/Backend-Laravel%2012-ff2d20?style=for-the-badge" alt="Backend: Laravel 12" />
    <img src="https://img.shields.io/badge/Languages-Arabic%20%7C%20English-138808?style=for-the-badge" alt="Arabic and English" />
  </p>
</div>

---

## Frontend Features

The responsive website is built with React, TypeScript, TanStack Start, and connected to the Laravel API.

### Explore ANA REFI

- Arabic and English interface with right-to-left and left-to-right layouts.
- Responsive navigation with a mobile drawer and bottom navigation.
- Light and dark themes, search entry, account links, favorites, and notifications.
- Home page with a hero section, category shortcuts, featured products, contact form, and footer.
- Browse stays, experiences, and products with search, category filters, price sorting, discounts, pagination, and favorites.
- Competitions directory with search, status and category filters, event details, entry fee, prize, capacity, and join actions.
- Listing details with photo gallery, location map, description, pricing, discounts, reviews, favorites, and sharing.

### Traveler features

- Traveler registration, sign in, Google sign in, and first-time role selection.
- Book stays and experiences, choose product quantities, or enter competitions.
- Booking payment page with booking summary, payment form, processing, and success states.
- Traveler dashboard with bookings, favorites, notifications, and account statistics.
- Community feed with post creation and deletion permissions.
- Floating bilingual AI assistant available across pages.

### Host features

- Host registration with national ID details and front/back identity document uploads.
- Host dashboard to create, edit, delete, and publish stays, experiences, products, and competitions.
- Multiple listing image uploads.
- Booking management and host booking and financial statistics.
- Host verification and host upgrade entry points.
- Paid product featuring request flow.

### Admin features

- Admin dashboard with controls for featured products (up to three).
- User moderation, including blocking and unblocking accounts.
- Volunteer application management and available host/listing moderation interfaces.

### Interface details

- Form validation and loading, empty, and error states.
- Route specific search and social sharing metadata.
- Cached API data with refresh after changes.

---

## Backend Features

The backend is a Laravel 12 REST API under `/api/v1`, with Sanctum bearer token authentication and role based access control.

- **Authentication:** traveler and host registration, login/logout, Google OAuth, current user endpoint, and blocked account handling.
- **Profiles and roles:** public and private profile operations, contact details, role selection, host onboarding, and host verification.
- **Catalog:** public listings, featured listings, listing details, host listings, competitions, public profiles, and platform statistics.
- **Listing management:** host authorized listing and competition creation, updates, deletion, image uploads, and identity document uploads.
- **AI stay verification:** secure callback handling, request ID validation, review reports, and draft/publication safeguards.
- **Bookings:** booking lifecycle, ownership and capacity checks, competition participation, host booking lists, and host statistics.
- **Payments:** Paymob checkout intents, payment status endpoints, signed webhook validation, duplicate callback handling, and feature request payments.
- **Engagement:** favorites, listing reviews, notifications, community posts, and contact messages.
- **Volunteers:** public volunteer directory, applications, service requests, and authorized status updates.
- **Feature requests:** host requests to feature eligible products, payment status, and admin review.
- **Administration:** manage users and roles, block accounts, moderate listings and competitions, verify hosts, select featured products, and manage volunteer and feature requests.
- **Security:** role middleware, resource ownership checks, request validation, and rate limiting on selected sensitive endpoints.

---

## Project Documentation

| Resource | Description |
| --- | --- |
| [Frontend feature inventory](https://github.com/hamzasherif565-rgb/ANA_REFI_FRONTEND/blob/main/FEATURES.md) | Detailed frontend capabilities |
| [Backend API documentation](API_DOCUMENTATION.md) | Endpoints, fields, authentication, and response behavior |
| [API requirements](API_REQUIREMENTS.md) | Broader integration requirements |
| [AI property verification setup](PROPERTY_AI_SETUP.md) | AI verification integration configuration |

### Project locations

- **Frontend:** `D:\Laravel Projects\ANA_REFI_FRONTEND`
- **Backend:** `D:\Laravel Projects\ANA_REFI_BACKEND`

> This README summarizes the capabilities represented in the frontend source and backend routes/services. The API documentation is the reference for implemented backend behavior, which may differ from some frontend flows.

