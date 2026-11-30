const books = require('../model/bookModel')
const stripe = require('stripe')(process.env.STRIPE_SK);
const {GoogleGenerativeAI} = require('@google/generative-ai')

// addBookController
exports.addBookController = async (req, res) => {
    console.log("Inside add Books Controller")
    // get book details from req body
    const { title, author, pages, imageURL, price, discountPrice, abstract, publisher, isbn, language, category } = req.body;
    // this is a file which has multiple image file that's why
    const uploadImages = req.files.map(item => item.filename)
    // In authMiddleware.js file we have stored the usermail in req.payload 
    const sellerMail = req.payload
    console.log(title, author, pages, imageURL, price, discountPrice, abstract, publisher, isbn, language, category, uploadImages, sellerMail);

    try {
        const existingBook = await books.findOne({ title, sellerMail })
        if (existingBook) {
            // if book found-operation denied
            res.status(409).json("book already exist... operation failed")
        } else {
            // add Books to db
            const newBook = await books.create({
                title, author, pages, imageURL, price, discountPrice, abstract, publisher, isbn, language, category, uploadImages, sellerMail
            })
            res.status(201).json(newBook)
        }

    } catch (err) {
        res.status(405).json('error')
    }
}

// getHomeBooksController - It should be shown even the user is not logged in 
exports.getHomeBooksController = async (req, res) => {
    console.log("Inside Home books controller")
    const homeBooks = await books.find().sort({ _id: -1 }).limit(4)
    res.status(200).json(homeBooks)
}

// getBooksPageController - It should in books component where books are shown except for the loginned user
exports.getBooksPageController = async (req, res) => {
    console.log("Inside get BooksPage Controller")
    const loginUserMail = req.payload
    const searchKey = req.query.search
    const allBooks = await books.find({ sellerMail: { $ne: loginUserMail }, title: { $regex: searchKey, $options: 'i' } })
    res.status(200).json(allBooks)
}

// userUploadController - It should in profile component where books status of the logged in users books are shown
exports.userUploadController = async (req, res) => {
    console.log("Inside get BooksPage Controller")
    const loginUserMail = req.payload
    const uploadBooks = await books.find({ sellerMail: loginUserMail })
    res.status(200).json(uploadBooks)
}

// userBoughtController - It should in profile component where books status of the logged in users books are shown
exports.userBoughtController = async (req, res) => {
    console.log("Inside get BooksPage Controller")
    const loginUserMail = req.payload
    const userPurchase = await books.find({ buyerMail: loginUserMail })
    res.status(200).json(userPurchase)
}

// removeUserBookController - It should in profile component where books of the button should be deleted
exports.removeUserBookController = async (req, res) => {
    console.log("Inside get removeUserBook Controller")
    const loginUserMail = req.payload
    const { id } = req.params
    const removeBooks = await books.findByIdAndDelete({ _id: id })
    res.status(200).json(removeBooks)
}

// viewUserBookController - It should in book component where view book of the button should be showing the details of the book
exports.viewUserBookController = async (req, res) => {
    console.log("Inside get viewUserBookController Controller")
    const loginUserMail = req.payload
    const { id } = req.params
    const viewBook = await books.findById({ _id: id })
    res.status(200).json(viewBook)
}

// getAllBooksController - take all books from the books collection
exports.getAllBooksController = async (req, res) => {
    console.log("Inside getAllBooksController")
    const allBooks = await books.find()
    res.status(200).json(allBooks)
}

// updateBooksStatusController
exports.updateBookStatusController = async (req, res) => {
    console.log("Inside update BookStatus Controller")
    const { id } = req.params
    const updateBooks = await books.findById({ _id: id })
    updateBooks.status = 'approved'
    await updateBooks.save()
    res.status(200).json(updateBooks)
}

// bookPaymentController
exports.booksPaymentController = async (req, res) => {
    console.log("Inside Book Paymnet Controller")
    const buyerMail = req.payload
    const { id } = req.params
    const bookDetails = await books.findById({ _id: id })
    bookDetails.status = 'sold'
    bookDetails.buyerMail = buyerMail

    // checkout session
    const line_items = [{
        price_data: {
            currency: 'usd',
            product_data: {
                name: bookDetails.title,
                description: `${bookDetails.author}, ${bookDetails.publisher}`,
                images: bookDetails.uploadImages,
                metadata: {
                    title: bookDetails.title, author: bookDetails.author, price: bookDetails.discountPrice
                }
            },
            unit_amount: Math.round(bookDetails.discountPrice * 100)
        },
        quantity: 1
    }]

    const session = await stripe.checkout.sessions.create({
        success_url: 'https://book-store-iota-tan.vercel.app/payment-success',
        cancel_url: 'https://book-store-iota-tan.vercel.app/payment-failed',
        line_items,
        mode: 'payment',
        allowed_payment_method_types: ['card']
    });
    session.url && await bookDetails.save()
    res.status(200).json({checkOut:session.url})
}

// get books details using gemini api
exports.generateBooksAIController = async(req,res)=>{
    console.log("Inside generate BooksAI controller")
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_AI)
    const {title} = req.body

    const model = genAI.getGenerativeModel({
        model:"gemini-3.1-flash-lite"
    })

    const result = await model.generateContent(`give me a short abstract of the book ${title}`)
    // console.log(result.response)
    const reply = result.response
    res.status(200).json({
        success: true,
        user: title,
        // reply
        content: reply.candidates[0].content.parts[0].text
    })
}