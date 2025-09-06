const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  ownerUsername: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

categorySchema.index({ ownerUsername: 1, name: 1 }, { unique: true });

const CategoryData = mongoose.model("Category", categorySchema);
module.exports = {CategoryData}
