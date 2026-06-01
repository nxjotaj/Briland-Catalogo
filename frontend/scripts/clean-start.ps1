# Limpa caches e inicia o Expo (Windows)
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot\..

Write-Host "Limpando caches..." -ForegroundColor Cyan
Remove-Item -Recurse -Force .metro-cache -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force node_modules\.cache -ErrorAction SilentlyContinue

Write-Host "Iniciando Expo (LAN). Use Ctrl+C para parar." -ForegroundColor Green
Write-Host "Web: pressione w  |  URL: http://localhost:8081" -ForegroundColor Yellow
npx expo start --clear --lan
