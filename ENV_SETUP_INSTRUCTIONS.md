# Environment Variables Setup Instructions

## Current Status
Your `.env.local` file exists but needs to be updated with actual values.

## Required Updates

### 1. MONGO_URI (REQUIRED)
**Current:** `MONGO_URI=MongoDB_URI`  
**Action:** Replace with your actual MongoDB connection string

**Option A - MongoDB Atlas (Recommended):**
1. Sign up at https://www.mongodb.com/cloud/atlas/register
2. Create a free cluster
3. Create database user
4. Get connection string (format: `mongodb+srv://username:password@cluster.mongodb.net/ventureconnect`)
5. Update: `MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/ventureconnect`

**Option B - Local MongoDB:**
1. Install MongoDB locally
2. Update: `MONGO_URI=mongodb://localhost:27017/ventureconnect`

### 2. NEXTAUTH_SECRET (REQUIRED)
**Current:** `NEXTAUTH_SECRET=Random_string`  
**Action:** Generate a secure random string

**Generate Secret:**
- Visit: https://generate-secret.vercel.app/32
- Copy the generated secret
- Update: `NEXTAUTH_SECRET=your-generated-secret-here`

**Or use PowerShell:**
```powershell
[Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes((New-Guid).ToString() + (New-Guid).ToString() + (New-Guid).ToString()))
```

### 3. Add Missing Variables
Your `.env.local` is missing some variables. Add these:

```env
# NextAuth URL
NEXTAUTH_URL=http://localhost:3000

# Cloudinary (for image uploads)
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret

# Email User (for email display)
EMAIL_USER=sudipta@keerticreations.com

# Node Environment
NODE_ENV=development
```

### 4. SMTP Configuration (Optional but Recommended)
Your SMTP settings look configured, but update the password:
- `SMTP_PASS=your_smtp_password` → Replace with actual password

## Complete .env.local Template

Here's what your complete `.env.local` should look like:

```env
# MongoDB Connection
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/ventureconnect
# OR for local: mongodb://localhost:27017/ventureconnect

# NextAuth Configuration
NEXTAUTH_SECRET=your-generated-secret-here-minimum-32-characters
NEXTAUTH_URL=http://localhost:3000

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret

# SMTP Configuration
SMTP_HOST=mail.keerticreations.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=sudipta@keerticreations.com
SMTP_PASS=your_actual_smtp_password
SMTP_FROM=sudipta@keerticreations.com

# Domain Configuration
DOMAIN=localhost:3000
EMAIL_USER=sudipta@keerticreations.com

# Node Environment
NODE_ENV=development
```

## Priority Order

1. **Must Have (App won't run without these):**
   - ✅ MONGO_URI
   - ✅ NEXTAUTH_SECRET

2. **Should Have (Some features won't work):**
   - ⚠️ CLOUDINARY_* (image uploads won't work)
   - ⚠️ SMTP_* (email verification won't work)

3. **Nice to Have:**
   - ℹ️ Other variables can use defaults for development

## Quick Setup Checklist

- [ ] Install Node.js 20.x (if not already installed)
- [ ] Set up MongoDB (Atlas or local)
- [ ] Update MONGO_URI in .env.local
- [ ] Generate and update NEXTAUTH_SECRET
- [ ] (Optional) Set up Cloudinary account
- [ ] (Optional) Update SMTP password
- [ ] Run `npm install`
- [ ] Run `npm run dev`

## Testing Your Setup

After updating `.env.local`, test the connection:

```powershell
npm run dev
```

If you see:
- ✅ "MongoDB connected successfully!" → Database is working
- ✅ Server running on http://localhost:3000 → Everything is set up!

If you see errors:
- Check the error message
- Verify your MONGO_URI format
- Make sure MongoDB is accessible
- Check that NEXTAUTH_SECRET is set


