import Company from "../models/Company.js";
import bcrypt from "bcryptjs";
import { v2 as cloudinary } from "cloudinary";
import generateTokens from "../utils/generateTokens.js";
import Job from "../models/job.js";
import JobApplication from "../models/JobApplication.js";

// Register a new company
export const registerCompany = async (req, res) => {
  const { name, email, password } = req.body;
  const image = req.file;

  if (!name || !email || !password || !image) {
    return res.json({ success: false, message: "All fields are required" });
  }

  try {
    // Check if email already exists
    const existingCompany = await Company.findOne({ email });
    if (existingCompany) {
      return res.json({
        success: false,
        message: "Email already registered. Please log in instead.",
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Upload logo to Cloudinary
    const imageUpload = await cloudinary.uploader.upload(image.path);

    // Create company
    const company = await Company.create({
      name,
      email,
      password: hashedPassword,
      image: imageUpload.secure_url,
    });

    // Send response with token
    res.json({
      success: true,
      company: {
        _id: company._id,
        name: company.name,
        email: company.email,
        image: company.image,
      },
      token: generateTokens(company._id),
    });
  } catch (error) {
    console.error("Error during company registration:", error);

    // 🧩 Handle MongoDB duplicate email error explicitly
    if (error.code === 11000 && error.keyPattern?.email) {
      return res.json({
        success: false,
        message: "Email already registered. Please login instead.",
      });
    }

    res.json({ success: false, message: "Server error. Please try again." });
  }
};


//Company login
export const loginCompany = async (req, res) => {
  const { email, password } = req.body;

  try {
    const company = await Company.findOne({ email });

    if (!company) {
      return res.json({ success: false, message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, company.password);
    if (!isMatch) {
      return res.json({ success: false, message: "Invalid email or password" });
    }

    res.json({
      success: true,
      company: {
        _id: company._id,
        name: company.name,
        email: company.email,
        image: company.image,
      },
      token: generateTokens(company._id),
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

 
//Get company details
export const getCompanyData = async (req, res) => {
  try{
    const company = req.company
    res.json({success:true,company})
  }catch(error){
    res.json({success:false,message:error.message})
  }
};

//Post a new job
export const postJob = async (req, res) => {
  const {title,description,location,salary,level,category} = req.body
  const companyId = req.company._id
  
  try{
    const newJob = new Job({
        title,
        description,
        location,
        salary,
        companyId,
        date: Date.now(),
        level,
        category
    })
    await newJob.save()
    res.json({success:true,newJob})

}catch(error){
    res.json({success:false,message:error.message})
}
}

//Get Company job applicants
export const getJobApplicants = async (req, res) => {
  try{
    const companyId = req.company._id

    //Find job applications for jobs posted by this company
    const applications = await JobApplication.find({companyId})
    .populate('userId','name image resume')
    .populate('jobId','title locaton category level salary')
    .exec()
     return res.json({success:true,applications}) 
  }catch(error){
    res.json({success:false,message:error.message})
  }
};

//Get company posted jobs
// Get company posted jobs
export const getPostedJobs = async (req, res) => {
  try {
    const companyId = req.company._id;

    // Fetch jobs created by this company
    const jobs = await Job.find({ companyId }).sort({ createdAt: -1 });

    const jobsData = await Promise.all(jobs.map(async (job) => {
      const applicantsCount = await JobApplication.find({ jobId: job._id });
      return {...job.toObject(), applicants: applicantsCount.length };
    }));

    // Always return success: true, even if empty
    return res.json({
      success: true,
      jobData: jobsData, // ✅ frontend expects "jobData"
      message: jobs.length ? "Jobs fetched successfully" : "No jobs found",
    });
  } catch (error) {
    console.error("Error fetching company jobs:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


//Change job application status
export const changeApplicationStatus = async (req, res) => {
  try {
    const {id,status} = req.body
  //find job application by id and update status
  await JobApplication.findByIdAndUpdate({_id: id},{status})
  res.json({success:true,message:"Status updated successfully"})

  } catch (error) {
    res.json({success:false,message:error.message})  
  }
};  

//change job visibility
export const changeJobVisibility = async (req, res) => {
  try{
    const {id} = req.body
    const companyId = req.company._id
    const job = await Job.findById(id)

    if(companyId.toString() == job.companyId.toString()){
        job.visible = !job.visible  
    }
    await job.save()
    res.json({success:true,job})
         
  }catch(error){
    res.json({success:false,message:error.message})
  }
};
