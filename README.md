# Multi-Vendor Marketplace Platform

A full-stack, feature-rich multi-vendor marketplace built with the MERN stack (MongoDB, Express, React, Node.js). This platform allows vendors to register, manage their shops, and track customer credit (Khata Book), while providing customers with a seamless shopping experience.

## 🚀 Key Features

*   **Authentication & Security**: Secure user registration with Email and Twilio SMS OTP verification. Role-based access control (Admin, Vendor, Customer) using JWT.
*   **Vendor Dashboard**: Comprehensive tools for vendors to manage their inventory, view analytics, and handle customer orders.
*   **Customer Credit Ledger (Khata Book)**: A specialized system for vendors to record and update unpaid customer items and track credit.
*   **Payment Integration**: Fully integrated Razorpay payment gateway (supporting test/live modes) for smooth and secure checkout experiences.
*   **Modern UI/UX**: High-fidelity frontend built with React, featuring real-time broadcast announcements and responsive, high-density product grids.

## 🛠️ Tech Stack

*   **Frontend**: React, TailwindCSS, Vite
*   **Backend**: Node.js, Express.js
*   **Database**: MongoDB
*   **Integrations**: Razorpay (Payments), Twilio (SMS OTP), Nodemailer (Email OTP)

## ⚙️ Local Setup

1. **Clone the repository:**
   ```bash
   git clone <your-repository-url>
   cd idp-marketplace
   ```

2. **Install Dependencies:**
   ```bash
   # Install root, frontend, and backend dependencies
   npm install
   cd frontend && npm install
   cd ../backend && npm install
   ```

3. **Environment Variables:**
   * Navigate to the `backend` folder.
   * Copy `.env.example` to `.env`.
   * Fill in your MongoDB URI, JWT Secret, Razorpay keys, and Twilio credentials.

4. **Run the Application:**
   * **Backend:** Navigate to `backend` and run `npm start` (Runs on Port 5000)
   * **Frontend:** Navigate to `frontend` and run `npm run dev` (Runs on Vite's default port)

---
*Developed as part of an Independent Development Project (IDP).*
