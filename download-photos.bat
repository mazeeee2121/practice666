@echo off
cd /d "%~dp0"
where py >nul 2>&1
if errorlevel 1 (
    python download_photos.py
) else (
    py -3 download_photos.py
)
pause
