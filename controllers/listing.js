const Listing = require("../models/listing");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });


const { listingSchema } = require("../schema.js");
const ExpressError = require("../utils/ExpressError.js");

module.exports.index = async (req, res) => {
  const allListings = await Listing.find({});
  res.render("listings/index.ejs", { allListings });
};

module.exports.renderNewForm = (req, res) => {
  res.render("listings/add.ejs");
};

// module.exports.showListing = async (req, res) => {
//   let { id } = req.params;

//   const listing = await Listing.findById(id)
//     .populate({
//       path: "reviews",
//       populate: {
//         path: "author",
//       },
//     })
//     .populate("owner");

//   console.log("GEOMETRY:", listing.geometry);
//   console.log("COORDINATES:", listing.geometry.coordinates);

//   if (!listing) {
//     req.flash("error", "listing does not exist");
//     return res.redirect("/listings");
//   }

//   res.render("listings/show", { listing });
// };

module.exports.showListing = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id)
    .populate({
      path: "reviews",
      populate: {
        path: "author",
      },
    })
    .populate("owner");
     console.log(listing.geometry)
  if (!listing) {
    req.flash("error", "listing does not exist");
    return res.redirect("/listings");
  }
  // console.log(listing);
  res.render("listings/show", { listing });
};

module.exports.createListing = async (req, res, next) => {


  let response = await geocodingClient
  .forwardGeocode({
    query: req.body.listing.location,
    limit: 1,
  })
  .send()
  


  let url = req.file.path;
  let filename = req.file.filename;
  console.log(url, "  ...  ", filename);
  let result = listingSchema.validate(req.body);

  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id;
  newListing.image = { url, filename };
  newListing.geometry = response.body.features[0].geometry;
  let saveListing = await newListing.save();
  req.flash("success", "new listing created!");
  res.redirect("/listings");
};

module.exports.editListing = async (req, res) => {
  let { id } = req.params;
  let listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "listing does not exist");
    return res.redirect("/listings");
  }

  let orignalImgUrl = listing.image.url;
  orignalImgUrl = orignalImgUrl.replace("/upload", "/upload/w_250");

  res.render("listings/edit.ejs", { listing, orignalImgUrl });
};

module.exports.updateListing = async (req, res) => {
  let { id } = req.params;

  let listing = await Listing.findByIdAndUpdate(
    id,
    { ...req.body.listing },
    { new: true }
  );

  if (req.file) {
    let url = req.file.path;
    let filename = req.file.filename;

    listing.image = { url, filename };
    await listing.save();
  }

  req.flash("success", "Listing updated!");
  res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
  let { id } = req.params;

  let deletedList = await Listing.findByIdAndDelete(id);
  req.flash("success", "listing deleted!");
  res.redirect("/listings");
};
