$ErrorActionPreference = 'Stop'
Set-Location -Path $PSScriptRoot

$venvPath = Join-Path $PSScriptRoot '.venv'
$python = Join-Path $venvPath 'Scripts\python.exe'

if (-not (Test-Path -Path $venvPath)) {
    Write-Host 'Creating virtual environment .venv...'
    python -m venv .venv
}

if (-not (Test-Path -Path $python)) {
    throw 'Virtual environment Python was not found. Ensure Python is installed and accessible.'
}

Write-Host 'Installing dependencies into virtual environment...'
& $python -m pip install --upgrade pip
& $python -m pip install -r requirements.txt

Write-Host 'Starting recommender service on http://127.0.0.1:9000'
$env:RECOMMENDER_API_KEY = 'change_this_to_a_secret'
& $python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 9000
