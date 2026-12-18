@echo off
chcp 65001 >nul
cd /d "%~dp0"

if not exist "node_modules\vite\bin\vite.js" (
  echo Aurora 尚未安装依赖，请先在本目录执行 npm install。
  pause
  exit /b 1
)

echo 正在启动 Aurora，并打开浏览器……
node "node_modules\vite\bin\vite.js" --host 127.0.0.1 --port 5173 --open

if errorlevel 1 (
  echo Aurora 启动失败，请查看上方错误信息。
  pause
)
