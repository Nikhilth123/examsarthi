# GATE Master: Full-Featured GATE Exam & PYQ Portal (2000 - 2026)

A MERN stack web application for GATE CS/IT aspirants featuring questions from 2000 to 2026, subject-wise and miscellaneous practice with infinite scrolling, instant step-by-step solutions, custom mock tests with adaptive difficulty, all-India competitive contests (LeetCode/Codeforces style), account settings, and post-test analytics with weak-area diagnosis.

---

## 🌟 Key Features

### 1. Robust JWT Authentication & Admin Privileges
- **Standard Login & Registration** backed by local MongoDB (`mongodb://127.0.0.1:27017/gate_portal`).
- **Login via Username OR Email**:
  - Sign in using your registered username or email with password.
- **Pre-Configured Admin Account**:
  - **Username / Identifier:** `nikhilth121`
  - **Password:** `123456`
  - **Role:** `admin` (Can organize contests and select questions from the bank).
- **Explicit Logout:** One-click Logout button in the top navigation bar immediately clears JWT tokens and session data.

### 2. Practice Questions: Subject Boxes & Infinite Scrolling
- **Box Selection Hub:**
  - **Miscellaneous Box**: Stream random questions across all 10 subjects and years (2000–2026).
  - **10 Core Subject Boxes**:
    1. Operating Systems
    2. Database Management Systems (DBMS)
    3. Computer Networks
    4. Algorithms
    5. Data Structures
    6. Theory of Computation (TOC)
    7. Compiler Design
    8. Digital Logic & Computer Organization
    9. Engineering Mathematics
    10. General Aptitude
- **Infinite Scrolling Feed**:
  - Clicking any subject loads questions in dynamic batches as you scroll down.
  - **Dynamic Filters**: Search by topic/keyword, filter by difficulty (Easy, Medium, Hard), and filter by GATE year (2000 to 2026).
  - **Instant Solutions**: Marking an answer immediately shows the correct answer and a full step-by-step mathematical derivation.
  - **Mark Important / Save Question (⭐)**: Flag any question to review later in your Profile Page.

### 3. Profile Page & Account Settings
- **Questions Solved by Subject**: Real-time progress bars for each of the 10 subjects.
- **Marked Questions Drawer**: Review all saved questions with complete solutions.
- **Last Test Rank**: Displays your most recent contest rank (e.g., Rank #1 / 142).
- **Account Settings (⚙️)**:
  - **Change Username / Display Name**
  - **Change Profile Picture / Avatar** (Choose from 6 presets or paste image URL)
  - **Change Password** (Verifies current password and updates securely with bcrypt)

### 4. Competitive Contests Portal & Admin Organizer
- **Contest System (LeetCode / Codeforces Style)**:
  - **Live Contests**: Compete concurrently with real-time countdown timer.
  - **Virtual Participation**: Missed the live contest? Take it virtually anytime with timed exam conditions and get placed on the contest leaderboard!
  - **Leaderboards**: Official rankings sorted by score and speed.
- **Admin Contest Organizer Panel**:
  - Admin can create new contests by selecting questions directly from the 540-question bank with subject, year, and difficulty filters.

---

## 🚀 How to Run the Website

### Option 1: One-Click Launch (Windows)
Double-click `start-portal.bat` in this folder. It starts MongoDB, Backend (port 5000), Frontend (port 5173), and opens your browser.

### Option 2: Running via Terminal
1. **Start Backend**:
   ```bash
   cd server
   node index.js
   ```
2. **Start Frontend**:
   ```bash
   cd client
   npm run dev
   ```
3. Open **http://localhost:5173** in your browser.
