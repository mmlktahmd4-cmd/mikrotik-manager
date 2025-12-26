#!/bin/bash
# Script لإعداد ورفع المشروع على GitHub

echo "=== MikroTik Manager - GitHub Setup ==="
echo ""

# التحقق من Git
if ! command -v git &> /dev/null; then
    echo "❌ Git غير مثبت. يرجى تثبيته أولاً."
    exit 1
fi

echo "✅ Git موجود"
echo ""

# تهيئة Git إذا لم يكن موجوداً
if [ ! -d .git ]; then
    echo "تهيئة Git repository..."
    git init
    echo "✅ تم تهيئة Git"
else
    echo "✅ Git repository موجود"
fi

echo ""
echo "📝 خطوات رفع المشروع على GitHub:"
echo ""
echo "1. اذهب إلى: https://github.com/new"
echo "2. أنشئ repository جديد باسم 'mikrotik-manager'"
echo "3. انسخ رابط Repository"
echo ""
echo "4. نفذ الأوامر التالية:"
echo ""
echo "   git add ."
echo "   git commit -m 'Initial commit: MikroTik Manager'"
echo "   git branch -M main"
echo "   git remote add origin https://github.com/YOUR_USERNAME/mikrotik-manager.git"
echo "   git push -u origin main"
echo ""
echo "⚠️  ملاحظة: GitHub Pages لا يدعم Flask!"
echo "   استخدم VPS أو Heroku أو PythonAnywhere لتشغيل التطبيق"
echo ""
echo "راجع ملف GITHUB_SETUP.md للتفاصيل الكاملة"

