@echo off
rem Installe (si besoin) et lance Spot sur le telephone branche en USB, puis enregistre une capture d'ecran.
cd /d D:\Workspaces\spot
set PATH=D:\Android\Sdk\platform-tools;%PATH%
adb devices -l > capture-telephone.txt
adb -d get-state || (echo AUCUN TELEPHONE BRANCHE & pause & exit /b 1)
adb -d shell getprop ro.product.cpu.abilist >> capture-telephone.txt 2>&1
adb -d shell getprop ro.build.version.release >> capture-telephone.txt 2>&1
adb -d shell getprop persist.sys.locale >> capture-telephone.txt 2>&1
adb -d shell pm path com.gasmianouar.spotpeche >nul 2>&1 || adb -d install -r android\app\build\outputs\apk\release\app-release.apk >> capture-telephone.txt 2>&1
adb -d shell monkey -p com.gasmianouar.spotpeche -c android.intent.category.LAUNCHER 1 >> capture-telephone.txt 2>&1
timeout /t 15 /nobreak >nul
adb -d exec-out screencap -p > capture-telephone.png
echo Capture enregistree : capture-telephone.png
