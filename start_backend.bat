@echo off
title FoodBridge AI - Backend
color 0A
SET PYTHON=C:\Users\JAYANT\AppData\Local\Programs\Python\Python314\python.exe
echo Starting FoodBridge AI Backend...
echo API will be at: http://localhost:8000
echo API Docs at:   http://localhost:8000/docs
echo.
cd /d "%~dp0backend"
"%PYTHON%" run.py
pause
