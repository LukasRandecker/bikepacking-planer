const mongoose = require('mongoose');

/** Distance und Elevation kommen beim Speichern aus der GPX-Datei, damit der Feed nicht für jede Kachel GPX parsen muss. */
const tourSchema = new mongoose.Schema({
  Name: { type: String, required: true },
  StartDate: { type: Date, required: true },
  EndDate: { type: Date, required: true },
  Biketype: {
    type: String,
    enum: ['MTB', 'ROAD', 'GRAVEL'],
    required: true
  },
  Setupstyle: {
    type: String,
    enum: ['OUTDOOR', 'INDOOR', 'MIXED'],
    required: true
  },
  Type: {
    type: String,
    enum: ['BIKEPACKING', 'RACE'],
    required: true
  },
  Mode: {
    type: String,
    enum: ['SOLO', 'GROUP'],
    required: true
  },
  GPX_file: { type: String, required: false },

  Itemlist: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Itemlist',
    required: false,
    default: null
  },

  Owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false,
    default: null
  },
  Author: { type: String, required: false, default: '' },

  Description: { type: String, required: false, default: '' },
  Cover: { type: String, required: false, default: '' },

  // Aus der GPX-Datei, in km bzw. Höhenmetern.
  Distance: { type: Number, required: false, default: 0, min: 0 },
  Elevation: { type: Number, required: false, default: 0, min: 0 },

  // Nur öffentliche Touren erscheinen im Feed der Startseite.
  Public: { type: Boolean, required: false, default: false }
}, { timestamps: false });

// Der Feed sortiert zeitlich; ein Index darauf hält das billig.
tourSchema.index({ Public: 1, StartDate: -1 });

module.exports = mongoose.model('Tour', tourSchema);
