# دليل التثبيت السريع - MikroTik Manager

## التثبيت على Ubuntu Server

### الخطوة 1: تحديث النظام

```bash
sudo apt update && sudo apt upgrade -y
```

### الخطوة 2: تثبيت Python والمتطلبات

```bash
sudo apt install python3 python3-pip python3-venv nginx -y
```

### الخطوة 3: إنشاء مجلد المشروع

```bash
sudo mkdir -p /var/www/mikrotik-manager
cd /var/www/mikrotik-manager
```

### الخطوة 4: نسخ الملفات

انسخ جميع ملفات المشروع إلى `/var/www/mikrotik-manager`

### الخطوة 5: إعداد البيئة الافتراضية

```bash
sudo python3 -m venv venv
sudo source venv/bin/activate
sudo pip install -r requirements.txt
```

### الخطوة 6: تعديل app.py للإنتاج

افتح `app.py` وعدل السطر الأخير:

```python
app.run(host='127.0.0.1', port=5000, debug=False)
```

### الخطوة 7: إنشاء ملف الخدمة

```bash
sudo cp mikrotik-manager.service /etc/systemd/system/
sudo nano /etc/systemd/system/mikrotik-manager.service
```

تأكد من تعديل المسارات إذا لزم الأمر.

### الخطوة 8: تفعيل الخدمة

```bash
sudo systemctl daemon-reload
sudo systemctl enable mikrotik-manager
sudo systemctl start mikrotik-manager
sudo systemctl status mikrotik-manager
```

### الخطوة 9: تكوين Nginx

```bash
sudo cp nginx.conf /etc/nginx/sites-available/mikrotik-manager
sudo nano /etc/nginx/sites-available/mikrotik-manager
```

عدل `your-domain.com` باسم النطاق الخاص بك.

```bash
sudo ln -s /etc/nginx/sites-available/mikrotik-manager /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### الخطوة 10: إعداد الصلاحيات

```bash
sudo chown -R www-data:www-data /var/www/mikrotik-manager
sudo chmod -R 755 /var/www/mikrotik-manager
```

### الخطوة 11: تفعيل SSL (اختياري)

```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d your-domain.com
```

## اختبار التثبيت

1. افتح المتصفح وانتقل إلى: `http://your-domain.com`
2. سجل الدخول بـ:
   - Username: `admin`
   - Password: `admin123`
3. قم بتغيير كلمة المرور فوراً!

## استكشاف الأخطاء

### المشكلة: الخدمة لا تعمل

```bash
sudo systemctl status mikrotik-manager
sudo journalctl -u mikrotik-manager -f
```

### المشكلة: Nginx لا يعمل

```bash
sudo nginx -t
sudo tail -f /var/log/nginx/error.log
```

### المشكلة: لا يمكن الاتصال بالراوتر

- تأكد من تفعيل SSH على MikroTik
- تأكد من فتح المنفذ 22 في Firewall
- اختبر الاتصال: `ssh admin@router-ip`

## الأمان

1. **غير كلمة المرور الافتراضية فوراً**
2. **استخدم SSL/HTTPS**
3. **غير SECRET_KEY في app.py**
4. **استخدم Firewall لتقييد الوصول**

```bash
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

## التحديث

```bash
cd /var/www/mikrotik-manager
sudo systemctl stop mikrotik-manager
# نسخ الملفات الجديدة
sudo systemctl start mikrotik-manager
```

---

**تم!** النظام جاهز للاستخدام.


