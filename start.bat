@echo off
chcp 65001 >nul
where node >nul 2>nul || (echo Node.js is missing. Install it from https://nodejs.org and run again. & pause & exit /b)
start "" http://localhost:5180
node server.js
