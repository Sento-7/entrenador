# Publica "Entrenador" en GitHub Pages (repositorio público "entrenador").
# Lo ejecuta PUBLICAR-EN-GITHUB.bat del escritorio. La autorización en GitHub
# la hace la persona en su navegador (su cuenta), nadie más toca su contraseña.
#
# OJO Windows PowerShell 5.1: con $ErrorActionPreference='Stop', los avisos por
# stderr de programas nativos (gh, git) se convierten en errores fatales y el
# script se cerraba al instante. Por eso aquí se usa 'Continue' y se comprueba
# $LASTEXITCODE tras cada comando nativo importante.
$ErrorActionPreference = 'Continue'
$PSNativeCommandUseErrorActionPreference = $false
Set-Location $PSScriptRoot

function Refresh-Path {
  $machine = [System.Environment]::GetEnvironmentVariable('Path', 'Machine')
  $userPath = [System.Environment]::GetEnvironmentVariable('Path', 'User')
  $env:Path = "$machine;$userPath"
}
function Ensure-Tool($name, $wingetId) {
  Refresh-Path
  if (-not (Get-Command $name -ErrorAction SilentlyContinue)) {
    Write-Host "Instalando $name ..." -ForegroundColor Cyan
    winget install -e --id $wingetId --scope user --silent --accept-package-agreements --accept-source-agreements | Out-Null
    Refresh-Path
  }
}

Ensure-Tool gh GitHub.cli
Ensure-Tool git Git.Git

Write-Host "`n[Paso 1 de 3] Comprobando tu sesión en GitHub..." -ForegroundColor Cyan
gh auth status *> $null
if ($LASTEXITCODE -ne 0) {
  Write-Host "Te abro el navegador: entra en tu cuenta de GitHub (o crea una gratis)," -ForegroundColor Yellow
  Write-Host "pega el código que sale AQUÍ ABAJO y pulsa «Authorize» en verde." -ForegroundColor Yellow
  Write-Host "Si te pide pulsar ENTER en esta ventana, hazlo. NO cierres esta ventana negra.`n" -ForegroundColor Yellow
  gh auth login --hostname github.com --git-protocol https --web
  if ($LASTEXITCODE -ne 0) {
    Write-Host "`nLa autorización no se completó. Vuelve a intentarlo: entra en https://github.com/login/device , pega el código y autoriza. Luego ejecuta otra vez PUBLICAR-EN-GITHUB.bat" -ForegroundColor Red
    exit 1
  }
}
$user = (gh api user --jq .login).Trim()
Write-Host "[Paso 2 de 3] Sesión confirmada ($user). Subiendo la app..." -ForegroundColor Cyan

if (-not (Test-Path .git)) {
  git init -b main | Out-Null
  $name = (gh api user --jq '.name // .login').Trim()
  git config user.name $name
  git config user.email "$user@users.noreply.github.com"
}
git add -A
$pending = git status --porcelain
if ($pending) { git commit -m "Entrenador: sesiones, ejercicios y equipo (app local instalable)" | Out-Null }

$repo = "entrenador"
gh repo view "$user/$repo" *> $null
if ($LASTEXITCODE -eq 0) {
  Write-Host "El repositorio ya existe: actualizo su contenido." -ForegroundColor Yellow
  if (-not (git remote get-url origin 2>$null)) { git remote add origin "https://github.com/$user/$repo.git" }
  git push -u origin main
} else {
  gh repo create $repo --public --source=. --remote=origin --push --description "Entrenador: disena sesiones, guarda ejercicios y registra la asistencia de tu equipo. Sin cuenta, todo en tu telefono."
}

Write-Host "[Paso 3 de 3] Activando GitHub Pages..." -ForegroundColor Cyan
gh api "repos/$user/$repo/pages" -X POST -F "source[branch]=main" -F "source[path]=/" *> $null
$url = "https://$user.github.io/$repo/"
$url | Out-File -FilePath (Join-Path $PSScriptRoot "ENTRENADOR-URL.txt") -Encoding utf8

Write-Host "`n========================================" -ForegroundColor Green
Write-Host "LISTO Publicada en:" -ForegroundColor Green
Write-Host $url -ForegroundColor Yellow
Write-Host "En 1-2 minutos estará activa. Abre esa dirección en tu móvil" -ForegroundColor Cyan
Write-Host "y usa «Añadir a pantalla de inicio» para tener el icono de la app."
Write-Host "========================================"
