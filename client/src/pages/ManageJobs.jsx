import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import moment from 'moment';
import Loading from '../components/Loading';

const ManageJobs = () => {
  const navigate = useNavigate();
  const { backendUrl, companyToken, } = useContext(AppContext);
  const [jobs, setJobs] = useState([false]);

  // Redirect unauthorized users
  useEffect(() => {
    if (!companyToken) {
      navigate('/recruiter-login'); // redirect to login instead of showing popup
    }
  }, [companyToken, navigate]);

  // Fetch jobs from backend
  const fetchCompanyJobs = async () => {
    if (!companyToken) return;

    try {
      const { data } = await axios.get(`${backendUrl}/api/company/getPostedJobs`, {
        headers: { token: companyToken },
      });

      if (data.success && Array.isArray(data.jobData)) {
        setJobs(data.jobData.reverse());
        console.log(data.jobData);
      } else {
        setJobs([]); // prevent undefined errors
        toast.error(data.message || 'No jobs found');
      }
    } catch (error) {
      setJobs([]);
      toast.error(error.message);
    }
  };

  //Function to change the visibility of jobs
  const toggleJobVisibility = async (id)=>{
    try {
      const {data} = await axios.post(`${backendUrl}/api/company/changeJobVisibility`,{id},{headers:{token:companyToken}});
      if(data.success){
        toast.success(data.message);
        fetchCompanyJobs();
      }else{
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  }


useEffect(() => {
  if (companyToken) {
    fetchCompanyJobs();
  }
}, [companyToken]);

  return jobs ? jobs.length === 0 ? (
  <div className='flex items-center justify-center h-[70vh]'>
    <p className='text-xl sm:text-2xl'>No jobs available or posted</p>
  </div>) : (
    <div className="container p-4 max-w-5xl">
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200 max=sm:text-sm">
          <thead>
            <tr>
              <th className="py-2 px-4 border-b text-left max-sm:hidden">#</th>
              <th className="py-2 px-4 border-b text-left">Job Title</th>
              <th className="py-2 px-4 border-b text-left max-sm:hidden">Date</th>
              <th className="py-2 px-4 border-b text-left max-sm:hidden">Location</th>
              <th className="py-2 px-4 border-b text-left">Applicants</th>
              <th className="py-2 px-4 border-b text-left">Visible</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job, index) => (
              <tr key={job._id || index} className="text-gray-700">
                <td className="py-2 px-4 border-b max-sm:hidden">{index + 1}</td>
                <td className="py-2 px-4 border-b">{job.title}</td>
                <td className="py-2 px-4 border-b max-sm:hidden">{moment(job.date).format('ll')}</td>
                <td className="py-2 px-4 border-b max-sm:hidden">{job.location}</td>
                <td className="py-2 px-4 border-b text-center">{job.applicants}</td>
                <td className="py-2 px-4 border-b">
                  <input onChange={()=>toggleJobVisibility(job._id)} className=" cursor-pointer scale-125 ml-4" type="checkbox" checked={job.visible} readOnly />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex justify-end">
        <button
          onClick={() => navigate('/dashboard/postJob')}
          className="bg-black text-white py-2 px-4 rounded cursor-pointer"
        >
          Add New Job
        </button>
      </div>
    </div>
  ): <Loading/>
};

export default ManageJobs;
