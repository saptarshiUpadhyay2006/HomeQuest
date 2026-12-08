const { startApp, day, reply } = require("./helpers.js");
const { describe, it, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const nodemailer = require("nodemailer");
const { gstRate } = require("../utils/tax.js");
const { quote, validateStay } = require("../utils/stay.js");
const { hostStats } = require("../utils/analytics.js");

const date = offset => new Date(`${day(offset)}T00:00:00.000Z`);

describe("tax and analytics rules", () => {
    it("applies 5% up to ₹7,500 a night, 18% above, and nothing outside India", () => {
        assert.equal(gstRate(7500, "India"), 0.05);
        assert.equal(gstRate(7501, " india "), 0.18);
        assert.equal(gstRate(7501, "Italy"), 0);
    });

    it("taxes each night at its own rate", () => {
        // Thursday at 7,000 (5%) and Friday at 9,000 (18%)
        const { nights } = validateStay("2027-01-07", "2027-01-09", new Date("2027-01-01"));
        assert.deepEqual(quote({ price: 7000, weekendPrice: 9000, country: "India" }, nights),
            { subtotal: 16000, tax: 1970, total: 17970 });
    });

    it("leaves host-blocked nights out of occupancy and GST out of earnings", () => {
        const now = new Date("2027-03-01T10:00:00Z");
        const at = value => new Date(`${value}T00:00:00.000Z`);
        const listing = { _id: "l1" };
        const bookings = [
            { listing, paymentStatus: "paid", checkIn: at("2027-03-02"), checkOut: at("2027-03-05"), totalPrice: 3150, taxAmount: 150 },
            { listing, paymentStatus: "cancelled", checkIn: at("2027-03-10"), checkOut: at("2027-03-12"), totalPrice: 2100 }
        ];
        const blocked = Array.from({ length: 10 }, (_, i) => ({ listing: "l1", blocked: true, night: at(`2027-03-${15 + i}`) }));
        const [row] = hostStats([listing], bookings, blocked, now).rows;
        assert.equal(row.earnings, 3000);
        assert.equal(row.nightlyAverage, 1000);
        assert.equal(row.cancelled, 1);
        assert.equal(row.occupancyNext, 15); // 3 of 20 sellable nights
        assert.equal(row.calendar[1].state, "booked");
        assert.equal(row.calendar[14].state, "blocked");
    });
});

describe("features", () => {
    let t, host, guest, other, listing;

    before(async () => {
        t = await startApp();
        host = await t.login("host");
        guest = await t.login("guest");
        other = await t.login("other");
    });
    after(() => t.stop());

    beforeEach(async () => {
        const { Listing, Booking, BookedNight, Review, RateLimit } = t.models;
        for (const model of [Listing, Booking, BookedNight, Review, RateLimit]) await model.deleteMany({});
        listing = await t.createListing(host.user._id, { maxGuests: 4, bedrooms: 2, amenities: ["Pool", "Wifi"] });
    });

    const reserve = (agent, extra = {}) => agent.post(`/listings/${listing._id}/bookings`)
        .type("form").send({ checkIn: day(10), checkOut: day(12), ...extra });
    const paidStay = (from, to, user = guest.user._id) => t.models.Booking.create({
        listing: listing._id, user, checkIn: date(from), checkOut: date(to),
        totalPrice: 2100, taxAmount: 100, paymentStatus: "paid"
    });
    const flashed = async (agent, path = "/listings") => (await agent.get(path)).text;

    describe("price including tax and guest limit", () => {
        it("charges the total with GST and stores the tax and guest count", async () => {
            await reserve(guest, { guests: "3" }).expect(200);
            const booking = await t.models.Booking.findOne();
            const expected = quote(listing, validateStay(day(10), day(12)).nights);
            assert.equal(booking.totalPrice, expected.total);
            assert.equal(booking.taxAmount, expected.tax);
            assert.ok(expected.tax > 0);
            assert.equal(booking.guests, 3);
        });

        it("rejects more guests than the place takes", async () => {
            for (const guests of ["5", "0", "2.5", "many"]) await reserve(guest, { guests }).expect(302);
            assert.equal(await t.models.Booking.countDocuments(), 0);
        });

        it("shows the same tax-inclusive price on cards and filters on it", async () => {
            const cards = await t.request(t.app).get("/listings?maxPrice=1050").expect(200);
            assert.match(cards.text, /1,050/);
            assert.match(cards.text, /incl\. GST/);
            const below = await t.request(t.app).get("/listings?maxPrice=1049").expect(200);
            assert.match(below.text, /No results found/);
        });

        it("filters by guests, bedrooms and every chosen amenity", async () => {
            const found = async query => !/No results found/.test((await t.request(t.app).get(`/listings?${query}`)).text);
            assert.ok(await found("guests=4&bedrooms=2&amenities=Pool&amenities=Wifi"));
            assert.equal(await found("guests=5"), false);
            assert.equal(await found("bedrooms=3"), false);
            assert.equal(await found("amenities=Pool&amenities=Gym"), false);
        });
    });

    describe("receipt", () => {
        it("downloads as a PDF for a stay with GST", async () => {
            const booking = await paidStay(5, 7);
            const res = await guest.get(`/bookings/${booking._id}/receipt`).expect(200);
            assert.match(res.headers["content-type"], /application\/pdf/);
        });
    });

    describe("image upload", () => {
        const { Writable } = require("node:stream");
        let options;

        before(() => {
            const { uploader } = require("../cloudConfig.js").cloudinary;
            uploader.upload_stream = (opts, done) => {
                options = opts;
                return new Writable({
                    write: (chunk, encoding, next) => next(),
                    final: next => {
                        done(undefined, { secure_url: "https://img.example/a.jpg", public_id: "wanderlust_DEV/a", bytes: 3 });
                        next();
                    }
                });
            };
        });

        const create = size => host.post("/listings")
            .field("listing[title]", "Photo House").field("listing[description]", "d")
            .field("listing[location]", "Udaipur").field("listing[country]", "India")
            .field("listing[price]", "900").field("listing[category]", "Farms")
            .field("listing[maxGuests]", "2").field("listing[bedrooms]", "1")
            .attach("listing[images]", Buffer.alloc(size, 1), "a.jpg");

        it("stores the uploaded image and asks for image formats only", async () => {
            await create(3).expect(302);
            const saved = await t.models.Listing.findOne({ title: "Photo House" });
            assert.equal(saved.images[0].url, "https://img.example/a.jpg");
            assert.equal(saved.finalPrice, 945);
            assert.deepEqual(options.allowed_formats, ["png", "jpg", "jpeg"]);
        });

        it("rejects a file over 5 MB with a clear message", async () => {
            const res = await create(5 * 1024 * 1024 + 1).expect(400);
            assert.match(res.text, /at most 5 MB/);
        });
    });

    describe("reviews", () => {
        const review = agent => agent.post(`/listings/${listing._id}/reviews`)
            .type("form").send({ "review[rating]": "5", "review[comment]": "Great" }).expect(302);

        it("needs a completed stay", async () => {
            await review(guest);
            await paidStay(5, 7);
            await review(guest);
            assert.equal(await t.models.Review.countDocuments(), 0);
        });

        it("accepts one review after the stay, even if two arrive together", async () => {
            await paidStay(-5, -2);
            await Promise.all([review(guest), review(guest)]);
            assert.equal(await t.models.Review.countDocuments(), 1);
            const saved = await t.models.Listing.findById(listing._id);
            assert.equal(saved.reviews.length, 1);
            assert.match(await flashed(guest, `/listings/${listing._id}`), /already reviewed/);
        });

        it("refuses the host's own listing", async () => {
            await paidStay(-5, -2, host.user._id);
            await review(host);
            assert.equal(await t.models.Review.countDocuments(), 0);
        });
    });

    describe("host calendar", () => {
        const block = (agent, from = 10, to = 12, path = "") => agent.post(`/listings/dashboard/blocks${path}`)
            .type("form").send({ listingId: String(listing._id), from: day(from), to: day(to) }).expect(302);

        it("stops guests booking blocked nights until they are reopened", async () => {
            await block(host);
            await reserve(guest).expect(302);
            assert.equal(await t.models.Booking.countDocuments(), 0);
            assert.match(await flashed(guest, `/listings/${listing._id}`), new RegExp(day(11)));

            await block(host, 10, 12, "/remove");
            await reserve(guest).expect(200);
        });

        it("cannot block nights a guest holds, and blocks nothing in that case", async () => {
            await reserve(guest).expect(200);
            await block(host, 8, 12);
            assert.equal(await t.models.BookedNight.countDocuments({ blocked: true }), 0);
        });

        it("only works on your own listing", async () => {
            await block(other);
            assert.equal(await t.models.BookedNight.countDocuments(), 0);
        });

        it("renders the dashboard with performance and calendar", async () => {
            await paidStay(2, 4);
            await block(host, 20, 22);
            const page = await host.get("/listings/dashboard").expect(200);
            assert.match(page.text, /Listing Performance/);
            assert.match(page.text, /night-booked/);
            assert.match(page.text, /night-blocked/);
        });
    });

    describe("deleting a listing", () => {
        const remove = () => host.post(`/listings/${listing._id}?_method=DELETE`).expect(302);

        it("is refused while a paid stay is upcoming", async () => {
            await paidStay(5, 7);
            await remove();
            assert.ok(await t.models.Listing.exists({ _id: listing._id }));
        });

        it("works once stays are over", async () => {
            await paidStay(-5, -2);
            await remove();
            assert.equal(await t.models.Listing.exists({ _id: listing._id }), null);
        });
    });

    describe("security", () => {
        it("blocks changes requested by another site", async () => {
            await reserve(guest).set("Sec-Fetch-Site", "cross-site").expect(403);
            await reserve(guest).set("Origin", "https://evil.example").expect(403);
            await reserve(guest).set("Origin", "null").expect(403);
            assert.equal(await t.models.Booking.countDocuments(), 0);
            await reserve(guest).set("Sec-Fetch-Site", "same-origin").expect(200);
        });

        it("sets SameSite on the session cookie", async () => {
            const res = await t.request(t.app).get("/login");
            assert.match(String(res.headers["set-cookie"]), /SameSite=Lax/);
        });

        it("limits repeated login attempts", async () => {
            const attempt = () => t.request(t.app).post("/login").type("form").send({ username: "host", password: "wrong" });
            for (let i = 0; i < 20; i++) await attempt().expect(302);
            await attempt().expect(429);
        });

        it("sends inquiry text to the host as text, not HTML", async t2 => {
            const sent = [];
            t2.mock.method(nodemailer, "createTransport", () => ({ sendMail: async mail => sent.push(mail) }));
            process.env.EMAIL_USER = "app@example.com";
            process.env.EMAIL_PASS = "x";
            try {
                await guest.post(`/listings/${listing._id}/inquire`).type("form")
                    .send({ message: '<a href="https://evil.example">Verify your account</a>' }).expect(302);
            } finally {
                process.env.EMAIL_USER = "";
                process.env.EMAIL_PASS = "";
            }
            assert.equal(sent.length, 1);
            assert.doesNotMatch(sent[0].html, /<a href="https:\/\/evil/);
            assert.match(sent[0].html, /&lt;a href=/);
        });
    });

    describe("Google sign-in", () => {
        const { resolveGoogleUser } = require("../services/googleAccount.js");
        const profile = (id, email, verified = true) => ({ id, displayName: "Some One", emails: [{ value: email, verified }] });

        it("does not join an existing account just because the email matches", async () => {
            const result = await resolveGoogleUser(undefined, profile("g-1", "GUEST@example.com"));
            assert.equal(result.user, undefined);
            assert.match(result.message, /already exists/);
            assert.equal((await t.models.User.findById(guest.user._id)).googleId, undefined);
        });

        it("connects Google only for the signed-in user, once", async () => {
            const me = await t.models.User.findById(guest.user._id);
            assert.ok((await resolveGoogleUser(me, profile("g-2", "x@example.com"))).user);
            const them = await t.models.User.findById(other.user._id);
            assert.match((await resolveGoogleUser(them, profile("g-2", "x@example.com"))).message, /already connected/);
            assert.ok((await resolveGoogleUser(undefined, profile("g-2", "x@example.com"))).user._id.equals(me._id));
        });

        it("creates a new account only for a verified email", async () => {
            assert.match((await resolveGoogleUser(undefined, profile("g-3", "new@example.com", false))).message, /verified/);
            assert.ok((await resolveGoogleUser(undefined, profile("g-3", "new@example.com"))).user);
        });
    });

    describe("AI search", () => {
        const empty = {
            place: "", near: "", radiusKm: 0, minPrice: 0, maxPrice: 0, guests: 0,
            bedrooms: 0, category: "", amenities: [], sort: "", unsupported: []
        };
        const answers = (fields, finish) => async () => reply({ ...empty, ...fields }, finish);
        const ask = description => guest.post("/listings/ai-search").type("form").send({ description }).expect(302);
        const target = response => new URL(response.headers.location, "http://x");

        it("turns the answer into ordinary, editable filters and sends only the sentence", async () => {
            let sent;
            const fake = answers({ place: "Udaipur", maxPrice: 5000, guests: 2, amenities: ["Pool"], unsupported: ["sea view"] });
            t.ai.create = async (model, body) => { sent = body; return fake(); };
            const res = await ask("pool place in Udaipur for 2 under 5000 with sea view");
            const url = target(res);
            assert.equal(url.searchParams.get("q"), "Udaipur");
            assert.equal(url.searchParams.get("maxPrice"), "5000");
            assert.equal(url.searchParams.get("guests"), "2");
            assert.deepEqual(url.searchParams.getAll("amenities"), ["Pool"]);
            assert.deepEqual(sent.contents, [{ role: "user", parts: [{ text: "pool place in Udaipur for 2 under 5000 with sea view" }] }]);
            assert.equal(sent.generationConfig.responseMimeType, "application/json");
            const page = await flashed(guest, res.headers.location);
            assert.match(page, /Not filtered on: sea view/);
            assert.match(page, /Lake House/);
        });

        it("drops anything outside the allowed fields and values", async () => {
            t.ai.create = answers({
                place: "Goa", category: "$where", amenities: ["Pool", "$ne"], maxPrice: -5,
                guests: 9999, sort: "__proto__", $where: "sleep(1000)", owner: "someone"
            });
            const url = target(await ask("anything"));
            assert.deepEqual([...url.searchParams.keys()].sort(), ["amenities", "guests", "q"]);
            assert.deepEqual(url.searchParams.getAll("amenities"), ["Pool"]);
            assert.equal(url.searchParams.get("guests"), "30");
        });

        it("falls back to keyword search when the model fails, refuses or finds nothing", async () => {
            const cases = [async () => { throw new Error("timeout"); }, answers({ place: "Goa" }, "SAFETY"),
                async () => reply("not json"), answers({})];
            for (const create of cases) {
                t.ai.create = create;
                assert.equal(target(await ask("lake house")).searchParams.get("q"), "lake house");
            }
        });
    });
});
