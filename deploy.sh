#!/bin/bash

echo "🚀 图片批量调整尺寸工具 - 服务器部署脚本"
echo "============================================"

# 更新系统包
echo "📦 更新系统包..."
yum update -y

# 安装Python3和pip
echo "🐍 安装Python3..."
yum install -y python3 python3-pip

# 安装系统依赖
echo "📚 安装系统依赖..."
yum install -y gcc python3-devel libjpeg-devel zlib-devel

# 创建项目目录
PROJECT_DIR="/opt/image-resizer"
echo "📁 创建项目目录: $PROJECT_DIR"
mkdir -p $PROJECT_DIR
cd $PROJECT_DIR

# 安装Python依赖
echo "📦 安装Python依赖..."
pip3 install -r requirements.txt

# 创建systemd服务文件
echo "⚙️ 创建系统服务..."
cat > /etc/systemd/system/image-resizer.service << EOF
[Unit]
Description=Image Resizer Web Application
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=$PROJECT_DIR
Environment=PATH=/usr/bin:/usr/local/bin
ExecStart=/usr/bin/python3 app.py
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF

# 重新加载systemd
systemctl daemon-reload

# 启用并启动服务
systemctl enable image-resizer
systemctl start image-resizer

# 检查防火墙设置
echo "🔥 配置防火墙..."
if command -v firewall-cmd &> /dev/null; then
    firewall-cmd --permanent --add-port=3010/tcp
    firewall-cmd --reload
    echo "✅ 防火墙已配置，开放3010端口"
fi

# 显示服务状态
echo "📊 服务状态:"
systemctl status image-resizer --no-pager

echo ""
echo "🎉 部署完成！"
echo "🌐 访问地址: http://47.116.219.238:3010"
echo ""
echo "📋 常用命令:"
echo "  查看服务状态: systemctl status image-resizer"
echo "  重启服务:     systemctl restart image-resizer"
echo "  查看日志:     journalctl -u image-resizer -f"
echo "  停止服务:     systemctl stop image-resizer"