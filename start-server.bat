@echo off
echo ========================================
echo    مسار النجاح - تشغيل السيرفر المحلي
echo ========================================
echo.
echo السيرفر يعمل على: http://localhost:8080
echo اضغط Ctrl+C لإيقاف السيرفر
echo.
start http://localhost:8080
python -m http.server 8080
pause
