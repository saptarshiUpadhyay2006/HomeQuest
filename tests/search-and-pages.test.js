const { startApp } = require("./helpers.js");
const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { parseFilters, buildQuery, findListings } = require("../utils/search.js");

describe("search, pages and security", () => {
    let t, host, guest, lake;

    before(async () => {
        t = await startApp();
        host = await t.login("host");
        guest = await t.login("guest");
        lake = await t.createListing(host.user._id);
        await t.createListing(host.user._id, {
            title: "City Flat", location: "Mumbai, Maharashtra", price: 5000, category: "Rooms",
            geometry: { type: "Point", coordinates: [72.877, 19.076] }
        });
    });
    after(() => t.stop());

    const titles = async (params, point) =>
        (await findListings(t.models.Listing, parseFilters(params), point)).listings.map(l => l.title);

    it("matches word prefixes in any case across title, location and country", async () => {
        assert.deepEqual(await titles({ q: "UDAI" }), ["Lake House"]);
        assert.deepEqual(await titles({ q: "city mumbai" }), ["City Flat"]);
        assert.equal((await titles({ q: "india" })).length, 2);
    });

    it("combines category, price and sort", async () => {
        assert.deepEqual(await titles({ category: "Farms", maxPrice: "2000" }), ["Lake House"]);
        assert.deepEqual(await titles({ sort: "price_desc" }), ["City Flat", "Lake House"]);
    });

    it("filters by distance", async () => {
        const result = await findListings(t.models.Listing, parseFilters({ near: "x", radius: "30" }), [72.877, 19.076]);
        assert.equal(result.total, 1);
        assert.equal(result.listings[0].title, "City Flat");
        assert.ok(result.listings[0].distanceMeters < 100);
    });

    it("uses indexes for keyword and distance search", async () => {
        const plan = await t.models.Listing.find(buildQuery(parseFilters({ q: "udaipur" }))).explain();
        assert.match(JSON.stringify(plan.queryPlanner.winningPlan), /IXSCAN/);
        const indexes = await t.models.Listing.collection.indexes();
        assert.ok(indexes.some(i => i.key.geometry === "2dsphere"));
    });

    it("survives hostile query strings", async () => {
        for (const query of ["q=(", "q=.*", "minPrice=abc", "q=a&q=b", "page=-5", "sort=__proto__", "radius=1e99&near=mumbai", "category[$ne]=x"]) {
            await t.request(t.app).get(`/listings?${query}`).expect(200);
        }
        assert.deepEqual(await titles({ q: "(.*" }), []);
    });

    it("explains an unknown place and renders distances for a known one", async () => {
        const unknown = await t.request(t.app).get("/listings?near=atlantis").expect(200);
        assert.match(unknown.text, /distance filter was not applied/);
        const known = await t.request(t.app).get("/listings?near=mumbai").expect(200);
        assert.match(known.text, /km away/);
        assert.match(known.text, /km of mumbai, India/);
        assert.doesNotMatch(known.text, /Lake House/);
    });

    it("paginates", async () => {
        const Listing = t.models.Listing;
        const base = lake.toObject();
        delete base._id;
        await Listing.insertMany(Array.from({ length: 30 }, (_, i) => ({ ...base, title: `Extra ${i}` })));
        try {
            const first = await t.request(t.app).get("/listings?q=extra").expect(200);
            assert.match(first.text, /Page 1 of 2/);
            assert.equal((await titles({ q: "extra", page: "2" })).length, 6);
        } finally {
            await Listing.deleteMany({ title: /^Extra/ });
        }
    });

    it("never lets listing text break out of a script tag", async () => {
        const evil = await t.createListing(host.user._id, { title: `</script><script>alert(1)</script>` });
        try {
            for (const url of ["/listings", `/listings/${evil._id}`]) {
                const page = await t.request(t.app).get(url).expect(200);
                assert.doesNotMatch(page.text, /<\/script><script>alert/, url);
            }
            const dashboard = await host.get("/listings/dashboard").expect(200);
            assert.doesNotMatch(dashboard.text, /<\/script><script>alert/);
        } finally {
            await evil.deleteOne();
        }
    });

    it("does not expose the host's email on a public page", async () => {
        const page = await t.request(t.app).get(`/listings/${lake._id}`).expect(200);
        assert.doesNotMatch(page.text, /host@example\.com/);
    });

    it("enforces ownership on edit and delete", async () => {
        await guest.get(`/listings/${lake._id}/edit`).expect(302);
        await guest.post(`/listings/${lake._id}?_method=DELETE`).expect(302);
        assert.ok(await t.models.Listing.exists({ _id: lake._id }));
        await t.request(t.app).get("/bookings").expect(302);
    });

    it("rebuilds search terms and coordinates on edit", async () => {
        await host.post(`/listings/${lake._id}?_method=PUT`).type("form").send({
            listing: { title: "Harbour Loft", description: "d", location: "Mumbai", country: "India", price: 900, category: "Rooms" }
        }).expect(302);
        const saved = await t.models.Listing.findById(lake._id);
        assert.deepEqual([...saved.geometry.coordinates], [72.877, 19.076]);
        assert.deepEqual(await titles({ q: "harbour" }), ["Harbour Loft"]);
        assert.deepEqual(await titles({ q: "udaipur" }), []);
    });

    it("renders error pages instead of stack traces", async () => {
        for (const url of ["/nope", "/listings/not-an-id"]) {
            const page = await t.request(t.app).get(url).expect(404);
            assert.match(page.text, /Page not found/);
        }
        await t.request(t.app).get("/listings/000000000000000000000000").expect(302);
    });

    it("starts and hides Google sign-in without Google credentials", async () => {
        const page = await t.request(t.app).get("/login").expect(200);
        assert.doesNotMatch(page.text, /auth\/google/);
        await t.request(t.app).get("/auth/google").expect(404);
    });

    it("seeds mock data without touching real documents, and migrates old rows", async () => {
        const seedMock = require("../init/seedMock.js");
        const migrate = require("../scripts/migrate.js");
        const real = await t.models.Listing.countDocuments();
        await seedMock({ listings: 520, users: 110 });
        await seedMock({ listings: 520, users: 110 });
        assert.equal(await t.models.Listing.countDocuments(), real + 520);
        assert.equal(await t.models.User.countDocuments({ isMock: true }), 110);
        assert.equal(await t.models.User.countDocuments(), 112);

        await t.models.Listing.collection.updateOne({ _id: lake._id }, { $unset: { searchTerms: 1 } });
        assert.equal((await migrate()).backfilled, 1);
        assert.deepEqual(await titles({ q: "harbour" }), ["Harbour Loft"]);
    });
});
