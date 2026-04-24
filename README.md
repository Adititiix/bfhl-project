# BFHL — SRM Full Stack Challenge (Round 1)

A Node.js/Express REST API + frontend for the SRM Full Stack Engineering Challenge.

---

## ✏️ First: Update Your Details

Open `server.js` and update lines 10–12:

```js
const USER_ID = "johndoe_17091999";       // → yourname_ddmmyyyy
const EMAIL_ID = "john.doe@srm.edu.in";   // → your college email
const COLLEGE_ROLL_NUMBER = "RA21...";    // → your roll number
```

---

## 🚀 Quick Start (Local)

```bash
npm install
npm start
```

Server runs at `http://localhost:3000`

- **API:** `POST http://localhost:3000/bfhl`
- **Frontend:** `http://localhost:3000`

---

## 🌐 Deploy to Render (Free)

1. Push this repo to GitHub (make it public)
2. Go to [render.com](https://render.com) → New → Web Service
3. Connect your GitHub repo
4. Settings:
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
5. Deploy — you'll get a URL like `https://your-app.onrender.com`

---

## 🌐 Deploy to Railway

```bash
npm install -g @railway/cli
railway login
railway init
railway up
```

---

## API Usage

**POST** `/bfhl`

```json
{
  "data": ["A->B", "A->C", "B->D", "X->Y", "Y->Z", "Z->X"]
}
```

Returns structured hierarchies, cycle detection, invalid entries, duplicates, and summary.

---

## Project Structure

```
bfhl-project/
├── server.js       ← Express API + all processing logic
├── package.json
└── public/
    └── index.html  ← Single-page frontend
```
