# Servidor local simples para o English Trainer (http://127.0.0.1:8765)
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$port = 8765
$l = [System.Net.HttpListener]::new(); $l.Prefixes.Add("http://127.0.0.1:$port/"); $l.Prefixes.Add("http://localhost:$port/"); $l.Start()
$mime = @{'.html'='text/html; charset=utf-8';'.js'='text/javascript; charset=utf-8';'.css'='text/css; charset=utf-8';'.webmanifest'='application/manifest+json';'.svg'='image/svg+xml';'.json'='application/json; charset=utf-8'}
Write-Host "English Trainer rodando em http://127.0.0.1:$port/  (feche esta janela para parar)"
Start-Process "http://127.0.0.1:$port/"
while ($l.IsListening) {
  $c = $l.GetContext(); $p = $c.Request.Url.LocalPath; if ($p -eq '/') { $p = '/index.html' }
  $f = Join-Path $root ($p.TrimStart('/'))
  if ((Test-Path $f -PathType Leaf) -and $f.StartsWith($root)) { $b = [IO.File]::ReadAllBytes($f); $c.Response.ContentType = $mime[[IO.Path]::GetExtension($f)]; $c.Response.OutputStream.Write($b,0,$b.Length) }
  else { $c.Response.StatusCode = 404 }
  $c.Response.Close()
}
