require("dotenv").config(); // 👈 Load environment variables

const mongoose = require("mongoose");
const Product = require("./models/Product");
const products = require("./product.json");

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI); // 👈 Use env variable
    await Product.deleteMany();
    await Product.insertMany(products);
    console.log("✅ Products inserted successfully");
    process.exit();
  } catch (error) {
    console.error("❌ Error seeding data:", error);
    process.exit(1);
  }
}

seed();
