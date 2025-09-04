//Load Environment variables from .env
require("dotenv").config();
//Import express web frameWord
const express = require("express");
//Import Passport (authentication)
const passport = require("passport");
//Import express session
const session = require("express-session");

//Create an express application
const app = express();
app.use(session({
    secret: "secret",
    resave: false,
    saveUninitialized: true,
}));
//Initialize passport
app.use(passport.initialize());
//Tell Passport to use the session
app.use(passport.session());

var GoogleStrategy = require('passport-google-oauth20').Strategy;

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: "http://localhost:4000/auth/google/callback"
  },
  (accessToken, refreshToken, profile, done)=> {
    
    User.findOrCreate({ googleId: profile.id })
      return done(null, profile);
    }));

passport.serializeUser((user, done) => done(null, user));// Save user user to session
passport.deserializeUser((user, done) => done(null, user));//Read the user from session

app.get("/", (req, res) => {
    res.send("<a href='/auth/google'>Login With Google</a>");
});

app.get('/auh/google', 
    passport.authenticate('google', {scope: ['profile', 'email']}));

app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile'] }));

app.get('/auth/google/callback', 
  passport.authenticate('google', { failureRedirect: '/login' }),
  function(req, res) {
    // Successful authentication, redirect home.
    res.redirect('/profile');
});

app.get("/profile", (req, res) => {
    res.send(`Welcome ${req.user.displayName}`);
});

app.get("/logout", (req, res) => {
    req.logout(() => {
        res.redirect("/")});
});

//Server Listen
app.listen(4000, () => {
    console.log('Server is listening to 4000');
}); 
