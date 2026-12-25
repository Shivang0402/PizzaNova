const path = require("node:path");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("../models/userModel");
const { isValidEmail, isValidPhone, isStrongEnough, MAX_NAME_LENGTH } = require("../utils/validators");

require("dotenv").config({
  path: [path.resolve(__dirname, "../../.env"), path.resolve(__dirname, "../../../.env")],
  quiet: true,
});

async function seedUser() {
  const name = process.env.SEED_NAME?.trim() || "Test User";
  const email = process.env.SEED_EMAIL?.trim().toLowerCase() || "";
  const phone = process.env.SEED_PHONE?.trim() || "";
  const password = process.env.SEED_PASSWORD || "";
  if (!process.env.DB || !isValidEmail(email) || !isValidPhone(phone) ||
      !isStrongEnough(password) || Buffer.byteLength(password) > 72 ||
      name.length < 2 || name.length > MAX_NAME_LENGTH) {
    throw new Error("Check DB, SEED_EMAIL, SEED_PHONE (10 digits), SEED_PASSWORD (6+ characters, max 72 bytes) and optional SEED_NAME.");
  }

  await mongoose.connect(process.env.DB);
  const matches = await User.find({ $or: [{ email }, { phone }] }).limit(2);
  if (!matches.length) {
    await User.create({
      name, email, phone, password: await bcrypt.hash(password, 10),
      role: "user", isVerified: true,
    });
    return "Created verified customer.";
  }

  const [user] = matches;
  if (matches.length !== 1 || user.role !== "user" || user.email !== email ||
      user.phone !== phone || !(await bcrypt.compare(password, user.password))) {
    throw new Error("Email or phone conflicts with another account or the password differs. No changes made.");
  }
  if (user.isVerified) return "Customer already verified. No changes made.";
  const result = await User.updateOne(
    { _id: user._id, email, phone, role: "user", password: user.password, isVerified: false },
    { $set: { isVerified: true }, $unset: { verificationToken: 1, verificationTokenExpires: 1 } },
  );
  if (!result.modifiedCount) throw new Error("Account changed during verification. Check the record.");
  return "Verified existing customer.";
}

seedUser()
  .then(console.log)
  .finally(() => mongoose.disconnect())
  .catch((error) => {
    console.error(error.constructor === Error ? error.message : "Seed failed: " + error.name);
    process.exitCode = 1;
  });
