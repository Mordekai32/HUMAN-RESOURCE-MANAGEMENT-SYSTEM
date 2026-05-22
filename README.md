📌 Human Resource Management System (HRMS)

A modern, full-stack Human Resource Management System designed for SmartTech Ltd to manage employees, attendance, leave, payroll, and internal communication in a centralized digital platform.

🚀 Project Overview

The HRMS is a web-based system built to automate and simplify human resource operations within an organization. It provides role-based access for Admin, HR Managers, and Employees, ensuring secure and efficient management of HR processes.

🎯 Key Features
👤 Authentication & Authorization
User registration and login
JWT-based authentication
Role-Based Access Control (RBAC)
Secure password hashing (bcrypt)
🧑‍💼 Employee Management
Add, update, delete employees
View employee profiles
Store employee personal and job information
Upload employee documents
🏢 Department Management
Create and manage departments
Assign employees to departments
⏱️ Attendance Management
Employee check-in / check-out
Daily attendance tracking
Late and absence monitoring
Attendance reports
📝 Leave Management
Apply for leave
Approve/reject leave requests
Track leave history
Multiple leave types (sick, annual, emergency, maternity)
💰 Payroll Management
Salary calculation
Tax and deduction handling
Generate payslips
Salary history tracking
💬 Communication System
Internal messaging
Notifications
Company announcements
📊 Reporting Module
Employee reports
Attendance reports
Payroll reports
Leave reports
🧱 Tech Stack
Frontend
React + Vite
Tailwind CSS v4
Axios
React Router DOM
Backend
Node.js
Express.js
All backend logic in server.js
Database
MongoDB (Database: SmartTech)
Mongoose ODM
Authentication
JSON Web Token (JWT)
bcrypt.js
🏗️ System Architecture
Frontend (React)
      ↓
REST API (Express / server.js)
      ↓
MongoDB Database (SmartTech)
👥 User Roles
🛠️ Administrator
Manage users and roles
Control system security
Full system access
👨‍💼 HR Manager
Manage employees and departments
Handle attendance and payroll
Approve leave requests
Generate reports
👤 Employee
View profile
Apply for leave
Check attendance
View salary/payslip
