const Category = require('../models/Category');
const Product = require('../models/Product');

const getCategories = async (req, res, next) => {
  try {
    const includeInactive = req.query.all === 'true';
    const filter = includeInactive ? {} : { isActive: true };
    const categories = await Category.find(filter).sort({ sortOrder: 1, name: 1 });
    const counts = await Product.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]);
    const countMap = counts.reduce((acc, item) => {
      acc[String(item._id)] = item.count;
      return acc;
    }, {});
    const data = categories.map((cat) => ({
      ...cat.toObject(),
      productCount: countMap[String(cat._id)] || 0,
    }));
    res.json({ categories: data });
  } catch (error) {
    next(error);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const { name, description, icon, sortOrder, isActive, image } = req.body;
    if (!name || !name.trim()) {
      res.status(400);
      throw new Error('Category name is required.');
    }
    const imagePath = req.file ? `/uploads/${req.file.filename}` : image || '';
    const category = await Category.create({
      name: name.trim(),
      description: description ? description.trim() : '',
      icon: icon || 'coffee',
      sortOrder: Number(sortOrder) || 0,
      isActive: isActive !== undefined ? String(isActive) !== 'false' : true,
      image: imagePath,
    });
    res.status(201).json({ category });
  } catch (error) {
    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      res.status(404);
      throw new Error('Category not found.');
    }
    const { name, description, icon, sortOrder, isActive, image } = req.body;
    if (name !== undefined) category.name = name.trim();
    if (description !== undefined) category.description = description.trim();
    if (icon !== undefined) category.icon = icon;
    if (sortOrder !== undefined) category.sortOrder = Number(sortOrder) || 0;
    if (isActive !== undefined) category.isActive = String(isActive) !== 'false';
    if (req.file) category.image = `/uploads/${req.file.filename}`;
    else if (image !== undefined) category.image = image;
    await category.save();
    res.json({ category });
  } catch (error) {
    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      res.status(404);
      throw new Error('Category not found.');
    }
    const productCount = await Product.countDocuments({ category: category._id });
    if (productCount > 0) {
      res.status(400);
      throw new Error(`Cannot delete "${category.name}" while ${productCount} product(s) belong to it.`);
    }
    await category.deleteOne();
    res.json({ message: 'Category deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
