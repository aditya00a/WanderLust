const mongoose = require("mongoose");
const data = require("./data.js");
const Listing = require("../models/listing.js");

main()
  .then(() => {
    console.log("connected to db");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect("mongodb://127.0.0.1:27017/wonderlust");
}

const initDB = async()=>{
    const initData = require("./data.js");
    await Listing.deleteMany({});
    initData.data = initData.data.map((obj)=>({...obj, owner:"6a688c1cc859cc4b9448f795"}));
    await Listing.insertMany(initData.data);
    console.log("data was initialized");
}

initDB();