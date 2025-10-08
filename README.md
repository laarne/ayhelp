# AnyHelp Web - University Campus Task Hub

A modern web application for university students to connect, share tasks, and earn money on campus.

## 🚀 Features

- **User Authentication**: Secure login/signup with JWT tokens
- **Task Management**: Create, browse, and manage tasks with categories
- **Location-Based**: Find tasks near you on campus
- **Real-time Messaging**: Chat with other users
- **Payment Integration**: Secure payment processing (PayMongo ready)
- **Responsive Design**: Works on desktop and mobile devices
- **Modern UI**: Clean, university-themed interface

## 🛠 Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT (JSON Web Tokens)
- **Styling**: Custom CSS with modern design patterns
- **Icons**: Font Awesome
- **Fonts**: Google Fonts (Inter)

## 📋 Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## 🚀 Quick Start

### 1. Clone and Install

```bash
# Navigate to the project directory
cd anyhelp-web

# Install dependencies
npm install
```

### 2. Database Setup

```bash
# Create PostgreSQL database
createdb anyhelp

# Run the database schema
psql -d anyhelp -f database.sql
```

### 3. Environment Configuration

```bash
# Copy environment template
cp env.example .env

# Edit .env file with your configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=anyhelp
DB_USER=postgres
DB_PASSWORD=your_password_here
JWT_SECRET=your-super-secret-jwt-key-here
PORT=3000
```

### 4. Start the Application

```bash
# Start the server
npm start

# Or for development with auto-restart
npm run dev
```

### 5. Access the Application

- **Frontend**: Open `index.html` in your browser
- **API**: http://localhost:3000/api
- **Health Check**: http://localhost:3000/api/health

## 📁 Project Structure

```
anyhelp-web/
├── index.html          # Main HTML file
├── styles.css          # CSS styles
├── script.js           # Frontend JavaScript
├── server.js           # Backend API server
├── database.sql        # PostgreSQL schema
├── package.json        # Dependencies
├── env.example         # Environment variables template
└── README.md          # This file
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/user/profile` - Get user profile

### Tasks
- `GET /api/tasks` - Get all tasks (with filters)
- `GET /api/tasks/:id` - Get single task
- `POST /api/tasks` - Create new task
- `PATCH /api/tasks/:id/accept` - Accept task
- `PATCH /api/tasks/:id/complete` - Complete task
- `GET /api/tasks/nearby` - Get nearby tasks
- `GET /api/user/tasks` - Get user's tasks

### Messages
- `GET /api/messages/:userId` - Get conversation
- `POST /api/messages` - Send message

## 🎨 Features Overview

### Frontend Features
- **Responsive Design**: Mobile-first approach
- **Interactive UI**: Smooth animations and transitions
- **Task Filtering**: Filter by category, sort by various criteria
- **Modal Dialogs**: Clean login/signup/task creation forms
- **Real-time Updates**: Dynamic content updates
- **Search Functionality**: Search tasks by title/description

### Backend Features
- **RESTful API**: Clean, well-structured endpoints
- **Authentication**: JWT-based security
- **Database**: PostgreSQL with optimized queries
- **Location Services**: Nearby task finding
- **Error Handling**: Comprehensive error management
- **Security**: Password hashing, input validation

## 🔒 Security Features

- **Password Hashing**: bcrypt for secure password storage
- **JWT Tokens**: Secure authentication
- **Input Validation**: Server-side validation
- **SQL Injection Protection**: Parameterized queries
- **CORS Configuration**: Cross-origin request handling

## 📱 Mobile Responsiveness

The application is fully responsive and works great on:
- Desktop computers
- Tablets
- Mobile phones
- Various screen sizes

## 🚀 Deployment

### Local Development
```bash
npm run dev
```

### Production Deployment
```bash
npm start
```

### Environment Variables for Production
```env
NODE_ENV=production
DB_HOST=your-production-db-host
DB_PASSWORD=your-secure-password
JWT_SECRET=your-super-secure-jwt-secret
```

## 🧪 Testing

The application includes sample data for testing:

### Sample Users
- john.doe@university.edu
- maria.santos@university.edu
- alex.rodriguez@university.edu
- sarah.lee@university.edu

### Sample Tasks
- Academic help (Calculus homework)
- Errands (Grocery shopping)
- IT support (Laptop issues)
- Campus services (Event setup)

## 🔮 Future Enhancements

- [ ] Real-time messaging with WebSockets
- [ ] File upload for task attachments
- [ ] Push notifications
- [ ] Advanced search and filtering
- [ ] Rating and review system
- [ ] Payment integration (PayMongo)
- [ ] Email notifications
- [ ] Admin dashboard
- [ ] Analytics and reporting
- [ ] Multi-language support

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 📞 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

---

**AnyHelp Web** - Connecting university communities through task sharing and collaboration. 🎓✨
