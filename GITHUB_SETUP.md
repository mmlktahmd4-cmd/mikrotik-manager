# دليل رفع المشروع على GitHub

## ⚠️ ملاحظة مهمة:

**GitHub Pages لا يدعم Python/Flask مباشرة!**

GitHub Pages يدعم فقط:
- HTML/CSS/JavaScript (Static)
- Jekyll (Static Site Generator)

لذلك، **لا يمكن تشغيل Flask على GitHub Pages مباشرة**.

---

## ✅ الحلول البديلة:

### 1. رفع الكود على GitHub + تشغيل على VPS (موصى به)

#### خطوات:

**أ) رفع الكود على GitHub:**

```bash
# 1. تهيئة Git
git init

# 2. إضافة الملفات
git add .

# 3. Commit
git commit -m "Initial commit: MikroTik Manager"

# 4. إنشاء Repository على GitHub
# اذهب إلى https://github.com/new
# أنشئ repository جديد باسم "mikrotik-manager"

# 5. ربط المشروع بـ GitHub
git remote add origin https://github.com/your-username/mikrotik-manager.git

# 6. رفع الكود
git branch -M main
git push -u origin main
```

**ب) تشغيل على VPS:**

```bash
# على VPS
git clone https://github.com/your-username/mikrotik-manager.git
cd mikrotik-manager
chmod +x deploy.sh
./deploy.sh
```

---

### 2. استخدام Heroku (مجاني)

```bash
# 1. رفع على GitHub (كما في الأعلى)

# 2. تثبيت Heroku CLI
# https://devcenter.heroku.com/articles/heroku-cli

# 3. Login
heroku login

# 4. إنشاء App
heroku create your-app-name

# 5. رفع الكود
git push heroku main

# 6. فتح التطبيق
heroku open
```

---

### 3. استخدام PythonAnywhere (مجاني)

1. رفع الكود على GitHub
2. سجل في https://www.pythonanywhere.com
3. افتح Bash Console
4. استنسخ المشروع:
   ```bash
   git clone https://github.com/your-username/mikrotik-manager.git
   cd mikrotik-manager
   ```
5. اتبع التعليمات في `DEPLOY.md`

---

### 4. استخدام Render.com (مجاني)

1. رفع الكود على GitHub
2. سجل في https://render.com
3. أنشئ Web Service جديد
4. اختر GitHub Repository
5. Render سيرفع المشروع تلقائياً

---

## 📝 خطوات رفع على GitHub:

### الطريقة 1: عبر Command Line

```bash
# 1. تهيئة Git
git init

# 2. إضافة جميع الملفات
git add .

# 3. Commit
git commit -m "Initial commit"

# 4. إنشاء Repository على GitHub
# اذهب إلى: https://github.com/new
# أدخل اسم: mikrotik-manager
# اختر Public أو Private
# اضغط Create repository

# 5. ربط المشروع
git remote add origin https://github.com/YOUR_USERNAME/mikrotik-manager.git

# 6. رفع الكود
git branch -M main
git push -u origin main
```

### الطريقة 2: عبر GitHub Desktop

1. تثبيت GitHub Desktop
2. File > Add Local Repository
3. اختر مجلد المشروع
4. Publish repository

---

## 🔄 تحديث المشروع:

```bash
# بعد أي تعديلات
git add .
git commit -m "Update: وصف التعديلات"
git push origin main
```

---

## 📦 الملفات المرفوعة:

- ✅ `app.py` - Backend
- ✅ `ssh_manager.py` - SSH Manager
- ✅ `templates/` - HTML Templates
- ✅ `requirements.txt` - Dependencies
- ✅ `DEPLOY.md` - دليل الرفع
- ✅ `.gitignore` - ملفات مستثناة

---

## ⚠️ ملفات لن تُرفع (بسبب .gitignore):

- ❌ `venv/` - Virtual Environment
- ❌ `*.db` - Database files
- ❌ `*.log` - Log files
- ❌ `__pycache__/` - Python cache

---

## 🌐 بعد الرفع:

### خيارات التشغيل:

1. **VPS** (موصى به) - راجع `DEPLOY.md`
2. **Heroku** - مجاني، سهل
3. **PythonAnywhere** - مجاني، جيد للمشاريع الصغيرة
4. **Render.com** - مجاني، سهل

---

## 💡 نصيحة:

**الأفضل:** ارفع الكود على GitHub + شغّل على VPS
- GitHub: لحفظ الكود
- VPS: لتشغيل التطبيق

---

## 📞 للمساعدة:

راجع:
- `DEPLOY.md` - دليل الرفع على VPS
- `README.md` - معلومات المشروع

