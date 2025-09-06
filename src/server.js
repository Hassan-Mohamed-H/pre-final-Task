const mongoose = require("mongoose");
const dotenv = require("dotenv").config();
const app = require("./app");
const PORT = process.env.PORT



mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log(" Connected to MongoDB");
    app.listen(PORT, () => {
      console.log(` Server running on port ${PORT}`)
      console.log(`http://localhost:${PORT}/`)
    });
  })
  .catch((err) => console.error(" DB Connection Error:", err));
