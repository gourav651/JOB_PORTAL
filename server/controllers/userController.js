// import { use } from "react";
import Job from "../models/job.js";
import JobApplication from "../models/JobApplication.js";
import User from "../models/User.js";
import {v2 as cloudinary} from 'cloudinary';

//get user data
export const getUserData = async(req, res) => {

    const userId = req.auth().userId;
    try{
        const user = await User.findById(userId);

        if(!user){
            return res.json({success:false,message:"User not found"})
        }
        res.json({success:true,user})

    }catch(error){
        return res.json({success:false,message:error.message})
    }
}

//Apply for job
export const applyForJob = async(req, res) => {
    const {jobId} = req.body;
    const userId = req.auth().userId;
    try{
       const isAlreadyApplied = await JobApplication.findOne({ jobId, userId });
        if (isAlreadyApplied) {
            return res.status(400).json({ success: false, message: "You have already applied for this job" });
        }

        const jobData = await Job.findById(jobId);
        if(!jobData){
            return res.json({success:false,message:"Job not found"})
        }

        await JobApplication.create({
            companyId:jobData.companyId,
            userId,
            jobId,
            date:Date.now()
        })
        res.json({success:true,message:"Job applied successfully"})
    }catch(error){
        return res.json({success:false,message:error.message})
    }
}

//Getting all applied applications
export const getUserJobApplications = async(req, res) => {
    try {
        const userId = req.auth().userId;

        const applications = await JobApplication.find({userId })
        .populate('companyId','name email image')
        .populate('jobId','title description location category level salary')
        .exec();

        if(!applications){ 
            return res.json({success:false,message:"No applications found"})
        }
        res.json({success:true,applications})

    } catch (error) {
        return res.json({success:false,message:error.message})
    }
}

//Update user profile(resume)
export const updateUserResume = async (req, res) => {
  try {
    console.log("📂 Received update resume request");
    console.log("req.file:", req.file);
    console.log("req.auth:", req.auth);

    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file uploaded" });
    }

    const userId = req.auth.userId; // from Clerk
    if (!userId) {
      return res.status(400).json({ success: false, message: "User ID missing" });
    }

    const uploadResult = await cloudinary.v2.uploader.upload(req.file.path, {
      folder: "resumes",
      resource_type: "auto",
    });

    const user = await User.findByIdAndUpdate(
      userId,
      { resume: uploadResult.secure_url },
      { new: true, upsert: true }
    );

    res.json({ success: true, message: "Resume updated successfully", user });
  } catch (error) {
    console.error("❌ Error in updateUserResume:", error);
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};
