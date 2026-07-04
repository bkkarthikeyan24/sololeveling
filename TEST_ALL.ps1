# Automated Testing Script for Solo Leveling Application (PowerShell)
# Tests Backend, Frontend, and Database connectivity

Write-Host "`n" -NoNewline
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host " Solo Leveling - Automated Test Suite" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "`n"

# Counters
[int]$testCount = 0
[int]$passCount = 0
[int]$failCount = 0

function Test-Service {
    param(
        [string]$Name,
        [scriptblock]$TestBlock
    )
    
    $global:testCount++
    Write-Host "Test $($global:testCount): $Name..." -NoNewline
    
    try {
        $result = & $TestBlock
        if ($result) {
            Write-Host " $("`u{2713}") PASS" -ForegroundColor Green
            $global:passCount++
            return $true
        } else {
            Write-Host " $("`u{2717}") FAIL" -ForegroundColor Red
            $global:failCount++
            return $false
        }
    } catch {
        Write-Host " $("`u{2717}") ERROR: $_" -ForegroundColor Red
        $global:failCount++
        return $false
    }
}

# ===== DATABASE TESTS =====
Write-Host "`n========== DATABASE LAYER TESTS ==========" -ForegroundColor Yellow
Write-Host ""

Test-Service "Check MySQL container" {
    $container = docker ps --filter "name=solo-leveling-mysql" --format "{{.Names}}" 2>$null
    return ($null -ne $container -and $container.Length -gt 0)
}

Test-Service "Test database connectivity" {
    $result = docker exec solo-leveling-mysql mysql -u root -ppassword -e "SELECT 1;" 2>$null
    return ($LASTEXITCODE -eq 0)
}

Test-Service "Check if solo_leveling database exists" {
    $result = docker exec solo-leveling-mysql mysql -u root -ppassword -e "USE solo_leveling; SELECT 1;" 2>$null
    return ($LASTEXITCODE -eq 0)
}

Test-Service "Count database tables" {
    $tableCount = docker exec solo-leveling-mysql mysql -u root -ppassword solo_leveling -e `
        "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='solo_leveling';" 2>$null | `
        Select-Object -Last 1 | 
        ForEach-Object { [int]$_.Trim() }
    
    if ($tableCount -ge 10) {
        Write-Host " (found $tableCount tables)" -ForegroundColor Gray -NoNewline
        return $true
    }
    Write-Host " (found $tableCount tables, expected 11+)" -ForegroundColor Gray -NoNewline
    return $false
}

# ===== BACKEND TESTS =====
Write-Host "`n========== BACKEND API TESTS ==========" -ForegroundColor Yellow
Write-Host ""

Test-Service "Check backend container" {
    $container = docker ps --filter "name=solo-leveling-api" --format "{{.Names}}" 2>$null
    return ($null -ne $container -and $container.Length -gt 0)
}

Test-Service "Test backend health (Swagger UI)" {
    $response = Invoke-WebRequest -Uri "http://localhost:8080/swagger-ui.html" -ErrorAction SilentlyContinue
    return ($response.StatusCode -eq 200)
}

Test-Service "Test registration endpoint" {
    $body = @{
        username = "autotest_$(Get-Random)"
        email    = "autotest@test.com"
        password = "testpass123"
    } | ConvertTo-Json
    
    $response = Invoke-WebRequest -Uri "http://localhost:8080/api/auth/register" `
        -Method Post `
        -Headers @{"Content-Type" = "application/json"} `
        -Body $body `
        -ErrorAction SilentlyContinue
    
    return ($response.StatusCode -eq 200 -or $response.StatusCode -eq 201)
}

Test-Service "Test public endpoint (GET /api/quests)" {
    $response = Invoke-WebRequest -Uri "http://localhost:8080/api/quests" -ErrorAction SilentlyContinue
    return ($response.StatusCode -eq 200)
}

# ===== FRONTEND TESTS =====
Write-Host "`n========== FRONTEND TESTS ==========" -ForegroundColor Yellow
Write-Host ""

Test-Service "Check frontend container" {
    $container = docker ps --filter "name=solo-leveling-web" --format "{{.Names}}" 2>$null
    return ($null -ne $container -and $container.Length -gt 0)
}

Test-Service "Test frontend accessibility" {
    $response = Invoke-WebRequest -Uri "http://localhost:8088" -ErrorAction SilentlyContinue
    return ($response.StatusCode -eq 200)
}

# ===== RESULTS =====
Write-Host "`n=====================================" -ForegroundColor Cyan
Write-Host " TEST RESULTS" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

$successRate = if ($testCount -gt 0) { ($passCount / $testCount * 100) } else { 0 }

Write-Host "Total Tests: $testCount"
Write-Host "Passed:      $passCount" -ForegroundColor Green
Write-Host "Failed:      $failCount" -ForegroundColor $(if ($failCount -gt 0) { "Red" } else { "Green" })
Write-Host "Success Rate: $([math]::Round($successRate, 1))%"
Write-Host ""

if ($failCount -eq 0) {
    Write-Host "✓ ALL TESTS PASSED!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Your Solo Leveling application is ready for use!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Access Points:" -ForegroundColor Cyan
    Write-Host "  - Backend API:  http://localhost:8080" -ForegroundColor Yellow
    Write-Host "  - Swagger UI:   http://localhost:8080/swagger-ui.html" -ForegroundColor Yellow
    Write-Host "  - Frontend:     http://localhost:8088" -ForegroundColor Yellow
    Write-Host ""
} else {
    Write-Host "✗ SOME TESTS FAILED" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please check:" -ForegroundColor Yellow
    Write-Host "  1. All Docker containers are running: docker ps" -ForegroundColor Gray
    Write-Host "  2. View logs: docker-compose logs" -ForegroundColor Gray
    Write-Host "  3. Restart services: docker-compose restart" -ForegroundColor Gray
    Write-Host ""
}

Write-Host "Press Enter to exit..."
Read-Host
