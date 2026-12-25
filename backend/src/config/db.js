const mongoose = require("mongoose");

const connectDb = async () => {
  try {
    if (!process.env.DB?.trim()) {
      throw new Error("Set DB in the environment, backend/.env or the repository root .env.");
    }
    await mongoose.connect(process.env.DB);
    console.log("Database connected successfully");
  } catch (error) {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  }
};

module.exports = connectDb;
