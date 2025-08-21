const express = require('express');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');
const session = require('express-session');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.json());
// Serve static files from the public directory
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: 'your-session-secret',  // In production, use environment variables
  resave: false,
  saveUninitialized: false,
  cookie: { 
    maxAge: 3600000, // 1 hour in milliseconds
    httpOnly: true
  }
}));

// Read users data
const getUsersData = () => {
  try {
    const usersPath = path.join(__dirname, 'models', 'users.json');
    const data = fs.readFileSync(usersPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading users data:', error);
    return { users: [] };
  }
};

// Write users data
const writeUsersData = (data) => {
  try {
    const usersPath = path.join(__dirname, 'models', 'users.json');
    fs.writeFileSync(usersPath, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('Error writing users data:', error);
    return false;
  }
};

// Register endpoint
app.post('/api/auth/register', async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;
    
    // Basic validation
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    
    // Read current users
    const data = getUsersData();
    
    // Check if user already exists
    const userExists = data.users.some(user => user.email === email);
    if (userExists) {
      return res.status(409).json({ message: 'User already exists' });
    }
    
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    // Create new user
    const newUser = {
      id: Date.now().toString(),
      firstName,
      lastName,
      email,
      password: hashedPassword,
      created: new Date().toISOString()
    };
    
    // Add user to data
    data.users.push(newUser);
    
    // Save updated data
    if (writeUsersData(data)) {
      // Create user session
      req.session.userId = newUser.id;
      
      return res.status(201).json({
        message: 'User registered successfully',
        user: {
          id: newUser.id,
          firstName,
          lastName,
          email
        }
      });
    } else {
      return res.status(500).json({ message: 'Error saving user data' });
    }
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// Login endpoint
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Basic validation
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    
    // Read users
    const data = getUsersData();
    
    // Find user
    const user = data.users.find(user => user.email === email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    // Compare password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    // Create user session
    req.session.userId = user.id;
    
    return res.status(200).json({
      message: 'Login successful',
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// Logout endpoint
app.post('/api/auth/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) {
      return res.status(500).json({ message: 'Error logging out' });
    }
    res.clearCookie('connect.sid');
    return res.status(200).json({ message: 'Logged out successfully' });
  });
});

// Protected route example
app.get('/api/auth/user', (req, res) => {
  try {
    // Check if user is logged in
    if (!req.session.userId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }
    
    // Read users
    const data = getUsersData();
    
    // Find user
    const user = data.users.find(user => user.id === req.session.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Return user info (without password)
    return res.status(200).json({
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Auth error:', error);
    res.status(401).json({ message: 'Authentication error' });
  }
});

// Authentication middleware for protected routes
const isAuthenticated = (req, res, next) => {
  if (req.session.userId) {
    return next();
  }
  res.redirect('/login.html');
};

// ROOT ROUTE - Redirect to index.html regardless of authentication status
app.get('/', (req, res) => {
  res.redirect('/index.html');
});

// Login page route
app.get('/login.html', (req, res) => {
  if (req.session.userId) {
    return res.redirect('/index.html');
  }
  res.sendFile(path.join(__dirname, 'public', 'html', 'login.html'));
});

// Signup page route
app.get('/sign_up.html', (req, res) => {
  if (req.session.userId) {
    return res.redirect('/index.html');
  }
  res.sendFile(path.join(__dirname, 'public', 'html', 'sign_up.html'));
});


// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  
  // Initialize users.json if it doesn't exist
  const usersPath = path.join(__dirname, 'models', 'users.json');
  if (!fs.existsSync(path.dirname(usersPath))) {
    fs.mkdirSync(path.dirname(usersPath), { recursive: true });
  }
  
  if (!fs.existsSync(usersPath)) {
    fs.writeFileSync(usersPath, JSON.stringify({ users: [] }, null, 2), 'utf8');
    console.log('Created empty users.json file');
  }
});