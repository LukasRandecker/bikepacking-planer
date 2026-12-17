const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 32
  },

  /** `select: false`, damit der bcrypt-Hash bei keiner Abfrage versehentlich mitkommt. */
  pw: {
    type: String,
    required: true,
    select: false
  },

  tours: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tour',
    required: false,
    default: []
  }],

  itemlists: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Itemlist',
    required: false,
    default: []
  }]
}, { timestamps: false });

// Zweiter Riegel: `pw` fällt auch beim Serialisieren nach JSON heraus.
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.pw;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('User', userSchema);
