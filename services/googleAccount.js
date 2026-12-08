const crypto = require("crypto");
const User = require("../models/user.js");

// never link by email alone, signup doesn't verify emails
async function resolveGoogleUser(currentUser, profile) {
    const owner = await User.findOne({ googleId: profile.id });

    if (currentUser) {
        if (owner && !owner._id.equals(currentUser._id)) {
            return { message: "That Google account is already connected to another user." };
        }
        currentUser.googleId = profile.id;
        await currentUser.save();
        return { user: currentUser };
    }

    if (owner) return { user: owner };

    const email = profile.emails?.[0];
    if (!email?.value || email.verified === false) {
        return { message: "Google did not share a verified email address." };
    }
    if (await User.exists({ email: email.value }).collation({ locale: "en", strength: 2 })) {
        return { message: "An account with this email already exists. Log in with your password, then connect Google from your profile." };
    }

    const name = String(profile.displayName || "guest").replace(/\s+/g, "").toLowerCase();
    const user = await User.create({
        googleId: profile.id,
        email: email.value,
        username: `${name}${crypto.randomInt(10000)}`
    });
    return { user };
}

module.exports = { resolveGoogleUser };
