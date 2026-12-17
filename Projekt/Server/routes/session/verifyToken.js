const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
dotenv.config();

const COOKIE = 'token';

/** Nur aus dem httpOnly-Cookie, weil ein Token, den JavaScript setzen kann, auch gestohlen werden kann. */
function verifyToken(req, res, next) {
    const token = req.cookies?.[COOKIE];
    if (!token) {
        return res.status(401).json({ message: 'Log in to do that.' });
    }

    jwt.verify(token, process.env.TOKEN_SECRET, (err, decoded) => {
        if (err) {
            return res.status(401).json({ message: 'Your session has expired. Log in again.' });
        }
        // Ab hier ist `req.user.id` die einzige Quelle dafür, wer schreibt, nie eine Id aus Body oder Adresse.
        req.user = { id: decoded.id, username: decoded.username };
        next();
    });
}

/** Lässt auch Anfragen ohne Token durch, für Routen, die eingeloggt nur mehr zeigen. */
function optionalToken(req, res, next) {
    const token = req.cookies?.[COOKIE];
    if (!token) return next();

    jwt.verify(token, process.env.TOKEN_SECRET, (err, decoded) => {
        if (!err) req.user = { id: decoded.id, username: decoded.username };
        next();
    });
}

module.exports = verifyToken;
module.exports.optionalToken = optionalToken;
module.exports.COOKIE = COOKIE;
