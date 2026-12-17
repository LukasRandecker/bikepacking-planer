const mongoose = require('mongoose');

/** CATALOG ist der Grundkatalog, COMMUNITY ein für alle sichtbarer Beitrag, den nur `Owner` ändert, und PRIVATE eine persönliche Kopie aus /fork, die nur ihr Konto sieht. */

/** Herkünfte, die in Suche und Vorschlägen für jeden sichtbar sind. */
const SHARED_SOURCES = ['CATALOG', 'COMMUNITY'];

const itemSchema = new mongoose.Schema({
  Categorie: { type: String, required: true },
  IMG: { type: String, required: false, default: '' },
  Itemname: { type: String, required: true },

  Brand: { type: String, required: false, default: '', trim: true, maxlength: 60 },

  Link: { type: String, required: false, default: '' },
  Weight: { type: Number, required: false, default: 0, min: 0 },
  Price: { type: Number, required: false, default: 0, min: 0 },

  /** Herkunft aus der Quelle, nur für die Suche und nirgends angezeigt. */
  Section: { type: String, required: false, default: '' },

  /** Frei vergebene Suchbegriffe für selbst angelegte Items. */
  Keywords: { type: String, required: false, default: '', maxlength: 300 },

  Source: {
    type: String,
    enum: ['CATALOG', 'COMMUNITY', 'PRIVATE'],
    required: true,
    default: 'COMMUNITY'
  },
  Owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false,
    default: null
  }
}, { timestamps: false });

// Trägt die Katalogsuche im Picker.
itemSchema.index({ Source: 1, Categorie: 1 });
itemSchema.index({ Itemname: 1 });
itemSchema.index({ Brand: 1 });

module.exports = mongoose.model('Item', itemSchema);
module.exports.SHARED_SOURCES = SHARED_SOURCES;
