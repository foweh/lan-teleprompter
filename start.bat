@echo off
chcp 65001 >nul
title 智能提词器 - 一键启动

echo.
echo ╔══════════════════════════════════╗
echo ║     🎙️  AI 智能提词器           ║
echo ╚══════════════════════════════════╝
echo.

echo [1/3] 关闭旧服务...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3000.*LISTENING"') do (
    taskkill /PID %%a /F >nul 2>&1
)
timeout /t 1 /nobreak >nul

echo [2/3] 启动服务器...
start "" /B node server.js
timeout /t 2 /nobreak >nul

echo [3/3] 打开浏览器...
start http://localhost:3000

echo.
echo ✅ 提词器已启动！
echo 📍 PC 访问: http://localhost:3000
echo.
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr "IPv4"') do (
    echo 📱 手机访问: http://%%a:3000
)

echo.
echo 📱 点「二维码」扫码连接手机
echo.
echo 按任意键退出...
pause >nul
