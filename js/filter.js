/**
 * Filter Module for Job Opportunities Portal
 * Handles search and multi-filtering logic.
 */

/**
 * Filter jobs based on active filter set
 * @param {Object[]} jobs - Array of job objects
 * @param {Object} filters - Active filter parameters
 * @param {string} filters.search - Search search query
 * @param {string} filters.location - Selected location ('all' or specific)
 * @param {string} filters.company - Selected company ('all' or specific)
 * @param {string} filters.jobType - Selected job type ('all' or specific)
 * @returns {Object[]} - Filtered list of jobs
 */
export function filterJobs(jobs, filters) {
  if (!jobs || !Array.isArray(jobs)) return [];
  
  return jobs.filter(job => {
    // 1. Search Input Matching (Title, Skills, Keywords, Company name)
    const searchQuery = (filters.search || '').trim().toLowerCase();
    
    let matchesSearch = true;
    if (searchQuery) {
      const titleMatch = job.title?.toLowerCase().includes(searchQuery);
      const companyMatch = job.company?.toLowerCase().includes(searchQuery);
      const skillsMatch = job.skills?.some(skill => skill.toLowerCase().includes(searchQuery));
      const descriptionMatch = job.description?.toLowerCase().includes(searchQuery);
      const locationMatch = job.location?.toLowerCase().includes(searchQuery);
      const jobTypeMatch = job.jobType?.toLowerCase().includes(searchQuery);
      const experienceMatch = job.experienceLevel?.toLowerCase().includes(searchQuery);

      matchesSearch = titleMatch || companyMatch || skillsMatch || descriptionMatch || locationMatch || jobTypeMatch || experienceMatch;
    }

    // 2. Location Filtering
    const matchesLocation = !filters.location || 
                            filters.location === 'all' || 
                            job.location?.toLowerCase() === filters.location.toLowerCase();

    // 3. Company Filtering
    const matchesCompany = !filters.company || 
                           filters.company === 'all' || 
                           job.company?.toLowerCase() === filters.company.toLowerCase();

    // 4. Job Type Filtering
    const matchesJobType = !filters.jobType || 
                           filters.jobType === 'all' || 
                           job.jobType?.toLowerCase() === filters.jobType.toLowerCase();

    return matchesSearch && matchesLocation && matchesCompany && matchesJobType;
  });
}

/**
 * Calculate count of jobs matching specific filter keys (for UI counts if needed)
 * @param {Object[]} jobs 
 * @param {string} key - e.g., 'location'
 * @param {string} value - e.g., 'Bangalore'
 * @returns {number}
 */
export function getFilteredCount(jobs, key, value) {
  if (!jobs) return 0;
  return jobs.filter(job => job[key]?.toLowerCase() === value.toLowerCase()).length;
}
