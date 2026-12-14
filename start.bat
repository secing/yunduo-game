@echo off
REM Yunduo Game launcher (Node server with no-cache)
cd /d "%~dp0"

REM Kill old servers on port 9080
for /f "tokens=2" %%p in ('netstat -ano ^| findstr ":9080" ^| findstr "LISTENING"') do (
    taskkill /F /PID %%p >nul 2>&1
)

REM Start Node server
start "" /B node server.mjs 9080

timeout /t 3 >nul

curl -s -o nul -w "HTTP %%{http_code}\n" http://127.0.0.1:9080/index.html
echo.
echo [OK] Yunduo Game on port 9080
echo Visit: http://127.0.0.1:9080/index.html
echo LAN:   http://192.168.1.16:9080/index.html
echo.
echo Stop:  taskkill /F /IM node.exe
pause
