const express = require("express");
const router = express.Router();
const Listing = require("../models/listing.js");
const wrapAsync = require("../utils/wrapAsync.js");

const { isLoggedIn, isOwner, validateListing } = require("../middleware.js");

// Index Route
router.get(
  "/",
  wrapAsync(async (req, res) => {
    const allListings = await Listing.find({});
    res.render("listings/index.ejs", { allListings });
  }),
);
// new route
router.get("/new", isLoggedIn, (req, res) => {
  res.render("listings/add.ejs");
});
// show route

router.get(
  "/:id",
  wrapAsync(async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id)
      .populate({
        path: "reviews",
        populate: {
          path: "author",
        },
      })
      .populate("owner");

    if (!listing) {
      req.flash("error", "listing does not exist");
      return res.redirect("/listings");
    }
    // console.log(listing);
    res.render("listings/show", { listing });
  }),
);

// add route

router.post(
  "/",
  validateListing,
  wrapAsync(async (req, res, next) => {
    let result = listingSchema.validate(req.body);
    if (result.error) {
      throw new ExpressError(400, result.error.message);
    }
    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    await newListing.save();
    req.flash("success", "new listing created!");
    res.redirect("/listings");
  }),
);

// edit route

router.get(
  "/:id/edit",
  isLoggedIn,
  isOwner,
  wrapAsync(async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);
    if (!listing) {
      req.flash("error", "listing does not exist");
      return res.redirect("/listings");
    }

    res.render("listings/edit.ejs", { listing });
  }),
);

// updatae route

router.put(
  "/:id",
  isLoggedIn,
  isOwner,
  validateListing,
  wrapAsync(async (req, res) => {
    let { id } = req.params;

    await Listing.findByIdAndUpdate(id, req.body.listing);

    req.flash("success", "Listing updated!");
    res.redirect(`/listings/${id}`);
  }),
);

// router.put(
//   "/:id",isLoggedIn,
//   validateListing,
//   wrapAsync(async (req, res) => {
//     let { id } = req.params;
//     let listing = await listing.findById(id);
//     if(!listing.owner._id.equals(currUser._id)){
//       req.flash("error", "you don't have permisson to edit");
//       res.redirect(`/listings/${id}`);

//     }

//     await Listing.findByIdAndUpdate(id, req.body.listing);
//     req.flash("success", "listing updated")

//     res.redirect(`/listings/${id}`);
//   }),
// );

// delete route
// to be change because redirect to alllisting not listing
router.delete(
  "/:id",
  isLoggedIn,
  isOwner,
  wrapAsync(async (req, res) => {
    let { id } = req.params;

    let deletedList = await Listing.findByIdAndDelete(id);
    req.flash("success", "listing deleted!");
    res.redirect("/listings");
  }),
);

module.exports = router;
