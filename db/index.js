const mongoose = require("mongoose")

const getConnection = async () => {
    try {
        const connection = await mongoose.connect("mongodb://localhost:27017/referral_database")
        console.log(`\n MongoDB connected!!! DB HOST: ${connection}`)
    }
    catch(error) {
        console.log("MongoDB connection error: ", error);
        process.exit(1);
    }
}

module.exports = { getConnection }