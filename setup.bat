@echo off
REM Colors don't work well in Windows batch, so we'll use text instead

echo ================================================
echo Warehouse Operations Platform - Setup Script
echo ================================================

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo.
echo Node.js version:
node --version

echo.
echo npm version:
npm --version

REM Install root dependencies
echo.
echo Installing root dependencies...
call npm install
if errorlevel 1 (
    echo ERROR: Failed to install root dependencies
    pause
    exit /b 1
)
echo Root dependencies installed successfully

REM Install server dependencies
echo.
echo Installing server dependencies...
cd server
call npm install
if errorlevel 1 (
    echo ERROR: Failed to install server dependencies
    cd ..
    pause
    exit /b 1
)
cd ..
echo Server dependencies installed successfully

REM Install client dependencies
echo.
echo Installing client dependencies...
cd client
call npm install
if errorlevel 1 (
    echo ERROR: Failed to install client dependencies
    cd ..
    pause
    exit /b 1
)
cd ..
echo Client dependencies installed successfully

echo.
echo ================================================
echo Setup Complete!
echo ================================================

echo.
echo To start the platform, run:
echo npm run dev
echo.
echo Then open your browser to: http://localhost:3000
echo.
pause
