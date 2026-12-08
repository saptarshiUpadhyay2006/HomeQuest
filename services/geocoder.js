const mbxGeoCoding = require("@mapbox/mapbox-sdk/services/geocoding");

const TIMEOUT_MS = 4000;
let client;

async function geocode(query) {
    let timer;
    try {
        client ||= mbxGeoCoding({ accessToken: process.env.MAP_TOKEN });
        const response = await Promise.race([
            client.forwardGeocode({ query, limit: 1 }).send(),
            new Promise((_, reject) => { timer = setTimeout(() => reject(new Error("Geocoding timed out")), TIMEOUT_MS); })
        ]);
        const feature = response.body.features[0];
        return feature ? { point: feature.geometry.coordinates, name: feature.place_name } : null;
    } catch (err) {
        console.error("Geocoding failed:", err.message);
        return null;
    } finally {
        clearTimeout(timer);
    }
}

module.exports = { geocode };
