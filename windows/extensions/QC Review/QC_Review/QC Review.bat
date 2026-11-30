@echo off
rem Starts the local QC Review server and opens it in the browser.
cd /d "%~dp0"
start "" http://localhost:8765
python -I "%~dp0server.py"
