@echo off
rem RECETTE : compile l'appli "Spot Recette" (2e appli, a cote de Spot) et l'installe sur le telephone branche en USB.
rem Mode test : sans serveur ni connexion. Ne touche pas a l'appli de production. Tout sur D:.
cd /d D:\Workspaces\spot
set JAVA_HOME=D:\Android\jbr
set ANDROID_HOME=D:\Android\Sdk
set ANDROID_SDK_ROOT=D:\Android\Sdk
set ANDROID_USER_HOME=D:\Android\userhome
set ANDROID_EMULATOR_HOME=D:\Android\userhome
set ANDROID_AVD_HOME=D:\Android\userhome\avd
set GRADLE_USER_HOME=D:\Android\gradle
set TEMP=D:\Android\Temp
set TMP=D:\Android\Temp
set JAVA_TOOL_OPTIONS=-Djava.io.tmpdir=D:\Android\Temp
set npm_config_cache=D:\Android\npm-cache
set __UNSAFE_EXPO_HOME_DIRECTORY=D:\Android\expo-home
set PATH=D:\Android\jbr\bin;D:\Android\Sdk\platform-tools;%PATH%
rem MODE TEST : sans serveur (donnees sur le telephone) et sans ecran de connexion (compte demo).
rem Pour le serveur Supabase : remplir les 2 lignes ci-dessous et vider SKIP_LOGIN.
set EXPO_PUBLIC_SUPABASE_URL=
set EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
set EXPO_PUBLIC_SKIP_LOGIN=1
rem Serveur IA gratuit (activite des poissons) : adresse notee par deployer-serveur-ia.cmd. Absent = estimation locale.
set EXPO_PUBLIC_SPOT_AI_URL=
if exist .tmp\serveur-ia-url.txt set /p EXPO_PUBLIC_SPOT_AI_URL=<.tmp\serveur-ia-url.txt
set NODE_ENV=production
set APP_VARIANT=recette
rem Pas de question sur les fichiers git modifies pendant le prebuild --clean.
set EXPO_NO_GIT_STATUS=1
if not exist .tmp mkdir .tmp

rem Branche a compiler (vide = garder la branche actuelle), ex. : set BRANCH=main
set BRANCH=main
if not "%BRANCH%"=="" (
  echo [0/5] Recuperation de la branche %BRANCH%...
  git fetch origin %BRANCH% || (echo ECHEC git fetch & pause & exit /b 1)
  git checkout %BRANCH% || (echo ECHEC git checkout : fichiers modifies en conflit ? & pause & exit /b 1)
  git pull --ff-only origin %BRANCH%
)

echo [1/5] Fermeture de l'emulateur (memoire)...
adb emu kill >nul 2>&1
timeout /t 5 /nobreak >nul

echo [2/5] Telephone branche ?
adb start-server >nul 2>&1
adb devices -l
adb -d get-state >nul 2>&1
if errorlevel 1 (
  echo.
  echo AUCUN TELEPHONE : activez "Debogage USB" dans Options pour les developpeurs,
  echo rebranchez le cable et acceptez "Autoriser le debogage USB" sur le telephone.
  pause & exit /b 1
)
for /f "delims=" %%A in ('adb -d shell getprop ro.product.cpu.abi') do set ABI=%%A
echo Processeur du telephone : %ABI%

echo [3/5] Compilation de la version de recette (15 a 25 min, journal : .tmp\build-recette.log)...
rem --clean : le dossier android est regenere avec l'identifiant de la recette.
call npx.cmd expo prebuild --platform android --no-install --clean > .tmp\build-recette.log 2>&1 || (echo ECHEC prebuild : voir .tmp\build-recette.log & pause & exit /b 1)
cd android
rem Libere la memoire : arrete les processus Gradle et Kotlin restes d'une compilation precedente.
call gradlew.bat --stop >nul 2>&1
wmic process where "name='java.exe' and commandline like '%%KotlinCompileDaemon%%'" call terminate >nul 2>&1
timeout /t 5 /nobreak >nul
call gradlew.bat app:assembleRelease -x lint -x test --build-cache --max-workers=2 -PreactNativeArchitectures=%ABI% >> ..\.tmp\build-recette.log 2>&1
if errorlevel 1 (cd .. & echo ECHEC de la compilation : voir .tmp\build-recette.log & pause & exit /b 1)
cd ..
echo Compilation OK.

echo [4/5] Installation sur le telephone...
adb -d install -r android\app\build\outputs\apk\release\app-release.apk
if errorlevel 1 (
  echo Installation refusee : une ancienne version signee autrement est peut-etre installee.
  echo Desinstallez Spot Recette du telephone puis relancez ce script.
  pause & exit /b 1
)

echo [5/5] Lancement de Spot Recette sur le telephone...
adb -d shell monkey -p com.gasmianouar.spotpeche.recette -c android.intent.category.LAUNCHER 1 >nul 2>&1
echo.
echo TERMINE : Spot Recette est installe et lance sur le telephone (l'appli Spot n'a pas ete touchee).
pause
