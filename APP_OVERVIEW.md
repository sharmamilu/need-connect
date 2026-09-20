# Need Connect — App Overview & Context Document

## 📱 App Identity & Summary
- **App Name:** Need Connect (NeedConnect)
- **Tagline / Mission:** Connecting needs, people, local marketplace commerce, and skilled professionals.
- **Platform:** Cross-platform Mobile App (iOS & Android) with Web support, built with React Native and Expo.

---

## 🎯 What is Need Connect?
**Need Connect** is an all-in-one community networking and local marketplace platform. It brings together four critical pillars under one unified mobile experience:
1. **Community Social Feed:** Users can publish posts, share community updates, ask questions, exchange insights, and interact through comments and likes.
2. **Local Marketplace & Classifieds:** Buy, sell, donate, or give away items and services locally with category filtering, location awareness, and direct communication channels.
3. **Professional Network & Portfolios:** Skilled professionals, freelancers, and service providers can showcase their portfolios, list rates/skills, display verified reviews, and get hired.
4. **On-the-go Business Utilities:** Built-in business document generation tools allowing service providers and users to generate, preview, print, and share professional invoices, quotations, receipts, and agreements.

---

## 👥 Who is it For? (Target Audience & Personas)

### 1. **Everyday Individuals & Community Members**
- **Needs:** Looking for local goods, free/donation items, recommendations, or trustworthy service providers nearby.
- **Key Actions:** Browse local listings, post queries in the community feed, discover deals, save favorite posts/profiles, and leave reviews.

### 2. **Skilled Professionals & Freelancers**
- **Needs:** Building an online portfolio, establishing credibility, acquiring local clients, and issuing professional documents without third-party accounting software.
- **Key Actions:** Create a rich portfolio (skills, experience, hourly rates, media gallery), showcase customer ratings, and quickly generate PDF quotes and invoices for clients.

### 3. **Local Sellers & Donors**
- **Needs:** Fast, hassle-free classified listings for items they want to sell, donate, or give away for free.
- **Key Actions:** Upload photos, set price/free/donation labels, specify contact preferences (call/email), and pinpoint locations.

### 4. **Platform Administrators & Moderators**
- **Needs:** Ensuring high content quality, safety, and authenticity across listings, posts, and user reviews.
- **Key Actions:** Review and moderate pending posts, approve or reject listings, verify users, and manage platform safety via the dedicated Admin dashboard.

---

## 🌟 Key Feature Pillars

| Pillar | Features & Capabilities |
| :--- | :--- |
| **🔐 Authentication & Profiles** | User registration with OTP verification, password recovery, customized user profiles with avatar, contact info, role tags, and saved items. |
| **📰 Community Feed** | Rich media posts (multi-image), tags, likes, nested multi-level comment threads, pinned announcements, and content status tracking. |
| **🛍️ Marketplace Listings** | Categorized listings (Sell, Donate, Free), location tagging, direct seller contact options (phone / email), and status approval flow. |
| **💼 Professional Portfolios** | Skill tags, hourly rates, completed jobs, availability status, work gallery, verified customer ratings & reviews. |
| **📄 Quick Business Utilities** | Template-driven PDF generator for Invoices, Quotations, Receipts, and Service Agreements with direct print/share capabilities. |
| **🛡️ Admin Moderation** | Administrative dashboard for reviewing posts, moderating marketplace listings, and maintaining platform health. |

---

## ⚙️ Technical Architecture Overview
- **Frontend / Client:** React Native 0.86, Expo SDK 57, React 19, TypeScript
- **Navigation:** Expo Router (file-based routing with tab and nested stack groups)
- **State Management & Local Cache:** React Context (`AuthContext`), Async Storage, Secure Store
- **Networking & API:** Axios client interfacing with a centralized REST backend (`/api`)
- **Native Device Integrations:** Location services, Camera & Image Picker, Native Share sheet, PDF Print & FileSystem handlers
