@echo off
rem VERSION GOOGLE PLAY : enregistre chez Expo (EAS, environnement "production") l'adresse et la cle PUBLIABLE
rem du serveur Supabase de production. A faire une seule fois (ou si le projet Supabase change).
rem JAMAIS la cle secrete / service_role : uniquement la cle sb_publishable_...
cd /d D:\Workspaces\spot
set npm_config_cache=D:\Android\npm-cache
echo Connexion au compte Expo (une fenetre peut s'ouvrir)...
call npx.cmd eas-cli@latest whoami >nul 2>&1 || call npx.cmd eas-cli@latest login || (echo ECHEC connexion Expo & pause & exit /b 1)
echo.
set /p SUPA_URL=Adresse du projet Supabase (https://xxxx.supabase.co) : 
set /p SUPA_KEY=Cle PUBLIABLE Supabase (sb_publishable_...) : 
if "%SUPA_URL%"=="" (echo Adresse vide : rien n'est enregistre. & pause & exit /b 1)
if "%SUPA_KEY%"=="" (echo Cle vide : rien n'est enregistre. & pause & exit /b 1)
echo %SUPA_KEY% | findstr /i "secret service_role" >nul && (echo Ceci ressemble a la cle SECRETE : refuse. Utilisez la cle sb_publishable_... & pause & exit /b 1)
call npx.cmd eas-cli@latest env:set --name EXPO_PUBLIC_SUPABASE_URL --value "%SUPA_URL%" --environment production --visibility plaintext || (echo ECHEC enregistrement de l'adresse & pause & exit /b 1)
call npx.cmd eas-cli@latest env:set --name EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY --value "%SUPA_KEY%" --environment production --visibility plaintext || (echo ECHEC enregistrement de la cle & pause & exit /b 1)
echo.
echo TERMINE : variables enregistrees. Vous pouvez lancer publier-play.bat.
pause
