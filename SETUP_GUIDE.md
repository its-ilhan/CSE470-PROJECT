# VentureConnect Setup Guide

This guide will help you set up and run the VentureConnect project on your local machine.

## Prerequisites

### 1. Install Node.js (Required)
The project requires **Node.js version 20.x**.

**Download and Install:**
- Visit: https://nodejs.org/
- Download the LTS version (20.x or higher)
- Run the installer and follow the instructions
- Verify installation by opening a new terminal and running:
  ```powershell
  node -v
  npm -v
  ```

### 2. Install MongoDB (Required)
You have two options:

#### Option A: MongoDB Atlas (Cloud - Recommended for beginners)
1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up for a free account
3. Create a free cluster
4. Create a database user
5. Get your connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/ventureconnect`)
6. Add your connection string to `.env.local` as `MONGO_URI`

#### Option B: Local MongoDB
1. Download MongoDB Community Server: https://www.mongodb.com/try/download/community
2. Install MongoDB
3. Start MongoDB service (usually runs automatically on Windows)
4. Use connection string: `mongodb://localhost:27017/ventureconnect`

### 3. Cloudinary Account (For Image Uploads)
1. Sign up at https://cloudinary.com (free tier available)
2. Go to Dashboard to get:
   - Cloud Name
   - API Key
   - API Secret
3. Add these to `.env.local`

### 4. Email Configuration (Optional but Recommended)
For email verification and password reset features:

**Gmail Setup:**
1. Enable 2-Factor Authentication on your Gmail account
2. Generate an App Password: https://myaccount.google.com/apppasswords
3. Use:
   - SMTP_HOST: `smtp.gmail.com`
   - SMTP_USER: your Gmail address
   - SMTP_PASS: your app-specific password

**Other Email Providers:**
- Outlook: `smtp-mail.outlook.com`
- Check your email provider's SMTP settings

## Installation Steps

### Step 1: Install Dependencies
Open PowerShell in the project directory and run:
```powershell
npm install
```

This will install all required packages (may take a few minutes).

### Step 2: Configure Environment Variables
1. The `.env.local` file has been created with template values
2. Update the following required variables:
   - `MONGO_URI` - Your MongoDB connection string
   - `NEXTAUTH_SECRET` - Generate a random secret (see below)
   - `CLOUDINARY_*` - Your Cloudinary credentials
   - `SMTP_*` - Your email configuration (optional)

**Generate NEXTAUTH_SECRET:**
You can use any of these methods:
- Online: https://generate-secret.vercel.app/32
- PowerShell: `[Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes((New-Guid).ToString() + (New-Guid).ToString()))`
- Or use any random 32+ character string

### Step 3: Run the Development Server
```powershell
npm run dev
```

The application will start at: **http://localhost:3000**

## Troubleshooting

### MongoDB Connection Issues
- Make sure MongoDB is running (if using local)
- Check your connection string format
- For Atlas: Ensure your IP is whitelisted (0.0.0.0/0 for development)

### Port Already in Use
If port 3000 is already in use:
- Change the port in `package.json`: `"dev": "next dev -p 3001"`
- Or stop the application using port 3000

### Module Not Found Errors
- Delete `node_modules` folder
- Delete `package-lock.json`
- Run `npm install` again

### Environment Variables Not Loading
- Make sure the file is named `.env.local` (not `.env`)
- Restart the development server after changing environment variables

## Project Structure

- `app/` - Next.js app directory (pages and API routes)
- `components/` - React components
- `lib/` - Utility functions, database models, and configurations
- `public/` - Static assets
- `.env.local` - Environment variables (not committed to git)

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Next Steps

1. Open http://localhost:3000 in your browser
2. Register a new account
3. Explore the platform!

## Need Help?

If you encounter any issues:
1. Check the console for error messages
2. Verify all environment variables are set correctly
3. Ensure MongoDB is accessible
4. Check that Node.js version is 20.x or higher


