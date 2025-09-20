const Category = require('../models/categoryModels');
const asyncHandler = require('../middlewares/asyncHandler');

const createCategory = asyncHandler(async (req, res) => {
  const { name } = req.body;

  if (!name) {
    return res.status(400).json({ 
      success: false,
      error: "Please enter a category name" 
    });
  }

  const existingCategory = await Category.findOne({ name });
  if (existingCategory) {
    return res.status(400).json({ 
      success: false,
      error: "Category already exists" 
    });
  }

  const newCategory = await Category.create({ name });
  
  res.status(201).json({
    success: true,
    data: newCategory
  });
});

const updateCategory = asyncHandler(async (req, res) => {
 try{
  const { name } = req.body;
  const { categoryId } = req.params;

    const category = await Category.findById(categoryId);

  if (!category) {
    return res.status(404).json({
      success: false,
      error: "Category not found"
    });
  }

  category.name = name;

  const updatedCategory = await category.save();
  res.status(200).json({
    success: true,
    data: updatedCategory
  });
 }catch(error){
  console.error(error);
  res.status(500).json({
    success: false,
    error: "Server Error"
  });
 }

})
const removeCategory = asyncHandler(async (req, res) => {
   const { categoryId } = req.params;

 try{
  const removed = await Category.findByIdAndDelete(categoryId);

  if (!removed) {
    return res.status(404).json({
      success: false,
      error: "Category not found"
    });
  }

  res.status(200).json({
    success: true,
    message: "Category removed successfully"
  });
 }catch(error){
   console.error(error);
  res.status(500).json({
    success: false,
    error: "Server Error"
  });
 }
});

const listCategories = asyncHandler(async (req, res) => {
  try {
    const categories = await Category.find({});
    res.status(200).json(categories);   // send array directly
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
});


const readCategory = asyncHandler(async (req, res) => {
  try{
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({
        success: false,
        error: "Category not found"
      });
    }
    res.status(200).json({
      success: true,
      data: category
    });
  }catch(error){
    console.error(error);
    res.status(500).json({
      success: false,
      error: "Server Error"
    });
  }
})


module.exports = {
  createCategory,
  updateCategory,
  removeCategory,
  listCategories,
  readCategory,
};