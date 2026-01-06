# Quick Start Guide - VentureConnect

## ⚠️ IMPORTANT: Install Node.js First!

**Node.js is not currently installed on your system.** You must install it before proceeding.

### Step 1: Install Node.js (REQUIRED)
1. **Download Node.js 20.x LTS:**
   - Visit: https://nodejs.org/en/download
   - Download the Windows Installer (.msi) for version 20.x or higher
   - Run the installer
   - **IMPORTANT:** Check "Add to PATH" during installation
   - Restart your terminal/PowerShell after installation

2. **Verify Installation:**
   Open a NEW PowerShell window and run:
   ```powershell
   node -v
   npm -v
   ```
   You should see version numbers (e.g., v20.x.x and 10.x.x)

### Step 2: Set Up Environment Variables
The `.env.local` file has been created. You need to update it with your credentials:

**Minimum Required (to run the app):**
1. **MONGO_URI** - MongoDB connection string
   - Option A (Easiest): Use MongoDB Atlas (free cloud database)
     - Sign up: https://www.mongodb.com/cloud/atlas/register
     - Create a free cluster
     - Get connection string and replace `MONGO_URI` in `.env.local`
   - Option B: Install MongoDB locally
     - Download: https://www.mongodb.com/try/download/community
     - Use: `mongodb://localhost:27017/ventureconnect`

2. **NEXTAUTH_SECRET** - Generate a random secret
   - Visit: https://generate-secret.vercel.app/32
   - Copy the generated secret and replace in `.env.local`

**Optional (for full functionality):**
3. **Cloudinary** - For image uploads
   - Sign up: https://cloudinary.com/users/register/free
   - Get credentials from dashboard
   - Update `CLOUDINARY_*` variables in `.env.local`

4. **Email (SMTP)** - For email verification
   - Use Gmail with App Password (see SETUP_GUIDE.md for details)
   - Or skip for now (email features won't work)

### Step 3: Install Dependencies
After Node.js is installed, run:
```powershell
npm install
```
This will take 2-5 minutes.

### Step 4: Run the Project
```powershell
npm run dev
```

Open your browser to: **http://localhost:3000**

---

## Quick MongoDB Atlas Setup (Recommended)

1. Go to https://www.mongodb.com/cloud/atlas/register
2. Create a free account
3. Create a free cluster (M0 - Free tier)
4. Create a database user:
   - Database Access → Add New Database User
   - Username: `ventureconnect`
   - Password: Generate secure password (save it!)
5. Network Access:
   - Add IP Address → Allow Access from Anywhere (0.0.0.0/0)
6. Get Connection String:
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database user password
   - Replace `<dbname>` with `ventureconnect`
   - Example: `mongodb+srv://ventureconnect:YourPassword@cluster0.xxxxx.mongodb.net/ventureconnect?retryWrites=true&w=majority`
7. Paste this into `.env.local` as `MONGO_URI`

---

## Troubleshooting

**"node is not recognized"**
- Node.js is not installed or not in PATH
- Install Node.js and restart your terminal

**"Cannot find module"**
- Run `npm install` again
- Delete `node_modules` folder and `package-lock.json`, then run `npm install`

**MongoDB connection error**
- Check your `MONGO_URI` in `.env.local`
- For Atlas: Make sure IP is whitelisted
- Restart the dev server after changing `.env.local`

**Port 3000 already in use**
- Change port: `npm run dev -- -p 3001`
- Or stop the other application using port 3000

---

## Need Help?

See `SETUP_GUIDE.md` for detailed instructions.


