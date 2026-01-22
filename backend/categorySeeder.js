const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config(); // Load env vars

const Category = require("./models/Category");
const categories = require("./category.json"); // assuming you have this JSON

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    await Category.deleteMany(); // clear old
    await Category.insertMany(categories); // insert new
    console.log("✅ Categories inserted successfully");
    process.exit();
  } catch (error) {
    console.error("❌ Error seeding categories:", error);
    process.exit(1);
  }
}

seed();
