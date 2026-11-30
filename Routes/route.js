
const express = require('express')
const authMiddleware = require('../middleware/authMiddleware')
const multerMiddleware = require('../middleware/multerMiddleware')
const userController = require('../controllers/userController')
const bookController = require('../controllers/bookController')
const adminMiddleware = require('../middleware/adminMiddleware')

const router = new express.Router()

// register
router.post('/register', userController.registerController)

// login
router.post('/login', userController.loginController)

// google-login
router.post('/google-login', userController.googleLoginController)

// USER SIDE

// edituser route - Authorised User route Specific middleware
router.put('/edit-user/:id', authMiddleware, multerMiddleware.single('profilePic'), userController.editUserController)

// add-books for the login users
router.post('/books', authMiddleware, multerMiddleware.array('uploadImages',3), bookController.addBookController)

// get books in home page
router.get('/home-books', bookController.getHomeBooksController)

// get books in home page
router.get('/all-books',authMiddleware, bookController.getBooksPageController)

// get user-books in profile page
router.get('/user-books',authMiddleware, bookController.userUploadController)

// get purchase-books in profile page
router.get('/bought-books',authMiddleware, bookController.userBoughtController)

// delete remove-books in profile page
router.delete('/books/:id',authMiddleware, bookController.removeUserBookController)

// view books in view page 
router.get('/books/:id',authMiddleware, bookController.viewUserBookController)

// buy books and make payment
router.put('/books/:id/buy',authMiddleware, bookController.booksPaymentController)

//books-ai
router.post('/books-ai',authMiddleware, bookController.generateBooksAIController)

// ADMIN SIDE

// editadmin route - Authorised Admin route Specific middleware
router.put('/profile/:id', adminMiddleware, multerMiddleware.single('profilePic'), userController.editUserController)

// view books in admin page 
router.get('/books-list', adminMiddleware, bookController.getAllBooksController)

// view users in admin page 
router.put('/status/:id', adminMiddleware, bookController.updateBookStatusController)

module.exports = router