const express=require("express");
const router=express.Router();
const User=require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync");
const ExpressError = require("../utils/ExpressError.js");
const passport=require("passport");
const { saveRedirectUrl, isLoggedIn } = require("../middleware.js");

const userController=require("../controllers/users.js");
const limits=require("../services/rateLimit.js");

router.route("/signup")
    .get(userController.renderSignupForm)
    .post(limits.signup, wrapAsync(userController.signup));

router.route("/login")
    .get(userController.renderLoginForm)
    .post(limits.login, saveRedirectUrl,
        passport.authenticate("local",
        {failureRedirect:'/login',
        failureFlash:true}),
        userController.login);

const multer = require('multer');
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024, files: 1 } });

router.get("/logout",userController.logout);

router.get("/profile", isLoggedIn, wrapAsync(userController.renderProfile));
router.get("/profile/edit", isLoggedIn, wrapAsync(userController.renderEditProfileForm));
router.put("/profile", isLoggedIn, upload.single("avatar"), wrapAsync(userController.updateProfile));
router.post("/wishlist/:id", isLoggedIn, wrapAsync(userController.toggleWishlist));

router.use("/auth/google", (req, res, next) =>
    req.app.locals.googleEnabled ? next() : next(new ExpressError(404, "Google sign-in is not configured")));
router.get("/auth/google", userController.initiateGoogleAuth);
router.get("/auth/google/callback", userController.handleGoogleCallback);

module.exports=router;
