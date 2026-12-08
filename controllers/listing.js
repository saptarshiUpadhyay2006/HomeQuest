const Listing=require("../models/listing");
const Booking=require("../models/booking");
const BookedNight=require("../models/bookedNight");
const nodemailer = require("nodemailer");
const geocoder = require("../services/geocoder.js");
const { parseFilters, listingsUrl, findListings, PAGE_SIZE } = require("../utils/search.js");
const { DAY_MS, toDateString, parseDate, validateStay } = require("../utils/stay.js");
const { hostStats, blockedRanges: toBlockedRanges, WINDOW_DAYS } = require("../utils/analytics.js");
const { escapeHtml } = require("../utils/html.js");
const reservations = require("../services/reservations.js");
const aiSearch = require("../services/aiSearch.js");
const aiFeatures = require("../services/aiFeatures.js");
const ExpressError = require("../utils/ExpressError.js");
const { cloudinary } = require("../cloudConfig.js");
const { reviewBlocker } = require("../services/reviews.js");

module.exports.renderNewForm=(req,res)=>{
    res.render("listings/new.ejs", { title: "Add Your Home | HomeQuest" })
};

async function checkListingText({ title, description }, files = []) {
    const problem = await aiFeatures.contentProblem("listing", `${title}\n${description}`);
    if (!problem) return;
    await Promise.allSettled(files.map(file => cloudinary.uploader.destroy(file.filename)));
    throw new ExpressError(400, problem);
}

module.exports.showListing=async(req,res)=>{
    let {id}=req.params;
    // username only, this page is public
    const listing=await Listing.findById(id)
    .populate({path:"reviews",
        populate:{
            path:"author",
            select:"username",
        }})
    .populate("owner", "username");
    if(!listing){
        req.flash("error","Listing you requested does not exist!");
        return res.redirect("/listings");
    }
    
    const now = new Date();
    const ownIds = req.user
        ? await Booking.find({ listing: id, user: req.user._id, paymentStatus: "pending" }).distinct("_id")
        : [];
    const [paid, held] = await Promise.all([
        Booking.find({ listing: id, paymentStatus: "paid", checkOut: { $gt: now } }, "checkIn checkOut"),
        BookedNight.find({
            listing: id,
            $or: [
                { booking: { $nin: ownIds }, expiresAt: { $gt: now } },
                { blocked: true, night: { $gte: new Date(now - DAY_MS) } }
            ]
        }, "night")
    ]);
    const bookedRanges = [
        // check-out day stays bookable
        ...paid.map(b => ({ from: toDateString(b.checkIn), to: toDateString(new Date(b.checkOut - DAY_MS)) })),
        ...held.map(h => toDateString(h.night))
    ];

    res.render("listings/show.ejs",{
        listing, 
        bookedRanges,
        reviewBlock: req.user ? await reviewBlocker(listing, req.user) : null,
        summary: listing.reviews.length < aiFeatures.MIN_REVIEWS ? null
            : { ...listing.toObject().reviewSummary, fresh: listing.reviewSummary?.basis === aiFeatures.summaryBasis(listing.reviews) },
        title: `${listing.title} | HomeQuest`,
        description: listing.description ? listing.description.substring(0, 160) : "Discover the most beautiful and unique stays around the world with HomeQuest. Book your perfect getaway today.",
        ogImage: listing.images && listing.images.length > 0 ? listing.images[0].url : (listing.image ? listing.image.url : "/logo.png")
    });
};

module.exports.createListing = async (req, res) => {
    const { location, country } = req.body.listing;
    const place = await geocoder.geocode(`${location}, ${country}`);
    if (!place) {
        req.flash("error", "We could not find that location on the map. Please check it and try again.");
        return res.redirect("/listings/new");
    }

    await checkListingText(req.body.listing, req.files);

    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.geometry = { type: "Point", coordinates: place.point };

    await newListing.save();
    req.flash("success", "New Listing Created!");
    res.redirect(`/listings/${newListing._id}`);
};

module.exports.renderEditForm=async (req,res)=>{
    let {id}=req.params;
    const listing=await Listing.findById(id);
    if(!listing){
        req.flash("error","Listing you requested does not exist!");
        return res.redirect("/listings");
    }
    let originalImageUrl=listing.images && listing.images.length > 0 ? listing.images[0].url : "";
    if (originalImageUrl) {
        originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250");
    }
    res.render("listings/edit.ejs",{
        listing,
        title: `Edit ${listing.title} | HomeQuest`
    });
};

