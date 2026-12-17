const express = require('express');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require("dotenv");
dotenv.config();

const initDatabaseConnection = require('./dbConnection.js');
const swaggerDocs = require("./swagger.js");

const { bikepackingUpload } = require('./GPX_Upload.js');
const { bikepackingImageUpload } = require('./IMG_Upload.js');

// Ohne Secret liesse sich jeder Token faelschen — lieber gar nicht starten.
if (!process.env.TOKEN_SECRET || process.env.TOKEN_SECRET.length < 16) {
    console.error("TOKEN_SECRET fehlt oder ist zu kurz (mindestens 16 Zeichen). Siehe Server/.env.");
    process.exit(1);
}

const app = express();

/** Erlaubte Herkunft aus `CORS_ORIGIN`, ohne die Variable die beiden lokalen Ports, damit dev und preview ohne Konfiguration laufen. */
const ALLOWED_ORIGINS = (process.env.CORS_ORIGIN || "http://localhost:5173,http://localhost:4173")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

app.use(cors({
    origin: (origin, cb) => {
        // Ohne Origin sind es Aufrufe ausserhalb des Browsers (curl, Swagger), die keine Freigabe brauchen.
        if (!origin || ALLOWED_ORIGINS.includes(origin)) return cb(null, true);
        cb(new Error("Origin not allowed"));
    },
    credentials: true
}));

/** `crossOriginResourcePolicy` und die Standard-CSP von helmet weichen, weil sie dem Frontend die Uploads und Swagger UI das Inline-Script verweigern wuerden. */
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            imgSrc: ["'self'", "data:"],
            scriptSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            objectSrc: ["'none'"],
            frameAncestors: ["'none'"],
            upgradeInsecureRequests: null
        }
    },
    crossOriginResourcePolicy: { policy: "cross-origin" },
    referrerPolicy: { policy: "no-referrer" }
}));

// Eigene CSP unter /docs, weil Swagger UI ein Inline-Script braucht, und sie greift, weil sie nach der obigen registriert ist.
app.use('/docs', helmet.contentSecurityPolicy({
    directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:"],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: null
    }
}));

// Das Limit deckelt JSON-Requests, Uploads laufen ueber multer mit eigenen Grenzen.
app.use(bodyParser.urlencoded({ extended: false, limit: '100kb' }));
app.use(bodyParser.json({ limit: '100kb' }));
app.use(cookieParser());

// Verraet nicht mehr, dass hier Express laeuft.
app.disable('x-powered-by');

app.use('/images', express.static(__dirname + '/images'));

app.use('/files/bikepacking', express.static(__dirname + '/files/bikepacking'));

initDatabaseConnection('bikepacking')
    .catch(err => console.error("MongoDB connection error:", err));

app.use('/bikepacking/tours', require('./routes/bikepacking/tours'));
app.use('/bikepacking/itemlists', require('./routes/bikepacking/itemlists'));
app.use('/bikepacking/items', require('./routes/bikepacking/items'));
app.use('/bikepacking/users', require('./routes/bikepacking/users'));

bikepackingUpload(app);
bikepackingImageUpload(app);

app.get('/', (req, res) => {
    res.send('Bikepacking API is running');
});

const port = process.env.PORT || 3030;
swaggerDocs(app, port);

/** Was es nicht gibt, antwortet als JSON statt als Express-HTML-Seite. */
app.use((req, res) => {
    res.status(404).json({ message: "Not found" });
});

/** Eigener Fehlerhandler, weil Express sonst eine HTML-Seite samt Stacktrace und Serverpfaden ausliefert. */
// eslint-disable-next-line no-unused-vars -- Express erkennt den Handler an vier Argumenten
app.use((err, req, res, next) => {
    const status = err.status || err.statusCode || 500;

    if (status >= 500) console.error(err);

    const message =
        err.message === "Origin not allowed"
            ? "Origin not allowed."
            : status === 413
                ? "That request is too large."
                : status < 500
                    ? err.message || "Bad request."
                    : "Something went wrong on the server.";

    if (res.headersSent) return next(err);
    res.status(status).json({ message });
});

app.listen(port, () => {
    console.log(`Server listening at http://localhost:${port}`);
});
