# دليل سريع لرفع MikroTik Manager

## 🚀 رفع سريع على VPS

### الخطوة 1: ارفع الملفات
استخدم SCP أو FTP لرفع جميع الملفات إلى VPS:
```bash
scp -r * root@your-server-ip:/var/www/mikrotik-manager/
```

### الخطوة 2: نفذ Script الرفع
```bash
chmod +x deploy.sh
./deploy.sh
```

### الخطوة 3: افتح الموقع
افتح المتصفح: `http://your-server-ip`

---

## 📝 رفع يدوي

### 1. تثبيت المتطلبات:
```bash
apt update
apt install python3 python3-pip python3-venv nginx supervisor -y
```

### 2. إعداد المشروع:
```bash
cd /var/www/mikrotik-manager
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 3. إعداد Supervisor:
انظر ملف `DEPLOY.md` للتفاصيل

### 4. إعداد Nginx:
انظر ملف `DEPLOY.md` للتفاصيل

---

## 🌐 استضافة Python

### PythonAnywhere:
1. سجل في https://www.pythonanywhere.com
2. ارفع الملفات عبر Files tab
3. عدل WSGI configuration
4. Reload

### Heroku:
```bash
heroku create your-app-name
git push heroku main
```

---

## ⚙️ إعدادات Production

في `app.py`، غيّر:
```python
app.run(debug=False, host='127.0.0.1', port=5000)
```

---

## 🔒 الأمان

1. استخدم SSL (Let's Encrypt)
2. غيّر SECRET_KEY
3. استخدم Firewall
4. احفظ نسخة احتياطية

---

## 📞 الدعم

راجع `DEPLOY.md` للتفاصيل الكاملة

