# Camper's World

A full-stack campground discovery and sharing platform built with Next.js 16, MongoDB, and Tailwind CSS. Users can browse campgrounds on an interactive map, create and manage listings with image uploads, and leave reviews.

This is a migration from an older Express/EJS application to a modern React-based stack, keeping the same database and core business logic while completely overhauling the UI and architecture.

## Features

- User authentication (register, login, logout) with JWT sessions
- Full CRUD for campgrounds with multi-image upload via Cloudinary
- Interactive cluster map powered by Mapbox GL that syncs with the listing grid -- zoom into an area and the cards filter automatically
- Star ratings and review system
- Search, sort, and filter campgrounds by name, location, or description
- Geocoding -- campground locations are converted to coordinates on the map
- Responsive design that works on desktop and mobile
- Server-side validation and HTML sanitization

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Database | MongoDB with Mongoose |
| Auth | NextAuth.js v4 (Credentials provider, JWT strategy) |
| Image Storage | Cloudinary |
| Maps | Mapbox GL JS |
| Geocoding | Mapbox Geocoding API |
| Validation | Joi with custom HTML sanitization (sanitize-html) |

## Project Structure

```
src/
  app/
    api/
      auth/
        [...nextauth]/route.ts   -- NextAuth config and handler
        register/route.ts        -- User registration endpoint
      campgrounds/
        route.ts                 -- GET all, POST new campground
        [id]/
          route.ts               -- GET one, PUT update, DELETE campground
          reviews/
            route.ts             -- POST new review
            [reviewId]/route.ts  -- DELETE review
    campgrounds/
      page.tsx                   -- Listing page with search, map, grid
      [id]/page.tsx              -- Campground detail page
      [id]/edit/page.tsx         -- Edit campground form
      new/page.tsx               -- New campground form
    login/page.tsx
    register/page.tsx
    page.tsx                     -- Home/landing page
    layout.tsx                   -- Root layout with nav and footer
  components/
    Navbar.tsx                   -- Top nav with search bar
    Footer.tsx                   -- Site footer
    ClusterMap.tsx               -- Map with clustering and viewport sync
    ShowMap.tsx                  -- Single-campground map
    CampgroundCard.tsx           -- Reusable card component
    StarRating.tsx               -- Interactive and display star components
    Flash.tsx                    -- Toast notification
    HomeClient.tsx               -- Client wrapper for featured campgrounds
    Providers.tsx                -- NextAuth SessionProvider
  models/
    Campground.ts                -- Mongoose schema with virtuals
    Review.ts
    User.ts                      -- Auth with bcrypt and pbkdf2 support
  lib/
    db.ts                        -- MongoDB connection with caching
    cloudinary.ts                -- Cloudinary config
    validate.ts                  -- Joi schemas with escapeHTML extension
  types/
    mapbox.d.ts                  -- Type declarations for Mapbox SDK
```

## Getting Started

### Prerequisites

- Node.js 18+
- A MongoDB database (local or Atlas)
- A Cloudinary account
- A Mapbox account

### Setup

1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd campers-world-next
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env.local` file in the project root:
   ```
   db_URL=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/yelp-camp?retryWrites=true&w=majority
   MAPBOX_TOKEN=pk.your_mapbox_token_here
   NEXT_PUBLIC_MAPBOX_TOKEN=pk.your_mapbox_token_here
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_KEY=your_api_key
   CLOUDINARY_SECRET=your_api_secret
   NEXTAUTH_SECRET=some-random-secret-string
   NEXTAUTH_URL=http://localhost:3000
   ```

   Notes:
   - `MAPBOX_TOKEN` is used server-side for geocoding. `NEXT_PUBLIC_MAPBOX_TOKEN` is the same token exposed to the browser for map rendering.
   - You can generate `NEXTAUTH_SECRET` with `openssl rand -base64 32`.

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open http://localhost:3000.

### Building for Production

```bash
npm run build
npm start
```

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/campgrounds | No | List all campgrounds |
| POST | /api/campgrounds | Yes | Create a campground (multipart form) |
| GET | /api/campgrounds/:id | No | Get campground with reviews and author |
| PUT | /api/campgrounds/:id | Owner | Update campground |
| DELETE | /api/campgrounds/:id | Owner | Delete campground and its reviews |
| POST | /api/campgrounds/:id/reviews | Yes | Add a review |
| DELETE | /api/campgrounds/:id/reviews/:reviewId | Author | Delete a review |
| POST | /api/auth/register | No | Register a new user |

## Database Models

**Campground** -- title, description, price, location, images (url + filename), geometry (GeoJSON Point), author (ref User), reviews (ref Review array). Has a virtual `thumbnail` on images and a `popUpMarkup` virtual for map popups. Deleting a campground cascade-deletes its reviews.

**Review** -- body, rating (1-5), author (ref User).

**User** -- username (unique), email (unique), hash, salt. Supports both bcrypt passwords (new registrations) and pbkdf2 passwords (legacy from passport-local-mongoose) so existing accounts from the old app still work.


