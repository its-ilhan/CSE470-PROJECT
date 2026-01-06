# 🚀 START HERE - VentureConnect Setup

Welcome! This guide will help you get VentureConnect running on your computer.

## ⚠️ CRITICAL: Node.js Installation Required

**Node.js is NOT currently installed on your system.**

### Step 1: Install Node.js (DO THIS FIRST!)

1. **Download Node.js:**
   - Go to: https://nodejs.org/en/download
   - Download the **Windows Installer (.msi)** for **version 20.x LTS**
   - Run the installer
   - ✅ **IMPORTANT:** Make sure "Add to PATH" is checked during installation

2. **Restart Your Terminal:**
   - Close this PowerShell window
   - Open a NEW PowerShell window
   - Navigate back to this folder:
     ```powershell
     cd C:\Users\User\Desktop\CSE_470_Project\ventureconnect
     ```

3. **Verify Installation:**
   ```powershell
   node -v
   npm -v
   ```
   You should see version numbers (e.g., v20.x.x and 10.x.x)

---

## Step 2: Set Up MongoDB Database

You need a MongoDB database. Choose one option:

### Option A: MongoDB Atlas (Cloud - EASIEST) ⭐ Recommended

1. **Sign Up:** https://www.mongodb.com/cloud/atlas/register
2. **Create Free Cluster:**
   - Click "Build a Database"
   - Choose "M0 FREE" tier
   - Select a cloud provider and region
   - Click "Create"
3. **Create Database User:**
   - Go to "Database Access" → "Add New Database User"
   - Username: `ventureconnect`
   - Password: Generate a secure password (SAVE IT!)
   - Click "Add User"
4. **Network Access:**
   - Go to "Network Access" → "Add IP Address"
   - Click "Allow Access from Anywhere" (0.0.0.0/0)
   - Click "Confirm"
5. **Get Connection String:**
   - Go back to "Database" → Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database user password
   - Replace `<dbname>` with `ventureconnect`
   - Example: `mongodb+srv://ventureconnect:YourPassword@cluster0.xxxxx.mongodb.net/ventureconnect?retryWrites=true&w=majority`

### Option B: Local MongoDB

1. **Download:** https://www.mongodb.com/try/download/community
2. **Install MongoDB Community Server**
3. **Use connection string:** `mongodb://localhost:27017/ventureconnect`

---

## Step 3: Update Environment Variables

1. **Open `.env.local` file** in the project folder
2. **Update these REQUIRED values:**

   ```env
   # Replace with your MongoDB connection string from Step 2
   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/ventureconnect
   
   # Generate a secret at: https://generate-secret.vercel.app/32
   NEXTAUTH_SECRET=paste-your-generated-secret-here
   ```

3. **Optional (for full functionality):**
   - Cloudinary credentials (for image uploads)
   - SMTP password (for email features)

**See `ENV_SETUP_INSTRUCTIONS.md` for detailed instructions.**

---

## Step 4: Install Dependencies

After Node.js is installed, run:

```powershell
npm install
```

This will take 2-5 minutes. Wait for it to complete.

---

## Step 5: Run the Project

```powershell
npm run dev
```

You should see:
```
✓ Ready in X seconds
○ Local: http://localhost:3000
```

**Open your browser and go to:** http://localhost:3000

---

## Quick Troubleshooting

| Problem | Solution |
|---------|----------|
| "node is not recognized" | Install Node.js and restart terminal |
| "Cannot find module" | Run `npm install` |
| MongoDB connection error | Check your MONGO_URI in `.env.local` |
| Port 3000 in use | Run `npm run dev -- -p 3001` |

---

## Files to Read

- **QUICK_START.md** - Quick reference guide
- **SETUP_GUIDE.md** - Detailed setup instructions
- **ENV_SETUP_INSTRUCTIONS.md** - Environment variables guide

---

## Need Help?

1. Check the error messages in the terminal
2. Verify all environment variables are set
3. Make sure MongoDB is accessible
4. Ensure Node.js version is 20.x or higher

**Good luck! 🎉**


