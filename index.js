// import dotenv, express, cors
// loads .env file contents into process .env
require('dotenv').config()
const express = require('express')
const cors = require('cors')
const router = require('./Routes/route')
require('./config/db')

const bookServer = express()

// Use Cors
bookServer.use(cors())

// middleware that only parses json and only looks at requests where the Content-Type header matches the type option.
bookServer.use(express.json())

// Use Router
bookServer.use(router)

// static - This is a built-in middleware function in Express. It serves static files and is based on serve-static.
bookServer.use('/uploads', express.static('./uploads'))

// Port
const PORT = process.env.PORT

bookServer.listen(PORT,()=>{
    console.log(`book-server started running at PORT: ${PORT}`)
})

bookServer.get('/',(req,res)=>{
    res.status(200).send('<h1 style=color:blue>Book Server Started running successfully!!</h1>')
})

bookServer.post('/',(req,res)=>{
    res.status(200).send('post request')
})