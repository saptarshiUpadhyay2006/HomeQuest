# HomeQuest - Technical Interview Revision Guide 🚀

This revision guide is designed to help you ace your project presentation and technical interviews for **HomeQuest**. It breaks down the technical architecture, core features, implementation mechanics, security concepts, and typical interview questions.

---

## 📅 The 5-Day Fast-Track Revision Plan

| Day | Focus Area | Code Files to Review | Target Goals |
| :--- | :--- | :--- | :--- |
| **Day 1** | **Architecture & DB Schema** | [app.js](file:///Users/saptarshiupadhyay/Desktop/HomeQuest/app.js), [models/](file:///Users/saptarshiupadhyay/Desktop/HomeQuest/models/) | Explain the MVC model flow & cascade triggers. |
| **Day 2** | **Auth, Security & Joi Validation** | [middleware.js](file:///Users/saptarshiupadhyay/Desktop/HomeQuest/middleware.js), [schema.js](file:///Users/saptarshiupadhyay/Desktop/HomeQuest/schema.js) | Explain session management and schema validation. |
| **Day 3** | **Payments (Razorpay)** | [controllers/booking.js](file:///Users/saptarshiupadhyay/Desktop/HomeQuest/controllers/booking.js), [views/bookings/](file:///Users/saptarshiupadhyay/Desktop/HomeQuest/views/bookings/) | Draw the sequence diagram & signature check logic. |
| **Day 4** | **PDF, Email & External APIs** | [controllers/booking.js](file:///Users/saptarshiupadhyay/Desktop/HomeQuest/controllers/booking.js) (PDF/Nodemailer), Mapbox scripts | Explain dynamic POI search & in-memory PDF generation. |
| **Day 5** | **Mock Interviews & Scaling** | Review Q&A Section | Practice the 60-second pitch & answer scaling questions. |

---

## ⚡ The 60-Second Elevator Pitch

> *"**HomeQuest** is a feature-rich, full-stack vacation rental web application inspired by Airbnb, designed to help users list, discover, and book unique stays around the world. Built on a clean Node.js/Express MVC architecture with a MongoDB database, the project implements key industrial features like **secure e-commerce payment validation via Razorpay**, **interactive POI map discovery utilizing the Mapbox Tilequery API**, **dynamic weekday/weekend pricing calculations**, **real-time weather forecasts via Open-Meteo**, and **automated PDF invoice generation streamed to email accounts using PDFKit and Nodemailer**. It is fully secure, supporting session-based authentication, Google OAuth 2.0, and strict Joi schema validations."*

---

## 🏗️ 1. Architecture & Database Design

### Model-View-Controller (MVC) Flow
1. **Model**: Database Schemas (`models/`) define structural documents using Mongoose ODM.
2. **View**: Frontend templates (`views/`) render static and dynamic content using Embedded JavaScript (EJS).
3. **Controller**: Business logic engines (`controllers/`) process client requests, interact with models, and render the appropriate views.

### Relational Schema Design
We map relationships in MongoDB (a NoSQL document database) using **Object IDs** (`Schema.Types.ObjectId`) and reference keys (`ref`):
* **Listing** references **User** (as `owner`) and an array of **Reviews** (as `reviews`).
* **Review** references **User** (as `author`).
* **Booking** references **Listing** (as `listing`) and **User** (as `user`).

```mermaid
erDiagram
    USER ||--o{ LISTING : "hosts"
    USER ||--o{ BOOKING : "places"
    USER ||--o{ REVIEW : "writes"
    LISTING ||--o{ REVIEW : "has"
    LISTING ||--o{ BOOKING : "receives"
```

### Cascade Deletes (Pre/Post Middleware)
In [models/listing.js](file:///Users/saptarshiupadhyay/Desktop/HomeQuest/models/listing.js), we set up a post-delete Mongoose hook to ensure orphaned reviews are deleted when a listing is removed:
```javascript
listingSchema.post("findOneAndDelete", async (listing) => {
    if (listing) {
        await Review.deleteMany({ _id: { $in: listing.reviews } });
    }   
});
```

---

## 🛡️ 2. Authentication, Authorization & Security

### Authentication (Local + Google OAuth)
* **Local Strategy**: Managed using Passport.js and `passport-local-mongoose`. This plugin simplifies salting and hashing credentials, storing the result in the database via the **PBKDF2 (Password-Based Key Derivation Function 2)** algorithm.
* **OAuth 2.0 Strategy**: Implemented using Passport's `GoogleStrategy` with the `state` check on.
* **Account takeover avoided**: signup does not verify emails, so linking Google to an account by email alone would let someone register your address first and keep password access. Linking now needs you to be signed in.
* **CSRF**: unsafe requests must carry a same-origin `Sec-Fetch-Site` or `Origin`; the cookie is `SameSite=Lax`. The webhook is exempt because it is authenticated by HMAC.
* **Rate limiting**: counters live in MongoDB, because serverless instances do not share memory.
* **Persistent Sessions**: Sessions are initialized via `express-session` and saved persistently using **MongoStore** to avoid resetting user logins on server reboots.

### Authorization Gates & Guards
We define middleware guards in [middleware.js](file:///Users/saptarshiupadhyay/Desktop/HomeQuest/middleware.js) to restrict actions:
1. `isLoggedIn`: Verifies if `req.isAuthenticated()` is true; if not, stores the requested URL path in `req.session.redirectUrl` and redirects to login.
2. `isOwner`: Fetches the listing by ID and checks if `listing.owner.equals(req.user._id)`.
3. `isReviewAuthor`: Prevents unauthorized deletion of reviews.

### Server-Side Data Validation
To prevent invalid inputs (like negative prices or missing fields) from corrupting the database:
* We define validation structures using **Joi** schemas in [schema.js](file:///Users/saptarshiupadhyay/Desktop/HomeQuest/schema.js).
* We execute `validateListing` and `validateReview` middleware during creation and editing endpoints.

---

## 💳 3. Razorpay Payment & Signature Verification

To make checkout secure, the payment flow strictly isolates client execution and processes critical confirmations on the backend:

```mermaid
sequenceDiagram
    participant Guest as Web Client
    participant Express as App Server
    participant RZP as Razorpay Server

    Guest->>Express: Select Dates & Click "Book Now"
    Express->>Express: Compute Total Price (Weekday vs. Weekend nights)
    Express->>RZP: POST /orders { amount, currency, receipt }
    RZP-->>Express: Return Order Details (Order ID)
    Express->>Express: Store Booking (status: "pending")
    Express-->>Guest: Render checkout page with Razorpay Modal
    Guest->>RZP: Transact & Submit payment credentials
    RZP-->>Guest: Return razorpay_payment_id & razorpay_signature
    Guest->>Express: POST /verify/:bookingId { signature, order_id, payment_id }
    Express->>Express: Recompute signature using SHA-256 HMAC
    alt Signatures Match
        Express->>Express: Set status to "paid"
        Express->>Guest: Email Receipt (PDF), Redirect to Success page
    else Match Fails
        Express->>Express: Set status to "failed"
        Express-->>Guest: Flash Error
    end
```

### Signature Verification Algorithm
`controllers/booking.js` checks three things before confirming, using `services/razorpay.js` for the signature:
```javascript
booking.user.equals(req.user._id)                    // it is your booking
booking.razorpayOrderId === razorpay_order_id        // the order is this booking's
isValidSignature(`${orderId}|${paymentId}`, signature, secret) // HMAC-SHA256, constant-time
```
> **Why the second check matters:** a signature only proves that *some* order was paid. Without it, one cheap payment could be replayed to confirm an expensive booking. An earlier version of this project had exactly that bug.

The webhook verifies its HMAC over the **raw** request body, so its route is registered before the body parsers.

---

## 🗺️ 4. Interactive Maps & Mapbox Tilequery

1. **Geocoding**: On create, and on edit when the location changes, `services/geocoder.js` converts "location, country" to `[longitude, latitude]` with a 4-second timeout. The same function powers "near a place" search, which runs `$geoNear` on a `2dsphere` index.
2. **Attraction Finder (Tilequery API)**: On the listing details page, we call Mapbox's Tilequery API from the client script in `views/listings/show.ejs` using the listing coordinates to look up Points of Interest (POIs) in a **3km radius**:
   ```javascript
   const response = await fetch(`https://api.mapbox.com/v4/mapbox.mapbox-streets-v8/tilequery/${coords[0]},${coords[1]}.json?radius=3000&layers=poi_label&access_token=${token}&limit=10`);
   ```
3. **Interactive UI**: Clicking on the attraction sidebar list pans the map dynamically to the attraction coordinates and opens a coordinates link mapping to Google Maps.

---

## 📅 5. Availability & Double-Booking Prevention

1. **Calendar (convenience only)**: Flatpickr disables paid nights and other guests' live holds.
2. **Guarantee**: `BookedNight` holds one document per night, with a **unique index on `(listing, night)`**. The database rejects the second booking even if both requests arrive together.
3. **Why not "check, then insert" in a transaction?** Two transactions can both see no overlap and insert two *different* documents without any write conflict (write skew). A unique index turns the conflict into one the database can detect.
4. **Holds**: nights are claimed for 15 minutes before payment. The TTL monitor only runs about once a minute, so lapsed holds are also cleared before a new claim.
5. **Idempotency**: the browser redirect and the Razorpay webhook both call `confirmPayment`. Conditional status updates mean one of them wins; the receipt is sent and any refund issued once.
6. **Trade-off**: one document per night costs more writes than one range document, bounded by the 90-night limit.

---

## 💵 6. Weekend Premium Dynamic Pricing

To maximize host revenues, the engine dynamically modifies rates:
* **Rule**: Stays on Friday and Saturday nights utilize `weekendPrice`. Other nights utilize standard `price`.
* **Server-Side Calculator**:
  ```javascript
  let totalPrice = 0;
  let current = new Date(checkInDate);
  while (current < checkOutDate) {
      let day = current.getDay(); // 0 = Sun, 5 = Fri, 6 = Sat
      if (day === 5 || day === 6) {
          totalPrice += weekendPrice;
      } else {
          totalPrice += weekdayPrice;
      }
      current.setDate(current.getDate() + 1);
  }
  ```

---

## 🖨️ 7. PDFKit Buffer & Nodemailer Pipeline

To deliver receipts instantly without consuming disk storage or risking file cleanup cron jobs, the PDF is built entirely **in-memory** and emailed:
1. **PDFKit Generation**: An in-memory buffer is built using asynchronous data listeners:
   ```javascript
   const doc = new PDFDocument({ margin: 50 });
   let buffers = [];
   doc.on('data', buffers.push.bind(buffers));
   doc.on('end', () => resolve(Buffer.concat(buffers)));
   // Draws invoice contents (Tables, items, price headers)
   doc.end();
   ```
2. **Nodemailer SMTP Pipeline**: The generated binary buffer is attached directly, saving server write/read I/O cycles:
   ```javascript
   attachments: [{
       filename: `Receipt_${booking._id}.pdf`,
       content: pdfBuffer,
       contentType: 'application/pdf'
   }]
   ```

---

## 🤖 8. AI Search

1. The guest's sentence, and nothing else, goes to Gemini with a JSON schema for the answer.
2. The answer is untrusted: it goes through the same `parseFilters()` as the search form.
3. The result is a normal URL with visible, editable filters. Requirements it cannot express (dates, pets) are listed back to the guest.
4. Timeout, refusal or bad JSON falls back to keyword search; without a key every query is a keyword search.
   There is one search box: the browser sends only sentence-like queries to the AI route, which also saves quota.
5. Quote an accuracy figure only from your own `npm run eval:ai` run.

### The other AI features
| Feature | What to say about the design |
| :--- | :--- |
| Description writer | Gets only the form fields and is told not to invent anything. The host reads the draft and saves it. |
| Ask about this stay | Answers from one listing's details, or says they do not cover the question. |
| Content check | Fails open: a model outage never stops people posting, so some bad text can get through then. |
| Photo check | The server downloads the photos, only from two known image hosts (this prevents server-side request forgery), and sends them to a vision model. Amenities are limited to the site's fixed list. |
| Review summary | Cached on the listing and regenerated only when the reviews change, which limits cost. |

The free tier is often busy, so each call has a time limit and falls back to another model, then to the non-AI behaviour.

Every answer has a fixed JSON shape, is validated again on the server, and is shown as plain text. Automated tests replace the model call, so they check this handling, not how good the answers are.

---

## 💬 Top Technical Interview Questions & Answers

### 🙋 Q1: Why did you choose session-based cookie authentication instead of JWT (JSON Web Tokens)?
> **Answer**: Session authentication is ideal for monolithic applications (MVC pattern) where the server and client reside in the same domain. Sessions support **stateful storage** on the backend, allowing us to easily revoke user access or force-log out users when profiles are compromised (by deleting sessions in the `MongoStore`). JWTs, by contrast, are stateless and harder to invalidate before expiry unless you build complex blacklisting schemes, making sessions safer for applications that do not require multi-domain API sharing.

### 🙋 Q2: How did you protect your database against SQL/NoSQL Injection?
> **Answer**:
> 1. Search input is parsed into a fixed set of typed fields. Keywords are reduced to letters and digits before becoming a prefix regex, so user text cannot act as a pattern.
> 2. Joi validates listing and review bodies.
> 3. Mongoose casts values to schema types.
> 4. The AI model never writes queries; its output is validated like any form input.

### 🙋 Q3: What is the benefit of generating the PDF invoice in-memory (using Buffers) rather than writing a file to disk first?
> **Answer**: Creating files on disk creates two major issues:
> * **Server I/O Bottlenecks**: Writing and reading files from disk is significantly slower than RAM operations.
> * **Disk Leaks & Maintenance**: Temporary files accumulate over time and fill up storage unless a background cron job runs to clean them up. By compiling the PDF to a RAM buffer and sending it directly to Nodemailer as an attachment stream, the file is automatically garbage collected from memory after delivery, optimizing resource usage.

### 🙋 Q4: How would you handle a race condition where two users attempt to book the exact same dates simultaneously?
> **Answer**: Each night is its own document with a unique index on `(listing, night)`. Both requests try to insert; one gets a duplicate-key error, releases anything it claimed and is told the dates are taken. `tests/booking.test.js` sends six simultaneous requests and checks that exactly one wins.

### 🙋 Q5: If this application scales to 100k daily active users, where will the bottleneck be, and how would you fix it?
> **Answer**: 
> * **The Bottleneck**: The likely bottlenecks are **database queries** and external geocoding calls and **session store operations** hitting MongoDB.
> * **The Solution**: 
>   1. **Caching**: Implement a **Redis** caching layer to cache listing details, POIs, and weather details.
>   2. **Database Optimization**: Indexes already cover search, distance and availability; next would be Atlas Search for typo tolerance and cursor-based pagination instead of skip.
>   3. **Stateless Scale**: Shift session storage from MongoDB to Redis, or transition to JWT-based authentication so Express nodes can run completely statelessly behind an NGINX load balancer.

### 🙋 Q6: Why not let the language model write the MongoDB query?
> **Answer**: A sentence from a stranger would then control what the database runs. A fixed set of fields limits the worst case to a wrong filter, which the guest can see and change.

### 🙋 Q7: How is occupancy calculated?
> **Answer**: Paid nights divided by nights that were for sale, so nights the host blocked are left out. Earnings exclude GST, which is not the host's money.
