@echo off
title Apparel Artisan - Full Stack Application
echo Starting Apparel Artisan...
echo.
start "Apparel Artisan Server" cmd /k "cd server && npm start"
timeout /t 2 >nul
start "Apparel Artisan Client" cmd /k "cd client && npm run dev"
echo Backend and Frontend launched!
echo Backend: http://localhost:5000
echo Frontend: http://localhost:5173
pause
