AI Course Recommender

An intelligent course recommendation system that analyzes user preferences and suggests the best online courses from top platforms like Udemy, Coursera, and freeCodeCamp.
Built with Node.js, Express, and React, it uses real-time web crawling and smart ranking algorithms to deliver personalized learning paths instantly.

🚀 Features

🔍 AI-powered course recommendation engine

🌐 Real-time web crawling from top learning platforms

📊 Smart ranking based on user goals, level, and learning style

⚙️ Built using Node.js, Express, Puppeteer, and Cheerio

🎨 React-based frontend with modern UI

🧩 Extensible architecture for future AI model integration

🛠️ Tech Stack

Frontend: React, Tailwind CSS
Backend: Node.js, Express.js
Web Crawling: Puppeteer, Cheerio
APIs: YouTube Data API
Others: Dotenv, Axios

💻 Setup Instructions
1. Clone the repository
git clone https://github.com/your-username/ai-course-recommender.git
cd ai-course-recommender

2. Install dependencies
npm install

3. Add your .env file
PORT=4000
YOUTUBE_API_KEY=your_youtube_api_key_here
USER_AGENT=Mozilla/5.0

4. Run the backend server
node index.js

5. Run the frontend (if separate React app)
npm start

📦 API Endpoint

POST /api/recommendations
Request body:

{
  "domain": "Web Development",
  "goal": "Job",
  "experience_level": "Beginner",
  "career_target": "Full Stack Developer"
}


Response:

{
  "status": "success",
  "recommendations": [
    {
      "title": "Full-Stack Web Development with React and Node.js",
      "platform": "Coursera",
      "price": "Free",
      "rating": 4.7
    }
  ]
}

🤝 Contributing

Want to contribute?

Fork this repo

Create a new branch (feature/your-feature)

Commit and push your changes

Open a pull request 🚀