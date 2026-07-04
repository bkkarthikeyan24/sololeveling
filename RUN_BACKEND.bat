@echo off
REM Quick start script for Solo Leveling Backend

echo.
echo ====================================
echo  Solo Leveling Backend - Quick Start
echo ====================================
echo.

REM Check if Docker is installed
docker --version >nul 2>&1
if errorlevel 1 (
    echo [!] Docker is not installed or not in PATH
    echo Please install Docker Desktop from https://www.docker.com/products/docker-desktop
    echo.
    pause
    exit /b 1
)

echo [OK] Docker found
echo.
echo Starting Docker Compose services (MySQL + API + Frontend)...
echo.

REM Navigate to project root
cd /d "%~dp0"

REM Start Docker Compose
docker-compose up --build

echo.
echo Services will be available at:
echo   - Backend API: http://localhost:8080
echo   - Swagger UI: http://localhost:8080/swagger-ui.html
echo   - Frontend: http://localhost:8088
echo.

pause
