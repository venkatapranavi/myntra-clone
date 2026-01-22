const express = require("express");
const Product = require("../models/Product");
const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const categories = await Product.find();
    res.status(200).json(categories);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Something went wrong" });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
module.exports = router;

// Get recommended products
router.get('/:id/recommendations', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const recommendations = await Product.find({
      _id: { $ne: product._id }, // Exclude the current product
      $or: [
        { brand: product.brand },
        { name: { $regex: product.name.split(" ")[0], $options: "i" } },
        { description: { $regex: product.name.split(" ")[0], $options: "i" } },
      ],
    }).limit(10);

    res.json(recommendations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
