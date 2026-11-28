@echo off
title RankForge - Multi-Exam Intelligence Matrix (2000-2026)
echo ===================================================
echo     Starting RankForge Multi-Exam Portal
echo ===================================================
echo.
echo Freeing ports 5000 and 5173 if busy...
powershell -Command "Get-NetTCPConnection -LocalPort 5000,5173 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }" >nul 2>&1

echo Starting MongoDB check...
net start MongoDB >nul 2>&1

echo Starting Backend Server on port 5000...
start "GATE Server" cmd /k "cd /d %~dp0server && npm run dev"

timeout /t 3 /nobreak >nul

echo Starting Frontend Client on port 5173...
start "GATE Client" cmd /k "cd /d %~dp0client && npm run dev"

timeout /t 2 /nobreak >nul

echo Opening Browser at http://localhost:5173...
start http://localhost:5173

echo.
echo Both servers are running!
echo Backend: http://localhost:5000
echo Frontend: http://localhost:5173
echo.
pause
