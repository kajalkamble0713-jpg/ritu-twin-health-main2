# Ritu Twin Health Backend

This is the backend server for the Ritu Twin Health application.

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (running locally on port 27017)

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the backend directory with:
```
MONGODB_URI=mongodb://localhost:27017/ritu-health
JWT_SECRET=your_jwt_secret_key_change_this
PORT=5000
NODE_ENV=development
```

## Running the Backend

### Development (with auto-reload):
```bash
npm run dev
```

### Production:
```bash
npm start
```

The backend will run on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create a new user account
- `POST /api/auth/login` - Login user

### Patients
- `GET /api/patients?userId={userId}` - Get all patients for a user
- `POST /api/patients` - Add a new patient
- `PUT /api/patients/:id` - Update patient details
- `DELETE /api/patients/:id` - Delete a patient

## Database Schema

### User
```
{
  name: String,
  email: String (unique),
  password: String (hashed),
  createdAt: Date,
  updatedAt: Date
}
```

### Patient
```
{
  userId: ObjectId (ref: User),
  patientName: String,
  age: Number,
  symptoms: String,
  doshaType: String (enum: Vata, Pitta, Kapha, Mixed),
  analysis: String,
  createdAt: Date,
  updatedAt: Date
}
```

## Next Steps

1. **Connect MongoDB**: Download and run MongoDB Community Edition
2. **Install dependencies**: Run `npm install` in the backend directory
3. **Start backend**: Run `npm run dev`
4. **Test login**: Use demo credentials or create a new account

Demo credentials (if using test database):
- Email: demo@example.com
- Password: demo123
