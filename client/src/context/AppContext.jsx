import React, { createContext, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import {useAuth,useUser} from "@clerk/clerk-react";


export const AppContext = createContext();

export const AppContextProvider = ({ children }) => {
  const backendUrl = import.meta.env.VITE_BACKEND_URL;

 const { user } = useUser();
const { getToken } = useAuth();


  // Search & filter
  const [searchFilter, setSearchFilter] = useState({ title: "", location: "" });
  const [isSearched, setIsSearched] = useState(false);

  // Jobs state
  const [jobs, setJobs] = useState([]);

  // Recruiter login modal
  const [showRecruiterLogin, setShowRecruiterLogin] = useState(false);

  // Company authentication
  const [companyToken, setCompanyToken] = useState(() => localStorage.getItem("companyToken") || null);
  const [companyData, setCompanyData] = useState(null);

  const [userData, setUserData] = useState(null);
  const [userApplications, setUserApplications] = useState([]);

  console.log("Fetching jobs from API...", backendUrl);

  // Fetch all jobs
  const fetchCompanyJobs = async () => {
  try {
    console.log("Calling API:", `${backendUrl}/api/jobs/getAllJobs`);
    const { data } = await axios.get(`${backendUrl}/api/jobs/getAllJobs`);
    console.log("API response:", data);
    if (data.success && Array.isArray(data.jobs)) {
      setJobs(data.jobs.reverse());
    } else {
      setJobs([]);
      toast.error(data.message || "No jobs found");
    }
  } catch (error) {
    console.error("Axios error:", error);
    setJobs([]);
    toast.error(error.message);
  }
};


  // Fetch company data (optional)
  const fetchCompanyData = async () => {
    if (!companyToken) return;

    try {
      const { data } = await axios.get(`${backendUrl}/api/company/getCompanyData`, {
        headers: { token: companyToken },
      });

      if (data.success) setCompanyData(data.company);
      else toast.error(data.message);
    } catch (error) {
      toast.error(error.message);
    }
  };

  //Funcion to fetch user data
 const fetchUserData = async () => {
  try {
    const token = await getToken();
    const { data } = await axios.get(`${backendUrl}/api/users/user`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (data.success) {
      setUserData(data.user);
    } else {
      toast.error(data.message);
    }
  } catch (error) {
    toast.error(error.message);
  }
};

  //Function to fetch user's applied applications data
  const fetchUserApplications = async ()=>{
    try {
      const token = await getToken();

      const { data } = await axios.get(`${backendUrl}/api/users/user-applications`,
        {headers: {Authorization : `Bearer ${token}`}}
      )
      if(data.success){
        setUserApplications(data.applications)
      }else{
          toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }


  // Load token on mount
  useEffect(() => {
    const storedToken = localStorage.getItem("companyToken");
    if (storedToken) setCompanyToken(storedToken);
  }, []);

  // Fetch data when token changes
  useEffect(() => {
    fetchCompanyJobs();
    if (companyToken) fetchCompanyData();
  }, [companyToken]);


  useEffect(() => {
    if(user){
      fetchUserData()
      fetchUserApplications()
    }
  },[user]);

  return (
    <AppContext.Provider
      value={{
        searchFilter,
        setSearchFilter,
        isSearched,
        setIsSearched,
        jobs,
        setJobs,
        showRecruiterLogin,
        setShowRecruiterLogin,
        companyToken,
        setCompanyToken,
        companyData,
        setCompanyData,
        backendUrl,
        userData,
        setUserData,
        userApplications,
        setUserApplications,
        fetchUserData,
        fetchUserApplications,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};