# Repp — Android 0.1.0

Primera versión offline para pruebas personales. Aplicación Android con contenedor WebView Java y recursos locales (HTML/CSS/JavaScript); sin servidores, permisos de red ni dependencias JavaScript externas.

## Funciones
- 249 ejercicios originales clasificados por músculo y equipamiento, más ejercicios personalizados.
- Rutinas y carpetas ilimitadas; modificación, duplicado, orden de ejercicios y número de series.
- Sesión persistente con peso, repeticiones, RPE, tipos de serie, notas y temporizador de descanso.
- Cardio por distancia y duración; historial y análisis básico de volumen y mejor carga por sesión.
- Tema oscuro/claro, exportación y restauración JSON mediante selector Android.
- Importación CSV de Hevy con previsualización, correspondencias iniciales y prevención de sesiones duplicadas. Los datos no reconocidos se conservan como ejercicios personalizados.

## Compilación
GitHub Actions > Repp Android APK > Run workflow en rama main. El flujo ejecuta las pruebas Node y compila con JDK 17, Android SDK 35, Gradle 8.9 y AGP 8.7.3. Descarga el archivo Repp-0.1.0-APK de Artifacts y descomprime el APK de depuración.

Local: abrir en Android Studio, sincronizar Gradle y ejecutar assembleDebug. Se requiere Gradle 8.9 o equivalente compatible instalado.
Para previsualizar en PC: abrir app/src/main/assets/index.html en un navegador moderno; los datos del navegador son independientes del APK.

## Notas de primera prueba
- Los datos son locales; exporta una copia antes de desinstalar. La firma de depuración no es una firma de publicación y puede variar entre compilaciones de GitHub.
- Las gráficas contabilizan kg × repeticiones registrados; no multiplican automáticamente por dos el valor de mancuernas. Las series por músculo contabilizan grupos principales y excluyen calentamiento.
- Las rutinas actuales se crean manualmente; el importador inicialmente admite el formato CSV de sesiones Hevy (no rutinas, API ni sincronización). No se ha utilizado el historial personal como datos de prueba.
- Sin demostraciones animadas, cuentas, comunidad ni tienda todavía.
- Las pruebas unitarias se ejecutan con `node --test tests/*.test.js`. Los flujos de interfaz se deben confirmar en el dispositivo.
