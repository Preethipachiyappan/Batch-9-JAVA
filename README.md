# Campus Resource Booking System

A modern, full-stack application for managing and booking campus resources (labs, halls, equipment) with multi-level user roles and a global calendar view.

## Key Features

- **Multi-Role Authentication**: Secure login system for Admin, Staff, and Students using JWT.
- **Resource Management**: Admins can create, update, and toggle the status of campus resources.
- **Flexible Booking**: Students and Staff can book resources for specific time slots.
- **Admin Approval Workflow**: Admins can approve or reject booking requests with reasons.
- **Global Calendar**: A visual representation of all booked slots to prevent scheduling conflicts.
- **User Management**: Admins can manage user accounts and deactivate them when necessary.
- **API Documentation**: Integrated Swagger UI for live API testing.

## 🛠️ Tech Stack

### Backend
- **Framework**: Spring Boot 3.2+
- **Database**: MySQL
- **Security**: Spring Security + JWT
- **API Docs**: SpringDoc OpenAPI (Swagger UI)
- **Data**: Spring Data JPA

### Frontend
- **Framework**: React.js (Vite)
- **Styling**: Vanilla CSS + Framer Motion for animations
- **Icons**: Lucide React
- **State Management**: React Context API
- **API Client**: Axios

## 🔄 Project Flow

### 1. User Journey
1. **Onboarding**: Users register and log in. Students/Staff are granted roles that allow them to browse resources.
2. **Booking**: Users select a resource and a date/time slot. The system checks for overlaps during the request.
3. **Tracking**: Users can view their booking status (Pending/Approved/Rejected) in the "My Bookings" section.

### 2. Admin Workflow
1. **Resource Setup**: Admins populate the system with labs, meeting rooms, etc.
2. **Review**: Admins monitor the "All Bookings" dashboard. They can approve requests to finalize the schedule or reject them with feedback.
3. **Control**: Admins have the power to activate/deactivate users and resources to maintain system integrity.

### 3. Data Integrity & Safety
- **Soft Deletion**: Users with existing records are encouraged to be "Deactivated" rather than deleted to preserve history.
- **Conflict Prevention**: Overlapping bookings are blocked at the database level.
- **Serialization Safety**: Sensitive data (passwords, internal security fields) is handled using `@JsonIgnore`.

## ⚙️ Setup & Installation

### Backend Setup
1. Navigate to the `backend` folder.
2. Ensure MySQL is running and create a database named `campus_booking`.
3. Update `src/main/resources/application.properties` with your MySQL credentials.
4. Run the application:
   ```bash
   mvn spring-boot:run
   ```
5. API Docs available at: `http://localhost:8081/swagger-ui/index.html`

### Frontend Setup
1. Navigate to the `frontend` folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Application available at: `http://localhost:5173` (or port identified in logs).

## 📊 Database Schema
The system uses three main entities:
- **User**: Identity and role management.
- **Resource**: Details of labs/halls available for booking.
- **Booking**: Junction table connecting users and resources with time slots and status.