module.exports.updateListing = async (req, res) => {
    let { id } = req.params;
    let { images, ...otherData } = req.body.listing;
    const listing = await Listing.findById(id);
    const moved = otherData.location !== listing.location || otherData.country !== listing.country;
    if (otherData.title !== listing.title || otherData.description !== listing.description) {
        await checkListingText(otherData, req.files);
    }

    // unchecked boxes aren't submitted
    listing.set({ ...otherData, amenities: otherData.amenities || [] });

    if (moved) {
        const place = await geocoder.geocode(`${listing.location}, ${listing.country}`);
        if (!place) {
            req.flash("error", "We could not find that location on the map. Nothing was changed.");
            return res.redirect(`/listings/${id}/edit`);
        }
        listing.geometry = { type: "Point", coordinates: place.point };
    }

    if (req.files && req.files.length > 0) {
        listing.images.push(...req.files.map(f => ({ url: f.path, filename: f.filename })));
    }
    // save() so searchTerms gets rebuilt
    await listing.save();
    req.flash("success", "Listing updated!");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
    const { id } = req.params;
    const now = new Date();
    const inUse = await Booking.exists({ listing: id, paymentStatus: "paid", checkOut: { $gt: now } })
        || await BookedNight.exists({ listing: id, expiresAt: { $gt: now } });
    if (inUse) {
        req.flash("error", "This listing has upcoming bookings or a payment in progress, so it cannot be deleted yet.");
        return res.redirect(`/listings/${id}`);
    }
    await Listing.findByIdAndDelete(id);
    await Promise.all([
        BookedNight.deleteMany({ listing: id }),
        Booking.updateMany({ listing: id, paymentStatus: { $in: ["pending", "failed"] } }, { paymentStatus: "cancelled" })
    ]);
    req.flash("success", "Listing Deleted!");
    res.redirect("/listings");
};

module.exports.aiSearch = async (req, res) => {
    const description = typeof req.body?.description === "string" ? req.body.description.trim().slice(0, 300) : "";
    if (!description || !aiSearch.enabled()) return res.redirect("/listings");

    const keywordSearch = reason => {
        req.flash("error", `${reason} Showing a keyword search instead.`);
        res.redirect(listingsUrl(parseFilters({ q: description })));
    };

    let result;
    try {
        result = await aiSearch.interpret(description);
    } catch (err) {
        console.error("AI search failed:", err.message);
        return keywordSearch("Smart search is unavailable right now.");
    }
    if (!result.understood) return keywordSearch("No search filters were found in that description.");

    const skipped = result.unsupported.length ? ` Not filtered on: ${result.unsupported.join(", ")}.` : "";
    req.flash("success", `Filters set from your description. Change them under Filters.${skipped}`);
    res.redirect(listingsUrl(result.filters));
};

module.exports.index = async (req, res) => {
    const filters = parseFilters(req.query);

    let place = null;
    let notice = "";
    if (filters.near) {
        place = await geocoder.geocode(filters.near);
        if (!place) notice = `Could not locate "${filters.near}", so the distance filter was not applied.`;
    }

    const { listings, total } = await findListings(Listing, filters, place?.point);

    res.render("listings/index.ejs", { 
        allListings: listings,
        total,
        totalPages: Math.ceil(total / PAGE_SIZE),
        filters,
        listingsUrl,
        nearName: place?.name || "",
        notice,
        searchQuery: filters.q,
        activeCategory: filters.category,
        minPrice: filters.minPrice ?? "",
        maxPrice: filters.maxPrice ?? "",
        title: "Discover Unique Stays | HomeQuest",
        description: "Explore the best vacation rentals, luxury homes, and unique stays with HomeQuest. Book your next adventure today."
    });
};

module.exports.renderDashboard = async (req, res) => {
    const listings = await Listing.find({ owner: req.user._id });
    const listingIds = listings.map(l => l._id);

    const [bookings, unavailable] = await Promise.all([
        Booking.find({ listing: { $in: listingIds } })
            .populate("listing")
            .populate("user", "username")
            .sort({ createdAt: -1 }),
        BookedNight.find({ listing: { $in: listingIds }, night: { $gte: new Date(Date.now() - (WINDOW_DAYS + 1) * DAY_MS) } }).lean()
    ]);

    const paidBookings = bookings.filter(b => b.paymentStatus === "paid");
    // GST isn't the host's money
    const totalEarnings = paidBookings.reduce((sum, b) => sum + b.totalPrice - (b.taxAmount || 0), 0);
    const totalBookings = paidBookings.length;

    const upcomingBookings = paidBookings
        .filter(b => b.checkOut >= new Date())
        .sort((a, b) => a.checkIn - b.checkIn);

    res.render("listings/dashboard.ejs", { 
        listings, 
        bookings, 
        totalEarnings, 
        totalBookings,
        upcomingBookings,
        stats: hostStats(listings, bookings, unavailable),
        blocks: toBlockedRanges(unavailable.filter(r => r.night >= new Date(Date.now() - DAY_MS))),
        title: "Host Dashboard | HomeQuest"
    });
};

