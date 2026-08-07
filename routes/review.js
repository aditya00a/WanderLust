const express = require("express");
const router = express.Router({mergeParams: true});

const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const Listing = require("../models/listing.js");
const Review = require("../models/review.js");
const{validateReview, isLoggedIn, isReviewAuthor} = require("../middleware.js")
const reviewController = require("../controllers/review.js");




// Reviews post route
router.post(
  "/",isLoggedIn,
  validateReview,
  wrapAsync(reviewController.postReview),
);

// review delete route

router.delete(
  "/:reviewId",isReviewAuthor,
  wrapAsync(reviewController.reviewDelete),
);

module.exports= router;