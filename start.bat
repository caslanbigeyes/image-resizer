@echo off
chcp 65001 >nul

echo 🖼️  图片批量调整尺寸工具启动脚本
echo ==================================

REM 检查Python是否安装
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Python 未安装，请先安装Python
    pause
    exit /b 1
)

REM 检查pip是否安装
pip --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ pip 未安装，请先安装pip
    pause
    exit /b 1
)

echo 📦 安装依赖包...
pip install -r requirements.txt

if %errorlevel% equ 0 (
    echo ✅ 依赖安装成功
    echo 🚀 启动服务器...
    echo 📱 请在浏览器中访问: http://localhost:5000
    echo 🛑 按 Ctrl+C 停止服务器
    echo.
    python app.py
) else (
    echo ❌ 依赖安装失败，请检查网络连接或Python环境
    pause
    exit /b 1
)

pause