@echo off
rem SERVEUR IA GRATUIT : met en ligne l'agent "activite des poissons" chez Cloudflare (offre gratuite, Workers AI).
rem Aucune cle d'API, aucune carte bancaire. Rien n'est facture : au-dela du quota du jour, l'appli utilise son estimation locale.
rem Tout sur D:. L'adresse du serveur est notee dans .tmp\serveur-ia-url.txt, que deployer-recette.cmd lit (recette seulement).
cd /d D:\Workspaces\spot
set TEMP=D:\Android\Temp
set TMP=D:\Android\Temp
set npm_config_cache=D:\Android\npm-cache
rem Reglages de wrangler (connexion Cloudflare) sur D: plutot que dans C:\Users.
set XDG_CONFIG_HOME=D:\Android\wrangler-config
set WRANGLER_LOG_PATH=D:\Android\wrangler-logs
if not exist .tmp mkdir .tmp
if not exist D:\Android\wrangler-config mkdir D:\Android\wrangler-config

cd server\fish-activity-agent
echo [1/3] Installation de wrangler (outil Cloudflare)...
call npm.cmd install --no-audit --no-fund || (echo ECHEC npm install & pause & exit /b 1)

echo.
echo [2/3] Connexion a Cloudflare : une page s'ouvre dans le navigateur.
echo       Connectez-vous (ou creez un compte gratuit), puis cliquez sur "Allow".
call npx.cmd wrangler whoami > ..\..\.tmp\serveur-ia-whoami.log 2>&1
findstr /i /c:"associated with" ..\..\.tmp\serveur-ia-whoami.log >nul
if errorlevel 1 call npx.cmd wrangler login
call npx.cmd wrangler whoami > ..\..\.tmp\serveur-ia-whoami.log 2>&1
findstr /i /c:"associated with" ..\..\.tmp\serveur-ia-whoami.log >nul
if errorlevel 1 (echo ECHEC : pas connecte a Cloudflare & pause & exit /b 1)

echo.
echo [3/3] Mise en ligne du serveur...
call npx.cmd wrangler deploy > ..\..\.tmp\serveur-ia-deploy.log 2>&1
type ..\..\.tmp\serveur-ia-deploy.log
set URL=
for /f "tokens=*" %%a in ('findstr /r /c:"https://[^ ]*workers\.dev" ..\..\.tmp\serveur-ia-deploy.log') do set LINE=%%a
for %%b in (%LINE%) do (echo %%b | findstr /b "https://" >nul && set URL=%%b)
if "%URL%"=="" (echo ECHEC : adresse du serveur introuvable, voir .tmp\serveur-ia-deploy.log & pause & exit /b 1)
> ..\..\.tmp\serveur-ia-url.txt echo %URL%

echo.
echo TERMINE : serveur IA gratuit en ligne : %URL%
echo Relancez deployer-recette.bat pour que Spot Recette l'utilise.
pause
