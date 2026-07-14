const express = require('express')
const controller = require('../controllers/itemController')
const asyncHandler = require('../utils/asyncHandler')
const { verifyToken, onlyPemilik } = require('../middleware/authMiddleware')

const router = express.Router()
router.get('/owner/mine', verifyToken, onlyPemilik, asyncHandler(controller.getMyItems))
router.get('/', asyncHandler(controller.getItems))
router.get('/:id', asyncHandler(controller.getItemById))
router.post('/', verifyToken, onlyPemilik, asyncHandler(controller.createItem))
router.put('/:id', verifyToken, onlyPemilik, asyncHandler(controller.updateItem))
router.delete('/:id', verifyToken, onlyPemilik, asyncHandler(controller.deleteItem))
module.exports = router
