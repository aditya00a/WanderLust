const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");

router.get("/signup",(req,res)=>{
    res.render("users/signup.ejs");
})

router.post("/signup", wrapAsync(async(req,res)=>{
    try{

        let{username, email,password}= req.body;
        const newUser = new User({email, username});
        const registerdUser = await User.register(newUser, password);
        console.log(registerdUser);
        req.login(registerdUser, (err)=>{
            if(err){
                return next(err);
            }
            req.flash("success", "welcome to Wonderlust");
            res.redirect("/listings");
        })
    }catch(e) {
        
        req.flash("error", e.message);
        res.redirect("/signup");
    }

}));

router.get("/login", (req,res)=>{
    res.render("users/login");
});

router.post("/login", passport.authenticate("local", {
    failureRedirect: "/login",
    failureFlash: true,
}),
async(req,res)=>{
    req.flash("success","login sucessfull  ");
    res.redirect("/listings");
}
);

router.get("/logout", (req,res,next)=>{
    req.logout((err)=>{
        if(err){

            next(err);

        }
        req.flash("success","logged out sucessfully! ");
        res.redirect("/listings");
    })
})

module.exports = router;