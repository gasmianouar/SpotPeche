@echo off
rem VERSION GOOGLE PLAY : compile Spot (la vraie appli, pas la recette) sur les serveurs d'Expo (EAS)
rem et produit le fichier .aab signe a envoyer dans la Play Console. Rien n'est compile sur ce PC.
rem Avant la 1re fois : configurer-supabase-production.bat
cd /d D:\Workspaces\spot
set npm_config_cache=D:\Android\npm-cache
rem On vide les reglages de test qui pourraient rester dans cette fenetre.
set APP_VARIANT=
set EXPO_PUBLIC_SKIP_LOGIN=
set EXPO_NO_GIT_STATUS=

echo [1/3] Connexion au compte Expo...
call npx.cmd eas-cli@latest whoami >nul 2>&1 || call npx.cmd eas-cli@latest login || (echo ECHEC connexion Expo & pause & exit /b 1)

echo [2/3] Variables du serveur pour la version Google Play :
call npx.cmd eas-cli@latest env:list --environment production
echo Si EXPO_PUBLIC_SUPABASE_URL et EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY n'apparaissent pas,
echo fermez cette fenetre et lancez d'abord configurer-supabase-production.bat.
pause

echo [3/3] Compilation sur les serveurs d'Expo (15 a 40 min).
echo La 1re fois : repondez OUI pour creer le projet EAS et pour generer la cle de signature Android.
echo Cette cle est gardee par Expo : ne la supprimez jamais, toutes les mises a jour doivent etre signees avec elle.
call npx.cmd eas-cli@latest build --platform android --profile production || (echo ECHEC de la compilation : voir le lien du journal ci-dessus & pause & exit /b 1)
echo.
echo TERMINE : telechargez le fichier .aab depuis le lien ci-dessus, puis envoyez-le dans la Play Console
echo (Tests ^> Test ferme ^> Creer une release).
pause
