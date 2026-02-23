const Job = require("../models/Job");

const sampleJobs = [
  {
    title: "Full Stack Developer",
    company: "TechCorp Solutions",
    description:
      "Looking for an experienced full stack developer to build and maintain web applications using React, Node.js, and MongoDB. Experience with REST APIs, Git, and agile methodologies preferred.",
    keywords: [
      "javascript",
      "react",
      "node",
      "nodejs",
      "mongodb",
      "express",
      "html",
      "css",
      "api",
      "rest",
      "git",
      "fullstack",
      "web",
      "developer",
      "agile",
    ],
    location: "Bangalore, India",
    salary: "₹8,00,000 - ₹15,00,000",
    type: "Full-time",
  },
  {
    title: "Frontend Developer",
    company: "DesignHub Inc.",
    description:
      "Join our design team to create beautiful, responsive user interfaces. Proficiency in React, TypeScript, CSS, and Figma required. Knowledge of testing frameworks is a plus.",
    keywords: [
      "react",
      "typescript",
      "javascript",
      "css",
      "html",
      "figma",
      "frontend",
      "responsive",
      "ui",
      "ux",
      "design",
      "testing",
      "web",
      "component",
    ],
    location: "Mumbai, India",
    salary: "₹6,00,000 - ₹12,00,000",
    type: "Full-time",
  },
  {
    title: "Backend Engineer",
    company: "DataFlow Systems",
    description:
      "Seeking a backend engineer skilled in Python, Django, PostgreSQL, and Docker. Experience with microservices architecture, AWS, and CI/CD pipelines is ideal.",
    keywords: [
      "python",
      "django",
      "postgresql",
      "docker",
      "backend",
      "microservices",
      "aws",
      "api",
      "database",
      "sql",
      "linux",
      "cicd",
      "engineer",
    ],
    location: "Hyderabad, India",
    salary: "₹10,00,000 - ₹18,00,000",
    type: "Full-time",
  },
  {
    title: "Data Analyst Intern",
    company: "Insight Analytics",
    description:
      "Great opportunity for students and freshers interested in data analytics. Skills in Excel, SQL, Python, and data visualization tools like Tableau or Power BI are welcome.",
    keywords: [
      "data",
      "analytics",
      "python",
      "sql",
      "excel",
      "tableau",
      "powerbi",
      "visualization",
      "statistics",
      "intern",
      "analysis",
      "reporting",
      "nlp",
      "machine learning",
    ],
    location: "Remote",
    salary: "₹15,000 - ₹25,000/month",
    type: "Internship",
  },
  {
    title: "Mobile App Developer",
    company: "AppWorks Studio",
    description:
      "Build cross-platform mobile applications using React Native or Flutter. Experience with Firebase, REST APIs, and app store deployment required.",
    keywords: [
      "react",
      "native",
      "flutter",
      "mobile",
      "android",
      "ios",
      "firebase",
      "api",
      "javascript",
      "dart",
      "app",
      "developer",
      "cross-platform",
    ],
    location: "Pune, India",
    salary: "₹7,00,000 - ₹14,00,000",
    type: "Full-time",
  },
  {
    title: "DevOps Engineer",
    company: "CloudBridge Technologies",
    description:
      "Looking for a DevOps engineer with expertise in AWS, Docker, Kubernetes, Terraform, and CI/CD. Strong Linux and scripting skills needed.",
    keywords: [
      "devops",
      "aws",
      "docker",
      "kubernetes",
      "terraform",
      "cicd",
      "linux",
      "bash",
      "scripting",
      "cloud",
      "infrastructure",
      "automation",
      "jenkins",
      "engineer",
    ],
    location: "Chennai, India",
    salary: "₹12,00,000 - ₹22,00,000",
    type: "Full-time",
  },
  {
    title: "Machine Learning Engineer",
    company: "Innovative AI Labs",
    description:
      "Machine Learning Engineer role focusing on NLP, computer vision, and intelligent systems. Collaboratively engineered an automated waste management system using ultrasonic sensors and servo motors enabling touchless lid operation to improve hygiene. Research contributions include a published paper in Grenze International Journal of Engineering Technology (ISSN 2395-5295) on a hybrid evaluation approach combining automatic metrics with human feedback. Strong background in Python, OpenCV, and deep learning with multiple professional certifications.",
    keywords: [
      "machine learning",
      "nlp",
      "python",
      "opencv",
      "deep learning",
      "computer vision",
      "automated systems",
      "waste management",
      "ultrasonic sensors",
      "servo motor",
      "embedded systems",
      "research",
      "publication",
      "data visualization",
      "cloud computing",
      "algorithms",
      "certification",
      "deeplearning.ai",
      "microsoft",
      "nptel",
      "stanford",
      "hybrid",
      "collaborative",
      "evaluation",
      "human feedback",
    ],
    location: "Hybrid (India)",
    salary: "₹9,00,000 - ₹16,00,000",
    type: "Full-time",
  },
];

async function seedJobs() {
  try {
    const count = await Job.countDocuments();
    if (count === 0) {
      await Job.insertMany(sampleJobs);
      console.log("📋 Sample jobs seeded successfully");
    } else {
      console.log(`📋 ${count} jobs already exist, skipping seed`);
    }
  } catch (err) {
    console.error("Error seeding jobs:", err.message);
  }
}

module.exports = seedJobs;
