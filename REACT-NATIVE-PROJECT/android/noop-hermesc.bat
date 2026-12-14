@echo off
setlocal enabledelayedexpansion
set "NEXT_IS_OUT=0"
set "DST="
set "SRC="
for %%A in (%*) do (
  if "!NEXT_IS_OUT!"=="1" (
    set "DST=%%~A"
    set "NEXT_IS_OUT=0"
  ) else if "%%~A"=="-out" (
    set "NEXT_IS_OUT=1"
  ) else (
    set "SRC=%%~A"
  )
)
if not defined DST exit /b 2
if not defined SRC exit /b 3
set "DST=%DST:/=\%"
set "SRC=%SRC:/=\%"
copy /Y "%SRC%" "%DST%" >nul
exit /b %ERRORLEVEL%
