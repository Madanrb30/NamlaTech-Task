# Hotel List System

A Single Page Application (SPA) for managing hotel listings

## Tech Stack

- **Frontend:** ReactJS (Vite), Redux Toolkit + React Redux, React Router, React Helmet (`react-helmet-async`), Leaflet + OpenStreetMap (`react-leaflet`), HTML5 / Custom Responsive CSS
- **Backend:** Node.js, Express, Multer (local image storage), Native SQL (`pg`) without any ORM
- **Database:** PostgreSQL

## Features Implemented

1. **Reusable Add / Edit Hotel Form (`HotelForm`)**
   - Image upload with live preview (and keeps existing image during edits unless replaced)
   - Title, Description, Latitude, Longitude, Price with client- and server-side validation
   - Optional "Use My Current Location" helper via browser Geolocation API
2. **Hotel List Page with Card Layout (`HotelListPage`)**
   - Card-based list layout matching the reference layout (left sidebar price filter, top search bar, horizontal cards, pagination, responsive design)
   - Search by title and filter by price range (`minPrice`, `maxPrice`)
   - Reusable `HotelCard` and `Pagination` components powered by `offset` and `limit`
   - Edit & Delete controls on each card with confirmation and a success popup upon deletion
3. **Hotel Detail Page (`HotelDetailPage`)**
   - Full hotel details, formatted price, coordinates, and accessible image `alt` text
   - Interactive Leaflet / OpenStreetMap view showing the hotel coordinates and browser Geolocation API integration to show the user's current position and distance
4. **SEO & Accessibility**
   - Dynamic `<title>` and `<meta>` tags via React Helmet on all routes
   - Descriptive `alt` attributes on all hotel images
5. **Backend API (`/api/hotels`)**
   - `GET /api/hotels` — Filter by `title`, `minPrice`, `maxPrice`, `sort`, with `limit` & `offset` pagination
   - `GET /api/hotels/:id` — Fetch single hotel details
   - `POST /api/hotels` — Create hotel + store image on Node.js server
   - `PUT /api/hotels/:id` — Update hotel + replace local image if uploaded
   - `DELETE /api/hotels/:id` — Delete hotel + remove associated image file from server

## Setup & Running Locally

### 1. Database Setup (PostgreSQL)

Create a PostgreSQL database (default name: `namlatech_hotels`) and configure `backend/.env` from `backend/.env.example`:

```bash
cd backend
cp .env.example .env
```

Update `PGUSER`, `PGPASSWORD`, and `PGDATABASE` in `backend/.env` if needed, then install dependencies and seed sample hotels:

```bash
npm install
npm run db:seed
npm run dev
```

The backend runs on `http://localhost:5000` and serves uploaded images from `/uploads`.

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies `/api` and `/uploads` requests to `http://localhost:5000`.
