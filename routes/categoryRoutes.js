const express = require("express");
const router= express.Router();
const { createCategory, updateCategory,removeCategory,listCategories, readCategory} = require("../controllers/categoryController");
const {authorizedAdmin, authenticate } = require("../middlewares/authMiddleware")

router.post("/", authenticate, authorizedAdmin, createCategory)
router.put("/:categoryId", authenticate, authorizedAdmin, updateCategory)
router.delete("/:categoryId", authenticate, authorizedAdmin, removeCategory)
router.get("/categories", authenticate, authorizedAdmin, listCategories);
router.get("/:id", authenticate, authorizedAdmin, readCategory);
module.exports = router;