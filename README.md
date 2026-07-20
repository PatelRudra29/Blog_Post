Name : Mobasshir Hoda
Enrollment No : IU2341230134


# BlogPost - PHP Backend with Authentication

A modern blogging platform with PHP backend authentication and MySQL database integration.

## Features

- User registration and login
- Session-based authentication
- MySQL database integration
- Responsive design
- AJAX-powered frontend

## Project Description

This application delivers a secure blogging experience that allows users to register, authenticate, and publish posts under tailored categories. Readers can browse categorized content, while authors manage their entries through protected workflows backed by session validation and form input safeguards.

## Folder Structure

```text
blog platform/
├── check_session.php
├── config.php
├── index.html
├── login.php
├── logout.php
├── README.md
├── register.php
├── script.js
├── styles.css
└── TODO.md
```

## Prerequisites

- XAMPP 
- Web browser
- phpMyAdmin (comes with XAMPP)

## Installation & Setup

### 1. Install XAMPP

Download and install XAMPP from [https://www.apachefriends.org/](https://www.apachefriends.org/)

### 2. Start XAMPP Services

1. Open XAMPP Control Panel
2. Start Apache and MySQL services

### 3. Create Database

1. Open your browser and go to `http://localhost/phpmyadmin`
2. Click "New" in the left sidebar
3. Database name: `blog_platform`
4. Collation: `utf8_general_ci`
5. Click "Create"

### 4. Create Users Table

In phpMyAdmin, select the `blog_platform` database and run this SQL query:

```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 5. Place Project Files

1. Copy all project files to `C:\xampp\htdocs\blog-platform\` (or your XAMPP htdocs directory)
2. Make sure the directory structure looks like this:
```
blog-platform/
├── index.html
├── script.js
├── styles.css
├── config.php
├── login.php
├── register.php
├── logout.php
└── README.md
```

### 6. Run the Project

1. Open your browser
2. Go to `http://localhost/blog-platform/`
3. The blog platform should load

## Usage

### Registration
1. Click the "Login" button in the navigation
2. Click "Sign up" link
3. Fill in your name, email, and password
4. Click "Create Account"

### Login
1. Click the "Login" button in the navigation
2. Enter your email and password
3. Click "Login"

### Logout
1. Click your user icon in the navigation
2. Click "Logout" in the sidebar

## API Endpoints

- `POST /login.php` - User login
- `POST /register.php` - User registration
- `POST /logout.php` - User logout

## Database Schema

### users table
- `id` - Primary key, auto increment
- `name` - User's full name
- `email` - User's email (unique)
- `password` - Hashed password
- `created_at` - Registration timestamp

## Security Features

- Password hashing using PHP's `password_hash()`
- Session-based authentication
- Input validation and sanitization
- SQL injection prevention with prepared statements

## Troubleshooting

### Database Connection Issues
- Make sure MySQL service is running in XAMPP
- Check database credentials in `config.php`
- Verify database name matches

### PHP Errors
- Check Apache error logs in XAMPP
- Ensure PHP files have correct permissions
- Make sure all required PHP extensions are enabled

### AJAX Requests Failing
- Check browser console for errors
- Verify file paths are correct
- Ensure CORS headers are set (already configured)

## Development

To modify the project:
- Frontend: Edit `index.html`, `script.js`, `styles.css`
- Backend: Edit PHP files (`config.php`, `login.php`, etc.)
- Database: Modify schema in phpMyAdmin

## Technologies Used

- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Backend:** PHP 7+
- **Database:** MySQL
- **Server:** Apache (via XAMPP)

