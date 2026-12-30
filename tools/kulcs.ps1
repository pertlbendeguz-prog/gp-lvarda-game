# Lovarda Tycoon: feltöltési kulcs a Google Play Áruházhoz (egyszer kell, lásd GOOGLE_PLAY.md).
# Indítás: Start menü, „PowerShell”, és az ablakba ezt az egy sort kell beilleszteni:
#   irm https://raw.githubusercontent.com/pertlbendeguz-prog/gp-lvarda-game/main/tools/kulcs.ps1 | iex
# A kulcs a te gépeden készül, a Dokumentumok mappába kerül, és onnan csak te másolod tovább a GitHub titkai közé.
$ErrorActionPreference = 'Stop'
$mappa = Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'Lovarda-kulcs'
$fajl = Join-Path $mappa 'feltoltes.p12'
$jelszoFajl = Join-Path $mappa 'jelszo.txt'
$titkok = 'https://github.com/pertlbendeguz-prog/gp-lvarda-game/settings/secrets/actions/new'

if ((Test-Path $fajl) -and (Test-Path $jelszoFajl)) {
    Write-Host "Már van kulcsod, azt használjuk: $mappa" -ForegroundColor Yellow
    $jelszo = (Get-Content $jelszoFajl -Raw).Trim()
} else {
    New-Item -ItemType Directory -Force $mappa | Out-Null
    $b = New-Object byte[] 32
    [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b)
    $jelszo = [Convert]::ToBase64String($b) -replace '[^A-Za-z0-9]', ''
    $c = New-SelfSignedCertificate -Type Custom -Subject 'CN=Lovarda Tycoon' -FriendlyName 'feltoltes' `
        -KeyAlgorithm RSA -KeyLength 4096 -HashAlgorithm SHA256 -KeyExportPolicy Exportable -KeyUsage DigitalSignature `
        -CertStoreLocation 'Cert:\CurrentUser\My' -NotAfter (Get-Date).AddYears(30)
    Export-PfxCertificate -Cert $c -FilePath $fajl -Password (ConvertTo-SecureString $jelszo -AsPlainText -Force) | Out-Null
    Set-Content $jelszoFajl $jelszo -Encoding Ascii
    Remove-Item "Cert:\CurrentUser\My\$($c.Thumbprint)" -DeleteKey
    Write-Host "Kész a kulcs: $mappa" -ForegroundColor Green
}

Set-Clipboard ([Convert]::ToBase64String([IO.File]::ReadAllBytes($fajl)))
Start-Process $titkok
Write-Host ''
Write-Host '1. A megnyílt GitHub-oldalon:' -ForegroundColor Cyan
Write-Host '     Name:   PLAY_KULCS'
Write-Host '     Secret: kattints bele, és Ctrl+V (a kulcs már a vágólapon van), aztán Add secret'
Read-Host 'Ha megvan, nyomj Entert' | Out-Null

Set-Clipboard $jelszo
Start-Process $titkok
Write-Host ''
Write-Host '2. Az újra megnyílt oldalon:' -ForegroundColor Cyan
Write-Host '     Name:   PLAY_JELSZO'
Write-Host '     Secret: kattints bele, és Ctrl+V (most a jelszó van a vágólapon), aztán Add secret'
Read-Host 'Ha megvan, nyomj Entert' | Out-Null

Set-Clipboard ' '
Write-Host ''
Write-Host 'Kész. A Lovarda-kulcs mappáról csinálj másolatot pendrive-ra vagy a saját felhődbe, és ne küldd el senkinek.' -ForegroundColor Green