const ownListing = req => Listing.findOne({ _id: String(req.body.listingId), owner: req.user._id }, "_id");

module.exports.blockDates = async (req, res) => {
    const listing = await ownListing(req);
    if (!listing) {
        req.flash("error", "You can only block dates on your own listing.");
    } else {
        try {
            const { checkIn, checkOut } = validateStay(req.body.from, req.body.to);
            if (await reservations.blockNights(listing._id, checkIn, checkOut)) {
                req.flash("success", "Those dates are now blocked.");
            } else {
                req.flash("error", "A guest has booked, or is paying for, some of those dates.");
            }
        } catch (err) {
            if (err.statusCode !== 400) throw err;
            req.flash("error", err.message);
        }
    }
    res.redirect("/listings/dashboard#calendar");
};

module.exports.unblockDates = async (req, res) => {
    const listing = await ownListing(req);
    const from = parseDate(req.body.from);
    const to = parseDate(req.body.to);
    if (listing && from && to) {
        await reservations.unblockNights(listing._id, from, to);
        req.flash("success", "Those dates are open for booking again.");
    } else {
        req.flash("error", "Could not reopen those dates.");
    }
    res.redirect("/listings/dashboard#calendar");
};

module.exports.sendInquiry = async (req, res) => {
    const { id } = req.params;
    const message = typeof req.body.message === "string" ? req.body.message.trim() : "";
    if (!message || message.length > 2000) {
        req.flash("error", "Please write a message of up to 2000 characters.");
        return res.redirect(`/listings/${id}`);
    }

    const listing = await Listing.findById(id).populate("owner");
    if (!listing) {
        req.flash("error", "Listing you requested does not exist!");
        return res.redirect("/listings");
    }

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        req.flash("error", "Nodemailer error: Email configuration missing on server.");
        return res.redirect(`/listings/${id}`);
    }

    const hostEmail = listing.owner.email;
    const guestUsername = escapeHtml(req.user.username);
    const guestEmail = escapeHtml(req.user.email);

    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });

    const mailOptions = {
        from: `"HomeQuest Stays" <${process.env.EMAIL_USER}>`,
        to: hostEmail,
        subject: `New Inquiry: ${listing.title} from ${req.user.username}`,
        html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 10px rgba(0,0,0,0.05);">
                <div style="background-color: #fe424d; padding: 20px; text-align: center; color: white;">
                    <h1 style="margin: 0; font-size: 22px; color: white;">New Stay Inquiry</h1>
                </div>
                <div style="padding: 20px;">
                    <p>Hi <strong>${escapeHtml(listing.owner.username)}</strong>,</p>
                    <p>You have received a new question about your listing, <strong>${escapeHtml(listing.title)}</strong>.</p>
                    
                    <div style="background-color: #f9f9f9; border-left: 4px solid #fe424d; padding: 15px; margin: 20px 0; border-radius: 4px;">
                        <h4 style="margin: 0 0 10px 0; color: #333;">Message from ${guestUsername}:</h4>
                        <p style="margin: 0; font-style: italic; color: #555;">"${escapeHtml(message)}"</p>
                    </div>
                    
                    <div style="background-color: #f1f1f1; padding: 12px; border-radius: 5px; font-size: 13px;">
                        <strong>Guest Contact Info:</strong><br>
                        Username: ${guestUsername}<br>
                        Email: <a href="mailto:${guestEmail}">${guestEmail}</a>
                    </div>
                    
                    <p style="margin-top: 20px;">Please reply directly to the guest's email to answer their questions.</p>
                    
                    <p style="margin-bottom: 0;">Warm regards,<br><strong>The HomeQuest Team</strong></p>
                </div>
            </div>
        `
    };

    await transporter.sendMail(mailOptions);

    req.flash("success", "Your inquiry has been sent to the host successfully!");
    res.redirect(`/listings/${id}`);
};


