@echo off
cd /d "%~dp0"

echo Checking Java compiler...
javac -version

if errorlevel 1 (
    echo Java JDK is not installed.
    pause
    exit /b 1
)

echo Compiling Java server...
javac NaukriSaathiServer.java

if errorlevel 1 (
    echo Compilation failed.
    pause
    exit /b 1
)

echo Starting Naukri Saathi...
java NaukriSaathiServer

pause
