# HomeQuest

An Airbnb-style rental site built with Node, Express, MongoDB and EJS. Hosts list places, guests search, book and pay (Razorpay test mode), and review after their stay. It is my college major project.

## What it does

- **Search** by place, category, price, guests, bedrooms and amenities, or within a radius of a landmark. One search box: a place name is searched as typed, while something like "2 bedrooms in Goa with a pool under 8000" is turned into filters by Gemini.
- **Booking** with a date picker, weekday/weekend rates and GST for Indian listings. A unique index on (listing, night) stops two people booking the same night, and unpaid dates are held for 15 minutes.
- **Payments** through Razorpay with signature verification, a webhook, and refunds on cancellation. Receipts are generated as PDFs and emailed.
- **Host dashboard** with earnings, occupancy, a 30-day calendar and date blocking.
- **Reviews** only from guests who completed a stay.
- **Maps** with nearby places (Mapbox) and current weather (Open-Meteo).
- **Accounts** with password or Google sign-in, wishlists and profiles.
- Light and dark themes, and layouts for phone, tablet and desktop.

With a Gemini key there are also: a description draft for hosts, amenity suggestions from photos, questions about a listing, a review summary, and a check on new listings and reviews for abuse or off-site payment requests. Without a key these are hidden and everything else works.

## Stack

Node.js, Express 5, MongoDB with Mongoose, EJS, Bootstrap 5, Passport, Cloudinary, Razorpay, Mapbox, Nodemailer, PDFKit, Gemini (REST).

## Running it

```bash
npm install
npm run dev        # http://localhost:8080
```

Create a `.env` file first. The variables are listed in [Project_Doc.md](Project_Doc.md#6-environment-configuration).

- `GEMINI_API_KEY` (optional, from Google AI Studio) turns on the AI features. The free tier is rate limited and sometimes busy, and Google may use what is sent to improve its products.
- `RAZORPAY_WEBHOOK_SECRET` (optional): add a `payment.captured` webhook in Razorpay pointing to `https://<your-host>/webhooks/razorpay`.

Sample data:

```bash
node init/index.js    # sample listings (deletes existing listings first)
npm run seed:mock     # 500 mock listings and 120 demo accounts
```

Both refuse to touch a non-local database unless you pass `--allow-remote`.

If your database predates the search and tax fields, run `npm run migrate` once.

## Tests

```bash
npm test                      # uses a temporary local MongoDB
npm run benchmark -- 50000    # search timings on mock data
npm run eval:ai               # AI search and content check against the real model
```

## Note

Built for learning. It is not a commercial service and takes no real payments.
