# RewardBoard — Student Reward Points System

A complete, ready-to-use website for tracking student reward points.
No server needed. Works in any modern browser.

---

## FILES

- `index.html` — Main HTML structure
- `style.css`  — All styling and design
- `app.js`     — All logic (login, data, table, export)

---

## HOW TO USE

### Opening Locally
1. Keep all 3 files in the same folder
2. Double-click `index.html` to open in your browser
3. Log in with: username `admin` / password `teacher123`

### Going Live (Free Hosting)
**Option A — Netlify Drop (Easiest)**
1. Go to https://app.netlify.com/drop
2. Drag and drop the folder with all 3 files
3. You get a free URL instantly (e.g. https://abc123.netlify.app)
4. Share the URL with parents — they click "View as Parent"

**Option B — GitHub Pages (Free, permanent)**
1. Create a free GitHub account at github.com
2. New repository → upload the 3 files → enable GitHub Pages in Settings
3. Your URL: https://yourusername.github.io/rewardboard

---

## TEACHER LOGIN
- Default username: `admin`
- Default password: `teacher123`
- Change the password in Settings tab after logging in

## PARENT VIEW
- Parents open the same URL
- Click "View as Parent (read-only)" on the login screen
- They can only VIEW the leaderboard — no editing possible

---

## FEATURES

- Add / Edit / Delete students
- Reward points + badge system (12 badge types)
- Auto-ranking with gold/silver/bronze medals
- Search and filter by class
- Export to CSV (open directly in Excel or Google Sheets)
- Change password from Settings tab
- Change school name shown on parent view
- All data saved in browser (localStorage) — no database needed
- Mobile-friendly for teacher phones and parent phones

---

## EXPORTING TO EXCEL / GOOGLE SHEETS
1. Log in as teacher
2. Click "Export CSV" button in the top bar
3. A `.csv` file downloads automatically
4. Open it in Microsoft Excel or drag into Google Drive

---

## CUSTOMIZING BADGES
Open `app.js` and edit the `BADGE_OPTIONS` array at the top:
```js
const BADGE_OPTIONS = [
  'Math Star', 'Top Reader', 'Sports Champ', ...
];
```
Add or remove any badge names you want.

---

## DATA NOTES
- All student data is saved in the browser's localStorage
- Data persists between sessions on the same device/browser
- If a teacher clears browser data, student records will reset
- Use "Export CSV" regularly to keep an Excel backup

---

Made with RewardBoard by Claude
