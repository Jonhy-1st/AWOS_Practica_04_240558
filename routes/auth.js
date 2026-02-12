const router = require('express').Router();
const passport = require('passport');

// --- 1. ESTRATEGIAS ---
const FacebookStrategy = require('passport-facebook').Strategy;
const GitHubStrategy = require('passport-github2').Strategy;
const TwitchStrategy = require('passport-twitch-new').Strategy; // Cambiado de LinkedIn a Twitch
const TwitterStrategy = require('passport-twitter').Strategy;
const DiscordStrategy = require('passport-discord').Strategy;

// --- 2. CONFIGURACIÓN ---

// Twitch - Configuración
passport.use(new TwitchStrategy({
    clientID: process.env.TWITCH_CLIENT_ID,
    clientSecret: process.env.TWITCH_CLIENT_SECRET,
    callbackURL: process.env.TWITCH_CALLBACK_URL,
    scope: 'user_read' // Alcance básico para leer perfil
}, (accessToken, refreshToken, profile, done) => {
    try {
        // Normalizamos el perfil de Twitch
        const userProfile = {
            id: profile.id,
            displayName: profile.display_name,
            emails: [{ value: profile.email }],
            photos: [{ value: profile.profile_image_url }],
            provider: 'twitch'
        };
        return done(null, userProfile);
    } catch (e) {
        return done(e);
    }
}));

// Facebook
passport.use(new FacebookStrategy({
    clientID: process.env.FACEBOOK_APP_ID,
    clientSecret: process.env.FACEBOOK_APP_SECRET,
    callbackURL: process.env.FACEBOOK_CALLBACK_URL,
    profileFields: ['id', 'displayName', 'photos', 'email']
}, (at, rt, profile, done) => done(null, profile)));

// GitHub
passport.use(new GitHubStrategy({
    clientID: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    callbackURL: process.env.GITHUB_CALLBACK_URL
}, (at, rt, profile, done) => done(null, profile)));

// Twitter/X
passport.use(new TwitterStrategy({
    consumerKey: process.env.TWITTER_API_KEY,
    consumerSecret: process.env.TWITTER_API_SECRET,
    callbackURL: process.env.TWITTER_CALLBACK_URL
}, (t, ts, profile, done) => done(null, profile)));

// Discord
passport.use(new DiscordStrategy({
    clientID: process.env.DISCORD_CLIENT_ID,
    clientSecret: process.env.DISCORD_CLIENT_SECRET,
    callbackURL: process.env.DISCORD_CALLBACK_URL,
    scope: ['identify', 'email']
}, (at, rt, profile, done) => done(null, profile)));

// Serialización
passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((obj, done) => done(null, obj));

// --- 3. RUTAS ---

// Twitch Routes
router.get('/auth/twitch', passport.authenticate('twitch'));
router.get('/auth/twitch/callback', (req, res, next) => {
    passport.authenticate('twitch', (err, user) => {
        if (err) {
            console.log("💡 Info: Intento de Twitch fallido o caducado.");
            return res.redirect('/');
        }
        if (!user) return res.redirect('/');
        req.login(user, () => res.redirect('/profile'));
    })(req, res, next);
});

// Resto de Rutas Estándar
router.get('/auth/facebook', passport.authenticate('facebook', { scope: ['email'] }));
router.get('/auth/facebook/callback', passport.authenticate('facebook', { successRedirect: '/profile', failureRedirect: '/' }));

router.get('/auth/github', passport.authenticate('github', { scope: ['user:email'] }));
router.get('/auth/github/callback', passport.authenticate('github', { successRedirect: '/profile', failureRedirect: '/' }));

router.get('/auth/twitter', passport.authenticate('twitter'));
router.get('/auth/twitter/callback', passport.authenticate('twitter', { successRedirect: '/profile', failureRedirect: '/' }));

router.get('/auth/discord', passport.authenticate('discord'));
router.get('/auth/discord/callback', passport.authenticate('discord', { successRedirect: '/profile', failureRedirect: '/' }));

// Logout Limpio
router.get('/logout', (req, res, next) => {
    req.logout((err) => {
        if (err) return next(err);
        req.session.destroy(() => {
            res.clearCookie('connect.sid');
            res.redirect('/');
        });
    });
});

module.exports = router;