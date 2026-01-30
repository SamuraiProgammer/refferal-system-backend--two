const express  = require("express")
const cors = require("cors")
const {getConnection} = require("./db/index.js")

const authRoutes = require("./routes/auth.route.js");

const {router} = require("./routes/referral.routes.js")

const app = express()

app.use(cors())
app.use(express.json({limit: "16kb"}))
app.use(express.urlencoded({extended:true, limit: "16kb"}))

getConnection()

app.use("/affiliate", router);
app.use("/api/auth", authRoutes);


const PORT = 8000

app.listen(PORT, console.log("Server is running on: http://localhost:", PORT))