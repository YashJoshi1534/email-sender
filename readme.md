# 📧 Email Sender Application

A full-stack Email Campaign application that allows sending personalized emails with attachments (Resume & Cover Letter) to multiple users using an Excel file.

This project is built with **React (Vite + TypeScript)** on the frontend and **Node.js + Express + MongoDB** on the backend.

---

## 🚀 Features

- Upload Resume (PDF)
- Upload Cover Letter (TXT)
- Upload Excel file containing email list
- Send personalized emails to multiple users
- Track:
  - Total emails
  - Sent emails
  - Failed emails
- Store campaign history in MongoDB
- Store individual email logs
- Maintain latest email counters

---

## 🧰 Tech Stack

### Frontend
- React (Vite)
- TypeScript
- Tailwind CSS
- Axios
- React Router

### Backend
- Node.js
- Express.js
- MongoDB (Mongoose)
- Nodemailer
- Multer
- XLSX (Excel file parsing)

---

## 📁 Project Structure

email-sender/
│
├── Backend/
│ ├── config/
│ ├── models/
│ ├── routes/
│ ├── services/
│ ├── uploads/
│ ├── .env
│ ├── server.js
│ └── package.json
│
├── Frontend/
│ ├── src/
│ │ ├── api/
│ │ ├── components/
│ │ ├── pages/
│ │ ├── routes/
│ │ └── main.tsx
│ ├── index.html
│ └── package.json
│
└── readme.md



---

## ⚙️ Prerequisites

Make sure you have the following installed:

- Node.js (v18+ recommended)
- npm
- MongoDB Atlas account
- Gmail account with **App Password enabled**

---

## 🔐 Gmail App Password Setup

1. Go to Google Account → Security
2. Enable **2-Step Verification**
3. Generate an **App Password**
4. Copy the 16-character password (no spaces)

---

## 🔧 Backend Setup

1. Open terminal and go to backend folder:
cd Backend


2. Install dependencies:


npm install


3. Create a `.env` file inside `Backend` folder:


MONGO_URI=your_mongodb_connection_string
EMAIL_USER=your_gmail_address
EMAIL_PASS=your_gmail_app_password


4. Start backend server:


npm run dev

or


npx nodemon server.js


Backend will run on:


http://localhost:5000


---

## 🎨 Frontend Setup

1. Open a new terminal and go to frontend folder:


cd Frontend


2. Install dependencies:


npm install


3. Start frontend:


npm run dev


Frontend will run on:


http://localhost:5173


---

## 📤 How to Use the Application

1. Open frontend in browser
2. Upload:
   - Resume (PDF)
   - Cover Letter (TXT)
   - Excel file with `email`, `name`, `company` columns
3. Enter email subject
4. Click **Start Campaign**
5. View results:
   - Total emails
   - Sent count
   - Failed emails with reasons

---

## 🗄 MongoDB Data Stored

### Campaign Collection
Stores:
- Subject
- Total emails
- Sent count
- Failed count
- Failed email details
- Timestamp

---

## ⚠️ Important Notes

- Gmail daily sending limits apply
- Avoid rapid sending to prevent spam blocking
- Recommended delay between emails is already implemented
- Do NOT commit `.env` file to GitHub

---

## 🧪 Troubleshooting

- **Invalid login (535 error)**  
  → Ensure Gmail App Password is used, not normal password

- **ENOENT file error**  
  → Ensure `uploads/` folders exist

- **Headers already sent error**  
  → Ensure API sends response only once (outside loops)

---

## 📌 Future Enhancements

- Email templates editor
- Campaign history UI
- OAuth Gmail integration
- Retry failed emails
- CSV support

---

## 👤 Author

**Yash Joshi**  
GitHub: https://github.com/YashJoshi1534

---

## 📄 License

This project is for educational and personal use.
