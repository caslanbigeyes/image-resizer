#!/bin/bash

echo "🖼️  图片批量调整尺寸工具启动脚本"
echo "=================================="

# 检查Python是否安装
if ! command -v python3 &> /dev/null; then
    echo "❌ Python3 未安装，请先安装Python3"
    exit 1
fi

# 检查pip是否安装
if ! command -v pip3 &> /dev/null; then
    echo "❌ pip3 未安装，请先安装pip3"
    exit 1
fi

echo "📦 安装依赖包..."
pip3 install -r requirements.txt

if [ $? -eq 0 ]; then
    echo "✅ 依赖安装成功"
    echo "🚀 启动服务器..."
    echo "📱 请在浏览器中访问: http://localhost:5000"
    echo "🛑 按 Ctrl+C 停止服务器"
    echo ""
    python3 app.py
else
    echo "❌ 依赖安装失败，请检查网络连接或Python环境"
    exit 1
fi