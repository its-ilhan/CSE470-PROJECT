# VentureConnect Setup Script
# This script helps set up the project environment

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "VentureConnect Setup Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
Write-Host "Checking Node.js installation..." -ForegroundColor Yellow
try {
    $nodeVersion = node -v 2>&1
    $npmVersion = npm -v 2>&1
    Write-Host "✓ Node.js version: $nodeVersion" -ForegroundColor Green
    Write-Host "✓ npm version: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Node.js is not installed!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please install Node.js 20.x or higher from:" -ForegroundColor Yellow
    Write-Host "https://nodejs.org/" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "After installing Node.js, restart this script." -ForegroundColor Yellow
    exit 1
}

# Check Node.js version
$nodeMajorVersion = (node -v).Substring(1).Split('.')[0]
if ([int]$nodeMajorVersion -lt 20) {
    Write-Host "⚠ Warning: Node.js version should be 20.x or higher" -ForegroundColor Yellow
    Write-Host "Current version: $(node -v)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Checking project dependencies..." -ForegroundColor Yellow

# Check if node_modules exists
if (Test-Path "node_modules") {
    Write-Host "✓ node_modules folder exists" -ForegroundColor Green
} else {
    Write-Host "Installing dependencies..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "✗ Failed to install dependencies" -ForegroundColor Red
        exit 1
    }
    Write-Host "✓ Dependencies installed successfully" -ForegroundColor Green
}

Write-Host ""
Write-Host "Checking environment configuration..." -ForegroundColor Yellow

# Check if .env.local exists
if (Test-Path ".env.local") {
    Write-Host "✓ .env.local file exists" -ForegroundColor Green
    Write-Host ""
    Write-Host "IMPORTANT: Please update .env.local with your credentials:" -ForegroundColor Yellow
    Write-Host "  1. MONGO_URI - MongoDB connection string" -ForegroundColor White
    Write-Host "  2. NEXTAUTH_SECRET - Generate at https://generate-secret.vercel.app/32" -ForegroundColor White
    Write-Host "  3. CLOUDINARY_* - Get from https://cloudinary.com" -ForegroundColor White
    Write-Host "  4. SMTP_* - Email configuration (optional)" -ForegroundColor White
} else {
    Write-Host "✗ .env.local file not found" -ForegroundColor Red
    Write-Host "Creating .env.local from template..." -ForegroundColor Yellow
    
    if (Test-Path ".env.example") {
        Copy-Item ".env.example" ".env.local"
        Write-Host "✓ .env.local created" -ForegroundColor Green
        Write-Host ""
        Write-Host "Please update .env.local with your credentials before running the app." -ForegroundColor Yellow
    } else {
        Write-Host "✗ .env.example not found. Please create .env.local manually." -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Setup Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Update .env.local with your MongoDB URI and other credentials" -ForegroundColor White
Write-Host "2. Run: npm run dev" -ForegroundColor Cyan
Write-Host "3. Open: http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
Write-Host "For detailed instructions, see QUICK_START.md or SETUP_GUIDE.md" -ForegroundColor Gray
Write-Host ""


