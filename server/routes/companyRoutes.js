import express from "express";
import {
  changeApplicationStatus,
  changeJobVisibility,
  getCompanyData,
  getJobApplicants,
  getPostedJobs,
  loginCompany,
  postJob,
  registerCompany,
} from "../controllers/companyController.js";
import upload from "../config/multer.js";
import { protectCompany } from "../middlewares/authMiddleware.js";
const router = express.Router();

//Register a new company
router.post("/register", upload.single("image"), registerCompany);

//Comapny login
router.post("/login", loginCompany);

//Get company details
router.get("/getCompanyData", protectCompany, getCompanyData);

//post a new job
router.post("/postJob", protectCompany, postJob);

//Get applicants data for a particular job
router.get("/getJobApplicants", protectCompany, getJobApplicants);

//Get comapny posted jobs
router.get("/getPostedJobs", protectCompany, getPostedJobs);

//Change application status
router.post(
  "/changeApplicationStatus",
  protectCompany,
  changeApplicationStatus
);

//Change job visibility
router.post("/changeJobVisibility", protectCompany, changeJobVisibility);

export default router;
