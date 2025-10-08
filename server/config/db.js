import mongoose from "mongoose";

//Database connection
const connectDB = async () => {
  mongoose.connection.on("connected", () =>
    console.log("MongoDB connected successfully")
  );
  await mongoose.connect(`${process.env.MONGODBURI}/job-portal`);
};
export default connectDB;
