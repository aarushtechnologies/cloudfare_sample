// const mongoose = require("mongoose");

// const imageSchema = new mongoose.Schema({
//   url: { type: String, required: true },
//   createdAt: { type: Date, default: Date.now }
// });

// module.exports = mongoose.model("images", imageSchema);
const mongoose = require("mongoose");

const imageSchema = new mongoose.Schema({
  urls: {
    type: [String], // Array of image URLs
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Image", imageSchema);
