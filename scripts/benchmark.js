// search timings on a local db: npm run benchmark -- 50000
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const Listing = require("../models/listing.js");
const seedMock = require("../init/seedMock.js");
const { parseFilters, buildQuery, findListings } = require("../utils/search.js");

const SIZE = Number(process.argv[2]) || 500;
const RUNS = 200;

async function time(fn) {
    for (let i = 0; i < 10; i++) await fn();
    const times = [];
    for (let i = 0; i < RUNS; i++) {
        const start = process.hrtime.bigint();
        await fn();
        times.push(Number(process.hrtime.bigint() - start) / 1e6);
    }
    times.sort((a, b) => a - b);
    return { p50: times[Math.floor(RUNS * 0.5)].toFixed(1), p95: times[Math.floor(RUNS * 0.95)].toFixed(1) };
}

(async () => {
    const server = await MongoMemoryServer.create();
    await mongoose.connect(server.getUri());
    await Listing.init();
    await seedMock({ listings: SIZE, users: 120 });

    const regex = { $regex: "udaipur", $options: "i" };
    const oldQuery = { $or: [{ title: regex }, { location: regex }, { country: regex }] };
    const cases = [
        ["old: unindexed regex, all matches", () => Listing.collection.find(oldQuery).hint({ $natural: 1 }).toArray()],
        ["new: keyword page + count", () => findListings(Listing, parseFilters({ q: "udaipur" }))],
        ["new: category + price page + count", () => findListings(Listing, parseFilters({ category: "Farms", maxPrice: "4000" }))],
        ["new: within 25 km page + count", () => findListings(Listing, parseFilters({ near: "x", radius: "25" }), [73.712, 24.585])]
    ];

    console.log(`${SIZE} mock listings, ${RUNS} runs each`);
    const rows = {};
    for (const [name, fn] of cases) rows[name] = await time(fn);
    console.table(rows);

    const stages = plan => JSON.stringify(plan).match(/"stage":"[A-Z_0-9]+"/g)?.map(s => s.slice(9, -1)).join(" > ");
    const explain = await Listing.find(buildQuery(parseFilters({ q: "udaipur" }))).explain("executionStats");
    console.log("keyword plan:", stages(explain.queryPlanner.winningPlan),
        `| examined ${explain.executionStats.totalDocsExamined} to return ${explain.executionStats.nReturned}`);

    await mongoose.disconnect();
    await server.stop();
})();
