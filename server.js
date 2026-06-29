const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const SUBMISSIONS_FILE = path.join(__dirname, 'submissions.json');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Helper to load submissions
const getSubmissions = () => {
  try {
    if (fs.existsSync(SUBMISSIONS_FILE)) {
      const data = fs.readFileSync(SUBMISSIONS_FILE, 'utf8');
      return JSON.parse(data || '[]');
    }
  } catch (error) {
    console.error('Error reading submissions file:', error);
  }
  return [];
};

// Helper to save submissions
const saveSubmissions = (submissions) => {
  try {
    fs.writeFileSync(SUBMISSIONS_FILE, JSON.stringify(submissions, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('Error writing submissions file:', error);
    return false;
  }
};

// API Endpoint to receive contact form data
app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body;

  // Simple backend validation
  if (!name || !email || !message) {
    return res.status(400).json({
      success: false,
      message: 'All fields (name, email, message) are required.'
    });
  }

  // Basic email regex validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid email address.'
    });
  }

  // Create submission object
  const newSubmission = {
    id: Date.now().toString(),
    name: name.trim(),
    email: email.trim(),
    message: message.trim(),
    timestamp: new Date().toISOString()
  };

  // Get current and push new
  const submissions = getSubmissions();
  submissions.push(newSubmission);

  if (saveSubmissions(submissions)) {
    console.log(`[Contact Submission] Received message from ${name} (${email})`);
    return res.status(200).json({
      success: true,
      message: 'Thank you for contacting Ducati Showcase. Your message has been received!'
    });
  } else {
    return res.status(500).json({
      success: false,
      message: 'Internal server error saving submission. Please try again later.'
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
