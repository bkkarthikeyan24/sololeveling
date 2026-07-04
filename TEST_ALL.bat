@echo off
REM Automated Testing Script for Solo Leveling Application
REM Tests Backend, Frontend, and Database connectivity

setlocal enabledelayedexpansion
color 0A
cls

echo.
echo =====================================
echo  Solo Leveling - Automated Test Suite
echo =====================================
echo.

REM Colors aren't easily done in batch, so we'll use text indicators
set PASS=[PASS]
set FAIL=[FAIL]
set SKIP=[SKIP]
set INFO=[INFO]

REM Test counter
set /a test_count=0
set /a pass_count=0
set /a fail_count=0

REM ===== DATABASE TESTS =====
echo.
echo ========== DATABASE LAYER TESTS ==========
echo.

REM Test 1: Check if MySQL container is running
set /a test_count+=1
echo Test %test_count%: Check MySQL container...
docker ps | findstr "solo-leveling-mysql" >nul 2>&1
if !errorlevel! equ 0 (
    echo %PASS% MySQL container is running
    set /a pass_count+=1
) else (
    echo %FAIL% MySQL container is NOT running
    set /a fail_count+=1
)

REM Test 2: Test database connectivity
set /a test_count+=1
echo Test %test_count%: Test database connectivity...
docker exec solo-leveling-mysql mysql -u root -ppassword -e "SELECT 1;" >nul 2>&1
if !errorlevel! equ 0 (
    echo %PASS% Can connect to MySQL
    set /a pass_count+=1
) else (
    echo %FAIL% Cannot connect to MySQL
    set /a fail_count+=1
)

REM Test 3: Check if database exists
set /a test_count+=1
echo Test %test_count%: Check if solo_leveling database exists...
docker exec solo-leveling-mysql mysql -u root -ppassword -e "USE solo_leveling; SELECT 1;" >nul 2>&1
if !errorlevel! equ 0 (
    echo %PASS% Database solo_leveling exists
    set /a pass_count+=1
) else (
    echo %FAIL% Database solo_leveling does NOT exist
    set /a fail_count+=1
)

REM Test 4: Count tables
set /a test_count+=1
echo Test %test_count%: Count database tables...
for /f %%i in ('docker exec solo-leveling-mysql mysql -u root -ppassword solo_leveling -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema=''solo_leveling'';" 2^>nul ^| findstr /r "[0-9]"') do set table_count=%%i
if !table_count! geq 10 (
    echo %PASS% Database has !table_count! tables
    set /a pass_count+=1
) else (
    echo %FAIL% Database has only !table_count! tables (expected 11+)
    set /a fail_count+=1
)

REM ===== BACKEND TESTS =====
echo.
echo ========== BACKEND API TESTS ==========
echo.

REM Test 5: Check if backend container is running
set /a test_count+=1
echo Test %test_count%: Check backend container...
docker ps | findstr "solo-leveling-api" >nul 2>&1
if !errorlevel! equ 0 (
    echo %PASS% Backend container is running
    set /a pass_count+=1
) else (
    echo %FAIL% Backend container is NOT running
    set /a fail_count+=1
)

REM Test 6: Test backend health
set /a test_count+=1
echo Test %test_count%: Test backend health (Swagger UI)...
curl -s -o nul -w "%%{http_code}" http://localhost:8080/swagger-ui.html >temp_response.txt 2>&1
set /p http_code=<temp_response.txt
if "!http_code!"=="200" (
    echo %PASS% Backend responding (HTTP 200)
    set /a pass_count+=1
) else (
    echo %FAIL% Backend returned HTTP !http_code! (expected 200)
    set /a fail_count+=1
)
del temp_response.txt 2>nul

REM Test 7: Test registration endpoint
set /a test_count+=1
echo Test %test_count%: Test registration endpoint...
curl -s -X POST http://localhost:8080/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"username\":\"autotest_!random!\",\"email\":\"autotest@test.com\",\"password\":\"testpass123\"}" ^
  >temp_response.txt 2>&1
findstr /r "username" temp_response.txt >nul 2>&1
if !errorlevel! equ 0 (
    echo %PASS% Registration endpoint working
    set /a pass_count+=1
) else (
    echo %FAIL% Registration endpoint not responding correctly
    set /a fail_count+=1
)
del temp_response.txt 2>nul

REM Test 8: Test public endpoint (no auth)
set /a test_count+=1
echo Test %test_count%: Test public endpoint (GET /api/quests)...
curl -s -o nul -w "%%{http_code}" http://localhost:8080/api/quests >temp_response.txt 2>&1
set /p http_code=<temp_response.txt
if "!http_code!"=="200" (
    echo %PASS% Public endpoint responding (HTTP 200)
    set /a pass_count+=1
) else (
    echo %FAIL% Public endpoint returned HTTP !http_code!
    set /a fail_count+=1
)
del temp_response.txt 2>nul

REM ===== FRONTEND TESTS =====
echo.
echo ========== FRONTEND TESTS ==========
echo.

REM Test 9: Check if frontend container is running
set /a test_count+=1
echo Test %test_count%: Check frontend container...
docker ps | findstr "solo-leveling-web" >nul 2>&1
if !errorlevel! equ 0 (
    echo %PASS% Frontend container is running
    set /a pass_count+=1
) else (
    echo %FAIL% Frontend container is NOT running
    set /a fail_count+=1
)

REM Test 10: Test frontend accessibility
set /a test_count+=1
echo Test %test_count%: Test frontend accessibility...
curl -s -o nul -w "%%{http_code}" http://localhost:8088 >temp_response.txt 2>&1
set /p http_code=<temp_response.txt
if "!http_code!"=="200" (
    echo %PASS% Frontend responding (HTTP 200)
    set /a pass_count+=1
) else (
    echo %FAIL% Frontend returned HTTP !http_code!
    set /a fail_count+=1
)
del temp_response.txt 2>nul

REM ===== RESULTS =====
echo.
echo =====================================
echo  TEST RESULTS
echo =====================================
echo.
echo Total Tests: %test_count%
echo Passed: %pass_count%
echo Failed: %fail_count%
echo.

if !fail_count! equ 0 (
    echo ✓ ALL TESTS PASSED!
    echo.
    echo Your Solo Leveling application is ready for use!
    echo.
    echo Access Points:
    echo   - Backend API:  http://localhost:8080
    echo   - Swagger UI:   http://localhost:8080/swagger-ui.html
    echo   - Frontend:     http://localhost:8088
    echo.
) else (
    echo ✗ SOME TESTS FAILED
    echo.
    echo Please check:
    echo   1. All Docker containers are running: docker ps
    echo   2. View logs: docker-compose logs
    echo   3. Restart services: docker-compose restart
    echo.
)

echo.
pause
endlocal
