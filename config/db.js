const  mongoose = require('mongoose')

const connectionString = process.env.dbConnection

mongoose.connect(connectionString).then(res=>{console.log("MongoDB Database Connected to BookStore Server")}).catch(error=>{console.log("connection Failed",error)})