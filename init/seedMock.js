// mock data: npm run seed:mock (add -- --allow-remote for hosted)
const mongoose = require("mongoose");
const path = require("path");
const Listing = require("../models/listing.js");
const User = require("../models/user.js");
const guardDb = require("../utils/guardDb.js");
const { CATEGORIES, AMENITIES } = require("../utils/search.js");
const { data: samples } = require("./data.js");

// [city, state, lng, lat]
const CITIES = [
    ["Mumbai", "Maharashtra", 72.877, 19.076], ["Pune", "Maharashtra", 73.857, 18.52],
    ["Lonavala", "Maharashtra", 73.406, 18.751], ["Bengaluru", "Karnataka", 77.594, 12.972],
    ["Mysuru", "Karnataka", 76.639, 12.296], ["Hampi", "Karnataka", 76.46, 15.335],
    ["Chennai", "Tamil Nadu", 80.27, 13.083], ["Ooty", "Tamil Nadu", 76.695, 11.41],
    ["Hyderabad", "Telangana", 78.486, 17.385], ["Kochi", "Kerala", 76.267, 9.931],
    ["Munnar", "Kerala", 77.06, 10.089], ["Alleppey", "Kerala", 76.339, 9.498],
    ["Panaji", "Goa", 73.828, 15.499], ["Anjuna", "Goa", 73.743, 15.582],
    ["New Delhi", "Delhi", 77.209, 28.614], ["Jaipur", "Rajasthan", 75.787, 26.912],
    ["Udaipur", "Rajasthan", 73.712, 24.585], ["Jaisalmer", "Rajasthan", 70.908, 26.915],
    ["Agra", "Uttar Pradesh", 78.008, 27.177], ["Varanasi", "Uttar Pradesh", 82.973, 25.318],
    ["Ayodhya", "Uttar Pradesh", 82.194, 26.795], ["Shimla", "Himachal Pradesh", 77.173, 31.105],
    ["Manali", "Himachal Pradesh", 77.189, 32.243], ["Rishikesh", "Uttarakhand", 78.268, 30.087],
    ["Nainital", "Uttarakhand", 79.455, 29.38], ["Leh", "Ladakh", 77.577, 34.153],
    ["Kolkata", "West Bengal", 88.364, 22.573], ["Darjeeling", "West Bengal", 88.263, 27.036],
    ["Gangtok", "Sikkim", 88.612, 27.331], ["Shillong", "Meghalaya", 91.893, 25.578],
    ["Indore", "Madhya Pradesh", 75.857, 22.72], ["Pondicherry", "Puducherry", 79.808, 11.942]
];
const STYLES = ["Sunny", "Quiet", "Garden", "Hillside", "Lakeview", "Heritage", "Modern", "Cosy", "Courtyard", "Riverside"];
const TYPES = ["Studio", "Apartment", "Cottage", "Villa", "Homestay", "Loft", "Cabin", "Bungalow"];

// seeded so every run gives the same data
function random(seed) {
    return () => {
        seed = (seed + 0x6D2B79F5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

async function seedMock({ listings = 500, users = 120 } = {}) {
    const next = random(42);
    const pick = list => list[Math.floor(next() * list.length)];

    await Promise.all([Listing.deleteMany({ isMock: true }), User.deleteMany({ isMock: true })]);

    // no password, so nobody can log in as these
    const demoUsers = await User.insertMany(Array.from({ length: users }, (_, i) => {
        const id = String(i + 1).padStart(3, "0");
        return { username: `demo_user_${id}`, email: `demo_user_${id}@example.com`, isMock: true };
    }));
    const hosts = demoUsers.slice(0, Math.max(1, Math.floor(users / 4)));

    const docs = Array.from({ length: listings }, () => {
        const [city, state, lng, lat] = pick(CITIES);
        const type = pick(TYPES);
        const price = 800 + Math.floor(next() * 93) * 100;
        const amenities = AMENITIES.filter(() => next() < 0.4);
        const bedrooms = type === "Studio" ? 0 : 1 + Math.floor(next() * 4);
        return {
            title: `${pick(STYLES)} ${type} in ${city}`,
            description: `Sample listing generated for demonstration: ${type.toLowerCase()} in ${city}, ${state}.`,
            images: pick(samples).images,
            price,
            weekendPrice: Math.round((price * 1.2) / 100) * 100,
            location: `${city}, ${state}`,
            country: "India",
            category: pick(CATEGORIES),
            amenities,
            bedrooms,
            maxGuests: Math.max(2, bedrooms * 2),
            owner: pick(hosts)._id,
            geometry: { type: "Point", coordinates: [lng + (next() - 0.5) * 0.12, lat + (next() - 0.5) * 0.12] },
            isMock: true
        };
    });
    for (let i = 0; i < docs.length; i += 1000) await Listing.insertMany(docs.slice(i, i + 1000));
    return { listings: docs.length, users: demoUsers.length };
}

module.exports = seedMock;

if (require.main === module) {
    require("dotenv").config({ path: path.join(__dirname, "../.env"), quiet: true });
    (async () => {
        guardDb(process.env.ATLASDB_URL);
        await mongoose.connect(process.env.ATLASDB_URL);
        await Promise.all([Listing.init(), User.init()]);
        console.log("Seeded mock data:", await seedMock());
        await mongoose.disconnect();
    })().catch(err => {
        console.error(err.message);
        process.exit(1);
    });
}
