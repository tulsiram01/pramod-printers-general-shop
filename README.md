# Pramod Printers & General Shop

A responsive website for **Pramod Printers & General Shop** that brings printing services, digital assistance, invitation-card designs, and customer enquiries together in one place. The project also includes an admin dashboard for managing the invitation/design gallery.

> **Project type:** Static HTML/CSS/JavaScript website with Supabase Auth and Supabase Database integration.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Supabase Configuration](#supabase-configuration)
- [Database Setup](#database-setup)
- [Admin Dashboard](#admin-dashboard)
- [Adding Design Images](#adding-design-images)
- [Deployment](#deployment)
- [Security Notes](#security-notes)
- [Customization](#customization)
- [Troubleshooting](#troubleshooting)
- [License](#license)

## Overview

The website is designed to present the shop's services and make it easy for visitors to browse invitation designs or contact the business. The public site is served from `index.html`; the separate `admin.html` page provides an authenticated dashboard to create, edit, publish, hide, and delete gallery designs.

The site uses Supabase for admin authentication and for storing design metadata. Design image files are currently supplied as image URLs (for example, shareable Google Drive links); the repository does not contain a dedicated image-upload backend.

## Features

### Public website

- Responsive layout for desktop, tablet, and mobile screens.
- Hindi-first business presentation with service information.
- Hero section with promotional slider.
- Printing and digital-service information, including invitation-card services.
- Invitation/design gallery with category filters such as:
  - शादी कार्ड
  - भागवत
  - जन्मदिन
  - गृह प्रवेश
  - अन्य
- WhatsApp enquiry links and customer contact options.
- Privacy Policy and Terms & Conditions pages.
- LocalBusiness structured data and basic page metadata for search engines.
## Tech Stack

| Area | Technology |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| UI | Responsive custom CSS |
| Icons | Font Awesome |
| Fonts | Google Fonts |
| Admin authentication | Supabase Auth |
| Design metadata | Supabase PostgreSQL |
| Database security | PostgreSQL Row Level Security (RLS) |
| Image source | External image URLs (e.g. Google Drive) |


### Prerequisites

- A modern web browser.
- A local static web server (recommended; do not rely on opening files directly with `file://`).
- A Supabase project for admin authentication and the designs database.
- 
## Customization

- **Business content and public sections:** `index.html`
- **Public website styles:** styles inside `index.html`
- **Admin layout:** `admin.html`
- **Admin styles:** `admin.css`
- **Admin and gallery behaviour:** `admin.js`
- **Supabase connection:** `supabase-config.js`
- **Database schema and policies:** `database.sql`
- **Brand images:** `assets/`
- **Legal pages:** `privacy.html` and `terms.html`

Update business contact details, location, working hours, and social links to match the shop's current official information.

## Troubleshooting

## License

No license file was present in the repository when this README was prepared. Unless a license is added, reuse and redistribution are not automatically granted. Add a `LICENSE` file if you intend to publish the project under an open-source license.

---

**Repository:** https://github.com/tulsiram01/pramod-printers-general-shop
