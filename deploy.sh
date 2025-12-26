#!/bin/bash
# Script لرفع المشروع على VPS

echo "=== MikroTik Manager Deployment Script ==="

# تحديث النظام
echo "Updating system..."
apt update && apt upgrade -y

# تثبيت المتطلبات
echo "Installing requirements..."
apt install python3 python3-pip python3-venv nginx supervisor -y

# إنشاء مجلد المشروع
echo "Creating project directory..."
mkdir -p /var/www/mikrotik-manager
cd /var/www/mikrotik-manager

# نسخ الملفات (يجب أن تكون الملفات موجودة)
# cp -r /path/to/your/files/* /var/www/mikrotik-manager/

# إعداد Python Environment
echo "Setting up Python environment..."
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# إعداد Supervisor
echo "Setting up Supervisor..."
cat > /etc/supervisor/conf.d/mikrotik-manager.conf << EOF
[program:mikrotik-manager]
command=/var/www/mikrotik-manager/venv/bin/python /var/www/mikrotik-manager/app.py
directory=/var/www/mikrotik-manager
user=www-data
autostart=true
autorestart=true
stderr_logfile=/var/log/mikrotik-manager.err.log
stdout_logfile=/var/log/mikrotik-manager.out.log
environment=PATH="/var/www/mikrotik-manager/venv/bin"
EOF

supervisorctl reread
supervisorctl update
supervisorctl start mikrotik-manager

# إعداد Nginx
echo "Setting up Nginx..."
cat > /etc/nginx/sites-available/mikrotik-manager << EOF
server {
    listen 80;
    server_name _;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
EOF

ln -sf /etc/nginx/sites-available/mikrotik-manager /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl restart nginx

# إعداد الصلاحيات
echo "Setting permissions..."
chown -R www-data:www-data /var/www/mikrotik-manager
chmod -R 755 /var/www/mikrotik-manager

echo "=== Deployment Complete ==="
echo "Access your application at: http://$(hostname -I | awk '{print $1}')"

