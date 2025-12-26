# دليل رفع MikroTik Manager على VPS/استضافة

## المتطلبات:
- VPS أو استضافة Linux (Ubuntu 20.04+ أو Debian)
- Python 3.8+
- Nginx
- Supervisor أو Systemd

---

## الطريقة 1: VPS (Ubuntu/Debian)

### 1. الاتصال بالـ VPS:
```bash
ssh root@your-server-ip
```

### 2. تثبيت المتطلبات:
```bash
# تحديث النظام
apt update && apt upgrade -y

# تثبيت Python و pip
apt install python3 python3-pip python3-venv -y

# تثبيت Nginx
apt install nginx -y

# تثبيت Supervisor
apt install supervisor -y
```

### 3. رفع الملفات:
```bash
# إنشاء مجلد للمشروع
mkdir -p /var/www/mikrotik-manager
cd /var/www/mikrotik-manager

# رفع الملفات (استخدم SCP أو FTP)
# scp -r * root@your-server-ip:/var/www/mikrotik-manager/
```

### 4. إعداد Python Environment:
```bash
cd /var/www/mikrotik-manager

# إنشاء virtual environment
python3 -m venv venv

# تفعيل virtual environment
source venv/bin/activate

# تثبيت المكتبات
pip install flask paramiko werkzeug
```

### 5. إعداد Supervisor:
```bash
nano /etc/supervisor/conf.d/mikrotik-manager.conf
```

أضف التالي:
```ini
[program:mikrotik-manager]
command=/var/www/mikrotik-manager/venv/bin/python /var/www/mikrotik-manager/app.py
directory=/var/www/mikrotik-manager
user=www-data
autostart=true
autorestart=true
stderr_logfile=/var/log/mikrotik-manager.err.log
stdout_logfile=/var/log/mikrotik-manager.out.log
environment=PATH="/var/www/mikrotik-manager/venv/bin"
```

ابدأ الخدمة:
```bash
supervisorctl reread
supervisorctl update
supervisorctl start mikrotik-manager
```

### 6. إعداد Nginx:
```bash
nano /etc/nginx/sites-available/mikrotik-manager
```

أضف التالي:
```nginx
server {
    listen 80;
    server_name your-domain.com;  # أو IP الخاص بك

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

تفعيل الموقع:
```bash
ln -s /etc/nginx/sites-available/mikrotik-manager /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

### 7. تعديل app.py للعمل في Production:
```python
if __name__ == '__main__':
    # Production settings
    app.run(host='127.0.0.1', port=5000, debug=False)
```

---

## الطريقة 2: استخدام Systemd (بدلاً من Supervisor)

### إنشاء Service File:
```bash
nano /etc/systemd/system/mikrotik-manager.service
```

أضف:
```ini
[Unit]
Description=MikroTik Manager
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/mikrotik-manager
Environment="PATH=/var/www/mikrotik-manager/venv/bin"
ExecStart=/var/www/mikrotik-manager/venv/bin/python /var/www/mikrotik-manager/app.py
Restart=always

[Install]
WantedBy=multi-user.target
```

تفعيل الخدمة:
```bash
systemctl daemon-reload
systemctl enable mikrotik-manager
systemctl start mikrotik-manager
systemctl status mikrotik-manager
```

---

## الطريقة 3: استضافة Python (PythonAnywhere, Heroku, etc.)

### PythonAnywhere:
1. سجل في https://www.pythonanywhere.com
2. افتح Bash Console
3. ارفع الملفات:
```bash
cd ~/mysite
# ارفع الملفات عبر Files tab
```
4. في Web tab:
   - Source code: `/home/username/mysite`
   - WSGI configuration file: عدل الملف
5. Reload

### Heroku:
1. تثبيت Heroku CLI
2. أنشئ ملف `Procfile`:
```
web: python app.py
```
3. أنشئ ملف `runtime.txt`:
```
python-3.10.0
```
4. Deploy:
```bash
heroku create your-app-name
git push heroku main
```

---

## إعدادات الأمان:

### 1. Firewall:
```bash
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw enable
```

### 2. SSL Certificate (Let's Encrypt):
```bash
apt install certbot python3-certbot-nginx -y
certbot --nginx -d your-domain.com
```

### 3. تعديل app.py للأمان:
```python
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'change-this-secret-key')
```

---

## ملفات إضافية مطلوبة:

### requirements.txt:
```
Flask==2.3.0
paramiko==3.3.0
Werkzeug==2.3.0
```

### .gitignore:
```
venv/
__pycache__/
*.pyc
*.db
*.log
.env
```

---

## اختبار بعد الرفع:

1. افتح المتصفح: `http://your-server-ip` أو `http://your-domain.com`
2. يجب أن تظهر الصفحة الرئيسية
3. جرب إضافة راوتر

---

## استكشاف الأخطاء:

### عرض Logs:
```bash
# Supervisor
tail -f /var/log/mikrotik-manager.out.log

# Systemd
journalctl -u mikrotik-manager -f

# Nginx
tail -f /var/log/nginx/error.log
```

### إعادة تشغيل الخدمات:
```bash
# Supervisor
supervisorctl restart mikrotik-manager

# Systemd
systemctl restart mikrotik-manager

# Nginx
systemctl restart nginx
```

---

## ملاحظات مهمة:

1. **Port 5000**: تأكد أن Port 5000 غير مستخدم
2. **Permissions**: تأكد من صلاحيات الملفات:
   ```bash
   chown -R www-data:www-data /var/www/mikrotik-manager
   chmod -R 755 /var/www/mikrotik-manager
   ```
3. **Database**: ملف `mikrotik.db` سيُنشأ تلقائياً
4. **Backup**: احفظ نسخة احتياطية من قاعدة البيانات

---

## دعم:
إذا واجهت مشاكل، تحقق من:
- Logs الخدمة
- Nginx error logs
- Firewall settings
- Port availability

