const { startApp, day, reply } = require("./helpers.js");
const { describe, it, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");

describe("AI features", () => {
    let t, host, guest, listing, calls;

    const model = answer => {
        t.ai.create = async (name, body) => {
            calls.push({ name, body });
            return reply(answer);
        };
    };
    const down = () => { t.ai.create = async () => { throw new Error("down"); }; };
    const sentText = () => JSON.stringify(calls.map(c => c.body.contents));

    before(async () => {
        t = await startApp();
        host = await t.login("hostperson");
        guest = await t.login("guestperson");
    });
    after(() => t.stop());

    beforeEach(async () => {
        const { Listing, Booking, Review, RateLimit } = t.models;
        for (const m of [Listing, Booking, Review, RateLimit]) await m.deleteMany({});
        calls = [];
        down();
        listing = await t.createListing(host.user._id, {
            maxGuests: 4, bedrooms: 2, amenities: ["Pool"],
            images: [{ url: "https://res.cloudinary.com/x/image/upload/v1/a.jpg", filename: "a" }]
        });
    });

    describe("description writer", () => {
        const draft = fields => host.post("/ai/description").type("form").send(fields);

        it("sends only listing facts, with amenities limited to the known list", async () => {
            model({ description: "A calm lake house." });
            const res = await draft("listing[title]=Lake&listing[location]=Udaipur&listing[amenities][]=Pool&listing[amenities][]=Helipad&listing[price]=999")
                .expect(200);
            assert.equal(res.body.description, "A calm lake house.");
            const facts = JSON.parse(calls[0].body.contents[0].parts[0].text);
            assert.deepEqual(facts.amenities, ["Pool"]);
            assert.equal(facts.price, undefined);
            assert.doesNotMatch(sentText(), /hostperson|example\.com/);
        });

        it("needs a title and location, and a signed-in user", async () => {
            await draft("listing[title]=Lake").expect(400);
            await t.request(t.app).post("/ai/description").type("form").send("listing[title]=a").expect(302);
        });

        it("reports an outage without inventing text", async () => {
            const res = await draft("listing[title]=Lake&listing[location]=Udaipur").expect(502);
            assert.match(res.body.error, /unavailable/);
            assert.equal(res.body.description, undefined);
        });
    });

    describe("questions about a stay", () => {
        const ask = question => t.request(t.app).post(`/listings/${listing._id}/ask`).type("form").send({ question });

        it("answers from listing facts only", async () => {
            model({ answered: true, answer: "Yes, there is a pool." });
            const res = await ask("Is there a pool?").expect(200);
            assert.deepEqual(res.body, { answered: true, answer: "Yes, there is a pool." });
            assert.match(sentText(), /weekdayPriceInclTax/);
            assert.doesNotMatch(sentText(), /hostperson|example\.com/);
        });

        it("drops any text when the model says the listing does not say", async () => {
            model({ answered: false, answer: "Probably yes!" });
            assert.deepEqual((await ask("Are dogs allowed?").expect(200)).body, { answered: false, answer: "" });
        });

        it("rejects empty and oversized questions without calling the model", async () => {
            model({ answered: true, answer: "x" });
            await ask("").expect(400);
            await ask("a".repeat(301)).expect(400);
            assert.equal(calls.length, 0);
        });

        it("is switched off without an API key", async () => {
            const key = process.env.GEMINI_API_KEY;
            process.env.GEMINI_API_KEY = "";
            try {
                await ask("Pool?").expect(404);
            } finally {
                process.env.GEMINI_API_KEY = key;
            }
        });
    });

    describe("content check", () => {
        const stayed = () => t.models.Booking.create({
            listing: listing._id, user: guest.user._id, totalPrice: 1, paymentStatus: "paid",
            checkIn: new Date(`${day(-5)}T00:00:00Z`), checkOut: new Date(`${day(-2)}T00:00:00Z`)
        });
        const review = comment => guest.post(`/listings/${listing._id}/reviews`)
            .type("form").send({ "review[rating]": "1", "review[comment]": comment });

        it("refuses a review that asks for payment elsewhere", async () => {
            await stayed();
            model({ allowed: false, reason: "off_platform_payment" });
            const res = await review("Pay me on UPI instead").expect(400);
            assert.match(res.text, /outside HomeQuest/);
            assert.equal(await t.models.Review.countDocuments(), 0);
        });

        it("never blocks people when the model is down", async () => {
            await stayed();
            await review("Terrible, dirty room.").expect(302);
            assert.equal(await t.models.Review.countDocuments(), 1);
        });

        it("treats the model refusing to read the text as a rejection", async () => {
            await stayed();
            t.ai.create = async () => ({ promptFeedback: { blockReason: "PROHIBITED_CONTENT" } });
            await review("something vile").expect(400);
            assert.equal(await t.models.Review.countDocuments(), 0);
        });

        it("refuses listing edits too, leaving the listing unchanged", async () => {
            model({ allowed: false, reason: "off_platform_payment" });
            await host.post(`/listings/${listing._id}?_method=PUT`).type("form").send({
                "listing[title]": "Call 99999 to book", "listing[description]": "d", "listing[location]": listing.location,
                "listing[country]": "India", "listing[price]": "1000", "listing[category]": "Farms"
            }).expect(400);
            assert.equal((await t.models.Listing.findById(listing._id)).title, "Lake House");
        });
    });

    describe("photo check", () => {
        const check = agent => agent.post(`/listings/${listing._id}/photo-check`);

        it("sends resized photos and keeps only valid suggestions", async () => {
            const fetched = [];
            t.ai.download = async url => { fetched.push(url); return { mimeType: "image/jpeg", data: "aGk=" }; };
            model({ amenities: ["Pool", "Pool", "Moat"], problems: [{ photo: 1, issue: "dark" }, { photo: 9, issue: "dark" }, { photo: 1, issue: "ugly" }] });
            const res = await check(host).expect(200);
            assert.deepEqual(res.body, { amenities: ["Pool"], problems: ["Photo 1 is too dark."] });
            assert.deepEqual(fetched, ["https://res.cloudinary.com/x/image/upload/w_800,c_limit,f_jpg/v1/a.jpg"]);
            assert.deepEqual(calls[0].body.contents[0].parts[1], { inlineData: { mimeType: "image/jpeg", data: "aGk=" } });
        });

        it("never downloads from an address outside the image hosts", async () => {
            const fetched = [];
            t.ai.download = async url => { fetched.push(url); return { mimeType: "image/jpeg", data: "aGk=" }; };
            await t.models.Listing.updateOne({ _id: listing._id }, {
                images: ["http://169.254.169.254/latest", "https://localhost/a.jpg", "https://res.cloudinary.com.evil.example/upload/a.jpg"]
                    .map(url => ({ url }))
            });
            model({ amenities: [], problems: [] });
            await check(host).expect(502);
            assert.deepEqual(fetched, []);
            assert.equal(calls.length, 0);
        });

        it("is for the owner only", async () => {
            model({ amenities: [], problems: [] });
            await check(guest).expect(302);
            assert.equal(calls.length, 0);
        });
    });

    describe("busy model", () => {
        const ask = () => t.request(t.app).post(`/listings/${listing._id}/ask`).type("form").send({ question: "Pool?" });
        const fail = status => t.ai.create = async name => {
            calls.push({ name });
            if (calls.length === 1) throw Object.assign(new Error("nope"), { status });
            return reply({ answered: true, answer: "Yes." });
        };

        it("moves to the fallback model when the first is overloaded", async () => {
            fail(503);
            await ask().expect(200);
            assert.equal(calls.length, 2);
            assert.notEqual(calls[0].name, calls[1].name);
        });

        it("moves to the fallback model when the first is too slow", async () => {
            t.ai.create = async name => {
                calls.push({ name });
                if (calls.length === 1) throw new DOMException("too slow", "TimeoutError");
                return reply({ answered: true, answer: "Yes." });
            };
            await ask().expect(200);
            assert.equal(calls.length, 2);
        });

        it("does not retry a bad request", async () => {
            fail(400);
            await ask().expect(502);
            assert.equal(calls.length, 1);
        });
    });

    describe("review summary", () => {
        const addReview = async comment => {
            const review = await t.models.Review.create({ comment, rating: 4, author: guest.user._id });
            await t.models.Listing.updateOne({ _id: listing._id }, { $push: { reviews: review._id } });
        };
        const summary = () => t.request(t.app).post(`/listings/${listing._id}/review-summary`);
        const page = async () => (await t.request(t.app).get(`/listings/${listing._id}`).expect(200)).text;

        it("needs three reviews", async () => {
            await addReview("one");
            await addReview("two");
            await summary().expect(400);
            assert.doesNotMatch(await page(), /What guests say/);
        });

        it("writes once, shows the saved copy and refreshes after a new review", async () => {
            for (const c of ["Clean", "Quiet", "Slow water"]) await addReview(c);
            model({ liked: ["<b>Clean</b>"], disliked: ["Slow water"] });
            assert.match(await page(), /data-ai-summary/);
            await summary().expect(200);
            await summary().expect(200);
            assert.equal(calls.length, 1);
            assert.doesNotMatch(sentText(), /guestperson/);

            const saved = await page();
            assert.doesNotMatch(saved, /data-ai-summary/);
            assert.match(saved, /&lt;b&gt;Clean&lt;\/b&gt;/);

            await addReview("Another");
            assert.match(await page(), /data-ai-summary/);
        });
    });
});
