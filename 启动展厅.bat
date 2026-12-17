@echo off
chcp 65001 >nul
cd /d "%~dp0"
title mrcap-ui 样式与组件展厅
echo ============================================
echo   正在启动 mrcap-ui 样式与组件展厅...
echo   启动后会自动打开浏览器 (http://localhost:5179)
echo   关闭本窗口即可停止服务
echo ============================================
if not exist "node_modules" (
  echo 首次运行，正在安装依赖...
  call npm install
)
call npx vite --config playground/vite.config.ts --port 5179 --open
pause
