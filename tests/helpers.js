// runs the app on an in-memory mongo with outside services faked
Object.assign(process.env, {
    NODE_ENV: "test",
    SECRET: "test-secret",
    MAP_TOKEN: "pk.test",
    RAZORPAY_KEY_ID: "rzp_test_dummy",
    RAZORPAY_KEY_SECRET: "test-razorpay-secret",
    RAZORPAY_WEBHOOK_SECRET: "test-webhook-secret",
    EMAIL_USER: "",
    EMAIL_PASS: "",
    GOOGLE_CLIENT_ID: "",
    GOOGLE_CLIENT_SECRET: "",
    CLOUD_NAME: "test",
    CLOUD_API_KEY: "test",
    CLOUD_API_SECRET: "test",
    GEMINI_API_KEY: "test-key"
});

const crypto = require("crypto");
const { MongoMemoryServer } = require("mongodb-memory-server");
const request = require("supertest");

const reply = (value, finishReason = "STOP") => ({
    candidates: [{ finishReason, content: { parts: [{ text: typeof value === "string" ? value : JSON.stringify(value) }] } }]
});

const sign = (payload, secret) => crypto.createHmac("sha256", secret).update(payload).digest("hex");

async function startApp() {
    const server = await MongoMemoryServer.create();
    process.env.ATLASDB_URL = server.getUri("homequest_test");

    const app = require("../app.js");
    const mongoose = require("mongoose");
    await mongoose.connection.asPromise();
    const models = {
        User: require("../models/user.js"),
        Listing: require("../models/listing.js"),
        Booking: require("../models/booking.js"),
        BookedNight: require("../models/bookedNight.js"),
        Review: require("../models/review.js"),
        RateLimit: require("../models/rateLimit.js")
    };
    await Promise.all(Object.values(models).map(m => m.init()));

    const razorpay = require("../services/razorpay.js").client;
    const gateway = { orders: 0, refunds: [], failRefund: false };
    razorpay.orders.create = async () => ({ id: `order_${++gateway.orders}` });
    razorpay.payments.refund = async (paymentId, options) => {
        if (gateway.failRefund) throw new Error("gateway down");
        gateway.refunds.push({ paymentId, ...options });
        return { id: `rfnd_${gateway.refunds.length}` };
    };
    const geocoder = require("../services/geocoder.js");
    const places = { udaipur: [73.712, 24.585], mumbai: [72.877, 19.076] };
    geocoder.geocode = async query => {
        const name = query.split(",")[0].trim().toLowerCase();
        return places[name] ? { point: places[name], name: `${name}, India` } : null;
    };

    const ai = require("../services/gemini.js").api;
    ai.create = async () => { throw new Error("no fake answer set"); };
    ai.download = async () => ({ mimeType: "image/jpeg", data: "aGk=" });

    async function login(username) {
        await models.RateLimit.deleteMany({}); // every test user shares one IP
        const agent = request.agent(app);
        await agent.post("/signup").type("form")
            .send({ username, email: `${username}@example.com`, password: "pass-1234" })
            .expect(302);
        agent.user = await models.User.findOne({ username });
        return agent;
    }

    async function createListing(owner, overrides = {}) {
        return models.Listing.create({
            title: "Lake House", description: "By the water", price: 1000, weekendPrice: 1500,
            location: "Udaipur, Rajasthan", country: "India", category: "Farms", owner,
            geometry: { type: "Point", coordinates: places.udaipur }, ...overrides
        });
    }

    async function stop() {
        await app.sessionStore.close();
        await mongoose.disconnect();
        await server.stop();
    }

    return { app, request, models, gateway, ai, login, createListing, stop };
}

const day = offset => new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);

module.exports = { startApp, sign, day, reply };
