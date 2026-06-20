/**
 * API Module for Job Opportunities Portal
 * Fetches and transforms mock data from dummyjson.com
 */

const API_URL = 'https://dummyjson.com/users?limit=100';

/**
 * Mappings for consistent dummy data generation
 */
const COMPANIES = ['Google', 'Microsoft', 'Amazon', 'Infosys', 'TCS', 'Accenture'];
const LOCATIONS = ['Bangalore', 'Hyderabad', 'Chennai', 'Mumbai', 'Pune'];
const JOB_TYPES = ['Full Time', 'Part Time', 'Internship', 'Remote'];
const EXP_LEVELS = ['Entry Level', 'Mid-Level', 'Senior', 'Lead'];

const TECH_SKILLS = ['JavaScript', 'React', 'Node.js', 'CSS3', 'HTML5', 'Git', 'TypeScript', 'SQL', 'Docker', 'AWS'];
const DESIGN_SKILLS = ['Figma', 'UI/UX', 'Wireframing', 'Prototyping', 'CSS3', 'User Research'];
const BUSINESS_SKILLS = ['Project Management', 'Agile', 'Jira', 'Analytics', 'Excel', 'Communication'];
const MARKETING_SKILLS = ['SEO', 'Google Analytics', 'Content Strategy', 'Social Media', 'Copywriting'];

/**
 * Determines a list of skills based on job department/title
 * @param {string} department 
 * @param {string} title 
 * @param {number} id 
 * @returns {string[]}
 */
function determineSkills(department = '', title = '', id) {
  const dep = department.toLowerCase();
  const t = title.toLowerCase();

  if (
    dep.includes('eng') || 
    dep.includes('tech') || 
    dep.includes('dev') || 
    dep.includes('support') || 
    t.includes('developer') || 
    t.includes('engineer') || 
    t.includes('programmer')
  ) {
    return [
      TECH_SKILLS[id % TECH_SKILLS.length],
      TECH_SKILLS[(id + 3) % TECH_SKILLS.length],
      TECH_SKILLS[(id + 7) % TECH_SKILLS.length]
    ];
  } else if (dep.includes('design') || t.includes('design') || t.includes('ux') || t.includes('ui')) {
    return [
      DESIGN_SKILLS[id % DESIGN_SKILLS.length],
      DESIGN_SKILLS[(id + 2) % DESIGN_SKILLS.length],
      DESIGN_SKILLS[(id + 4) % DESIGN_SKILLS.length]
    ];
  } else if (dep.includes('market') || t.includes('market') || t.includes('seo') || t.includes('sales')) {
    return [
      MARKETING_SKILLS[id % MARKETING_SKILLS.length],
      MARKETING_SKILLS[(id + 2) % MARKETING_SKILLS.length],
      MARKETING_SKILLS[(id + 4) % MARKETING_SKILLS.length]
    ];
  } else {
    return [
      BUSINESS_SKILLS[id % BUSINESS_SKILLS.length],
      BUSINESS_SKILLS[(id + 2) % BUSINESS_SKILLS.length],
      BUSINESS_SKILLS[(id + 4) % BUSINESS_SKILLS.length]
    ];
  }
}

/**
 * Formats a salary range based on experience level
 * @param {string} expLevel 
 * @param {number} id 
 * @returns {string}
 */
function generateSalary(expLevel, id) {
  const baseModifier = (id % 5);
  switch (expLevel) {
    case 'Entry Level':
      return `₹${4 + baseModifier} - ₹${6 + baseModifier} LPA`;
    case 'Mid-Level':
      return `₹${8 + baseModifier * 2} - ₹${12 + baseModifier * 2} LPA`;
    case 'Senior':
      return `₹${15 + baseModifier * 3} - ₹${22 + baseModifier * 3} LPA`;
    case 'Lead':
      return `₹${25 + baseModifier * 4} - ₹${35 + baseModifier * 4} LPA`;
    default:
      return '₹6 - ₹10 LPA';
  }
}

/**
 * Fetch and transform user data into job postings
 * @returns {Promise<Object[]>}
 */
export async function fetchJobs() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    
    if (!data.users || !Array.isArray(data.users)) {
      throw new Error('Invalid data format received from API');
    }

    // Transform users into job opportunities
    return data.users.map((user, idx) => {
      // Deterministic assignment based on ID/index to ensure distribution for filters
      const company = COMPANIES[user.id % COMPANIES.length];
      const location = LOCATIONS[user.id % LOCATIONS.length];
      const jobType = JOB_TYPES[user.id % JOB_TYPES.length];
      const experienceLevel = EXP_LEVELS[user.id % EXP_LEVELS.length];
      const title = user.company?.title || 'Associate Specialist';
      const department = user.company?.department || 'Operations';
      const salary = generateSalary(experienceLevel, user.id);
      const skills = determineSkills(department, title, user.id);
      
      return {
        id: user.id,
        title: title,
        company: company,
        location: location,
        salary: salary,
        jobType: jobType,
        experienceLevel: experienceLevel,
        skills: skills,
        companyLogo: user.image || 'https://dummyjson.com/icon/johndoe/128',
        email: user.email,
        description: `Join ${company} as a ${title} in our ${department} department. We are looking for a motivated individual skilled in ${skills.join(', ')} to join our global team and drive innovation.`
      };
    });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    throw error;
  }
}
