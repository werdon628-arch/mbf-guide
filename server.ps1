param([int]$Port = 8080)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$mime = @{
  ".html"  = "text/html; charset=utf-8"
  ".css"   = "text/css; charset=utf-8"
  ".js"    = "application/javascript; charset=utf-8"
  ".json"  = "application/json; charset=utf-8"
  ".jpg"   = "image/jpeg"
  ".jpeg"  = "image/jpeg"
  ".png"   = "image/png"
  ".svg"   = "image/svg+xml"
  ".ico"   = "image/x-icon"
  ".woff2" = "font/woff2"
  ".txt"   = "text/plain; charset=utf-8"
}
$statusText = @{
  200 = "OK"; 400 = "Bad Request"; 403 = "Forbidden"; 404 = "Not Found"; 405 = "Method Not Allowed"; 500 = "Internal Server Error"
}

function Send-Response {
  param($Stream, [int]$Status, [string]$ContentType, [byte[]]$Body, [bool]$HeadOnly, [string]$Cache)
  $len = 0
  if ($Body) { $len = $Body.Length }
  $lines = @(
    "HTTP/1.1 $Status $($statusText[$Status])",
    "Content-Type: $ContentType",
    "Content-Length: $len",
    "Cache-Control: $Cache",
    "X-Content-Type-Options: nosniff",
    "Connection: close"
  )
  $head = [System.Text.Encoding]::ASCII.GetBytes(($lines -join "`r`n") + "`r`n`r`n")
  $Stream.Write($head, 0, $head.Length)
  if (-not $HeadOnly -and $Body -and $len -gt 0) {
    $Stream.Write($Body, 0, $len)
  }
  $Stream.Flush()
}

$listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $Port)
$listener.Start()
$log = Join-Path $root "server.log"
"started $(Get-Date -Format s) on http://localhost:$Port root=$root" | Add-Content -LiteralPath $log -Encoding UTF8

while ($true) {
  $client = $null
  try {
    $client = $listener.AcceptTcpClient()
    $client.ReceiveTimeout = 4000
    $client.SendTimeout = 4000
    $stream = $client.GetStream()
    $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::ASCII, $false, 8192, $true)
    $requestLine = $reader.ReadLine()
    if ([string]::IsNullOrWhiteSpace($requestLine)) { $client.Close(); continue }
    while ($true) {
      $line = $reader.ReadLine()
      if ([string]::IsNullOrEmpty($line)) { break }
    }
    $parts = $requestLine.Split(" ")
    $method = $parts[0].ToUpperInvariant()
    $rawUrl = $parts[1]
    $headOnly = ($method -eq "HEAD")
    if ($method -ne "GET" -and $method -ne "HEAD") {
      $body = [System.Text.Encoding]::UTF8.GetBytes("Method Not Allowed")
      Send-Response -Stream $stream -Status 405 -ContentType "text/plain; charset=utf-8" -Body $body -HeadOnly $headOnly -Cache "no-store"
      $client.Close(); continue
    }

    $path = $rawUrl.Split("?")[0].Split("#")[0]
    try { $path = [System.Uri]::UnescapeDataString($path) } catch { }
    if ($path -eq "/" -or $path -eq "") { $path = "/index.html" }
    $rel = $path.TrimStart("/").Replace("/", "\")
    $full = [System.IO.Path]::GetFullPath((Join-Path $root $rel))
    $rootFull = [System.IO.Path]::GetFullPath($root)
    if (-not $full.StartsWith($rootFull, [System.StringComparison]::OrdinalIgnoreCase)) {
      $body = [System.Text.Encoding]::UTF8.GetBytes("Forbidden")
      Send-Response -Stream $stream -Status 403 -ContentType "text/plain; charset=utf-8" -Body $body -HeadOnly $headOnly -Cache "no-store"
      $client.Close(); continue
    }

    $status = 200
    if (-not (Test-Path -LiteralPath $full -PathType Leaf)) {
      $ext = [System.IO.Path]::GetExtension($full).ToLowerInvariant()
      if ($ext -eq "" -or $ext -eq ".html") {
        # SPA-фолбэк: неизвестный путь отдаёт главную страницу
        $full = Join-Path $root "index.html"
      } else {
        $status = 404
      }
    }

    if ($status -eq 404) {
      $body = [System.Text.Encoding]::UTF8.GetBytes("Not Found")
      Send-Response -Stream $stream -Status 404 -ContentType "text/plain; charset=utf-8" -Body $body -HeadOnly $headOnly -Cache "no-store"
    } else {
      $ext = [System.IO.Path]::GetExtension($full).ToLowerInvariant()
      $ct = $mime[$ext]
      if (-not $ct) { $ct = "application/octet-stream" }
      $cache = if ($ext -eq ".jpg" -or $ext -eq ".png" -or $ext -eq ".woff2" -or $ext -eq ".svg") { "public, max-age=604800" } else { "no-cache" }
      $bytes = [System.IO.File]::ReadAllBytes($full)
      Send-Response -Stream $stream -Status 200 -ContentType $ct -Body $bytes -HeadOnly $headOnly -Cache $cache
    }
    $client.Close()
  } catch {
    $msg = "$(Get-Date -Format s) ERROR: $($_.Exception.Message)"
    try { Add-Content -LiteralPath (Join-Path $root "server-error.log") -Value $msg -Encoding UTF8 } catch { }
    if ($client) { try { $client.Close() } catch { } }
  }
}
