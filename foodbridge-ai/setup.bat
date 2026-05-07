@echo off
title FoodBridge AI - Complete Setup
color 0A

SET PYTHON=C:\Users\JAYANT\AppData\Local\Programs\Python\Python314\python.exe

echo.
echo  ============================================
echo   FoodBridge AI - One-Click Setup Script
echo  ============================================
echo.

echo [1/4] Training ML Model...
cd /d "%~dp0ml"
"%PYTHON%" -m pip install -r requirements.txt -q
"%PYTHON%" generate_dataset.py
"%PYTHON%" train.py
echo [OK] ML model trained.
echo.

echo [2/4] Installing Backend dependencies...
cd /d "%~dp0backend"
"%PYTHON%" -m pip install -r requirements.txt -q
echo [OK] Backend ready.
echo.

echo [3/4] Installing Frontend dependencies...
cd /d "%~dp0frontend"
npm install
echo [OK] Frontend ready.
echo.

echo [4/4] Setup complete!
echo.
echo  ============================================
echo   Run these in TWO separate terminals:
echo.
echo   Terminal 1: start_backend.bat
echo   Terminal 2: start_frontend.bat
echo.
echo   Then open: http://localhost:5173
echo  ============================================
pause
