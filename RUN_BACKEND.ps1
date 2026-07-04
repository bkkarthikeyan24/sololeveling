# Quick start script for Solo Leveling Backend (PowerShell)

Write-Host "`n===================================="
Write-Host " Solo Leveling Backend - Quick Start"
Write-Host "====================================`n" -ForegroundColor Cyan

# Check if Docker is installed
try {
    $dockerVersion = docker --version 2>$null
    Write-Host "[✓] Docker found: $dockerVersion" -ForegroundColor Green
} catch {
    Write-Host "[✗] Docker is not installed or not in PATH" -ForegroundColor Red
    Write-Host "Please install Docker Desktop from https://www.docker.com/products/docker-desktop" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "`nStarting Docker Compose services (MySQL + API + Frontend)...`n"

# Navigate to project root
Set-Location -Path $PSScriptRoot

# Start Docker Compose
docker-compose up --build

Write-Host "`nServices will be available at:" -ForegroundColor Cyan
Write-Host "  - Backend API:  http://localhost:8080" -ForegroundColor Yellow
Write-Host "  - Swagger UI:   http://localhost:8080/swagger-ui.html" -ForegroundColor Yellow
Write-Host "  - Frontend:     http://localhost:8088" -ForegroundColor Yellow
Write-Host "`n"

Read-Host "Press Enter to exit"
