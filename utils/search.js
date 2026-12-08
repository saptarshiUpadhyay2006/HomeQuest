const CATEGORIES = ["Trending", "Rooms", "Iconic Cities", "Mountains", "Castles", "Amazing pools", "Camping", "Farms", "Arctic", "Domes", "Cruise"];
const AMENITIES = ["Wifi", "Pool", "AC", "Kitchen", "Parking", "Gym", "TV", "Workspace"];
const PAGE_SIZE = 24;
const EARTH_RADIUS_KM = 6378.1;
const SORTS = { price_asc: { finalPrice: 1, _id: 1 }, price_desc: { finalPrice: -1, _id: 1 } };

// drop punctuation so input can't act as a regex
function tokenize(text) {
    return String(text || "")
        .normalize("NFKD")
        .replace(/\p{M}/gu, "")
        .toLowerCase()
        .split(/[^\p{L}\p{N}]+/u)
        .filter(Boolean);
}

function parseFilters(params = {}) {
    const text = value => (typeof value === "string" ? value.trim().slice(0, 100) : "");
    const number = value => {
        const n = Number(text(value) || NaN);
        return Number.isFinite(n) && n >= 0 ? n : null;
    };
    const count = (value, max) => {
        const n = Math.floor(number(value) ?? 0);
        return n >= 1 ? Math.min(n, max) : null;
    };
    const amenities = [...new Set([].concat(params.amenities ?? []))].filter(a => AMENITIES.includes(a));
    const category = text(params.category);
    const sort = text(params.sort);
    return {
        q: text(params.q),
        category: CATEGORIES.includes(category) ? category : "",
        minPrice: number(params.minPrice),
        maxPrice: number(params.maxPrice),
        guests: count(params.guests, 30),
        bedrooms: count(params.bedrooms, 20),
        amenities,
        near: text(params.near),
        radius: Math.min(Math.max(number(params.radius) || 50, 1), 500),
        sort: Object.hasOwn(SORTS, sort) ? sort : "",
        page: Math.min(Math.max(Math.floor(number(params.page) || 1), 1), 1000)
    };
}

function buildQuery({ q, category, minPrice, maxPrice, guests, bedrooms, amenities }) {
    const query = {};
    if (category) query.category = category;
    if (guests) query.maxGuests = { $gte: guests };
    if (bedrooms) query.bedrooms = { $gte: bedrooms };
    if (amenities?.length) query.amenities = { $all: amenities };
    if (minPrice !== null || maxPrice !== null) {
        query.finalPrice = {};
        if (minPrice !== null) query.finalPrice.$gte = minPrice;
        if (maxPrice !== null) query.finalPrice.$lte = maxPrice;
    }
    if (q) {
        const words = tokenize(q).slice(0, 6);
        // anchored prefix can use the index
        if (words.length) query.$and = words.map(word => ({ searchTerms: new RegExp(`^${word}`) }));
        else query.searchTerms = { $in: [] };
    }
    return query;
}

function listingsUrl(filters, changes = {}) {
    const merged = { ...filters, page: 1, ...changes };
    const params = new URLSearchParams();
    for (const key of ["q", "category", "minPrice", "maxPrice", "guests", "bedrooms", "amenities", "near", "radius", "sort", "page"]) {
        const value = merged[key];
        if (value === null || value === "" || value === undefined) continue;
        if (key === "radius" && !merged.near) continue;
        if (key === "page" && value === 1) continue;
        for (const item of [].concat(value)) params.append(key, item);
    }
    const query = params.toString();
    return query ? `/listings?${query}` : "/listings";
}

// point is [lng, lat]
async function findListings(Listing, filters, point) {
    const query = buildQuery(filters);
    const skip = (filters.page - 1) * PAGE_SIZE;
    const sort = SORTS[filters.sort];
    const fields = { title: 1, price: 1, location: 1, country: 1, geometry: 1, maxGuests: 1, bedrooms: 1 };

    if (point) {
        const within = { $geoWithin: { $centerSphere: [point, filters.radius / EARTH_RADIUS_KM] } };
        const [listings, total] = await Promise.all([
            Listing.aggregate([
                {
                    $geoNear: {
                        near: { type: "Point", coordinates: point },
                        key: "geometry",
                        distanceField: "distanceMeters",
                        maxDistance: filters.radius * 1000,
                        spherical: true,
                        query
                    }
                },
                ...(sort ? [{ $sort: sort }] : []),
                { $skip: skip },
                { $limit: PAGE_SIZE },
                { $project: { ...fields, distanceMeters: 1, images: { $slice: [{ $ifNull: ["$images", []] }, 1] } } }
            ]),
            Listing.countDocuments({ ...query, geometry: within })
        ]);
        return { listings, total };
    }

    const [listings, total] = await Promise.all([
        Listing.find(query, { ...fields, images: { $slice: 1 } })
            .sort(sort || { _id: 1 })
            .skip(skip)
            .limit(PAGE_SIZE)
            .lean(),
        Listing.countDocuments(query)
    ]);
    return { listings, total };
}

module.exports = { CATEGORIES, AMENITIES, PAGE_SIZE, tokenize, parseFilters, buildQuery, listingsUrl, findListings };
