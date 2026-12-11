# Auto-scans media/ folders, builds lightweight web-optimized images in media/_web/,
# and generates media-manifest.js.
# Triggered by double-clicking "Update My Media.bat"

$ErrorActionPreference = "SilentlyContinue"
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$mediaRoot = Join-Path $root "media"
$webRoot = Join-Path $mediaRoot "_web"

$folders = @(
  "0_Landing_Background_Video",
  "1A_Commercial_Horizontal",
  "1B_Commercial_Vertical",
  "1C_Personal_Horizontal",
  "1D_Personal_Vertical",
  "1_Showreel_Horizontal",
  "1_Showreel_Vertical",
  "2_Photography",
  "3_Illustrator_Posters",
  "4_Before_After",
  "5_Premiere_Pro",
  "6_After_Effects",
  "7_Colour_Grading",
  "8_Sound_Design"
)

foreach ($f in $folders) {
  $p = Join-Path $mediaRoot $f
  if (-not (Test-Path $p)) { New-Item -ItemType Directory -Force -Path $p | Out-Null }
}
foreach ($sub in @("photos", "posters", "grade", "tools")) {
  $wp = Join-Path $webRoot $sub
  if (-not (Test-Path $wp)) { New-Item -ItemType Directory -Force -Path $wp | Out-Null }
}

$imgExts = @(".jpg", ".jpeg", ".png", ".webp")
$vidExts = @(".mp4", ".webm", ".mov", ".m4v")

$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq "image/jpeg" } | Select-Object -First 1
$encParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
$encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]84)

function Get-CleanTitle([string]$fileName, [string]$fallbackPrefix = "", [int]$indexNum = 0) {
  $base = [System.IO.Path]::GetFileNameWithoutExtension($fileName)
  if ($fallbackPrefix -and ($base -match '^(IMG|DSC|PXL|MVIMG|VID)?[_-]?\d+(\s*\(\d+\))?$' -or $base -match '^\d{6,}')) {
    return ("{0} {1:D2}" -f $fallbackPrefix, $indexNum)
  }
  $clean = ($base -replace '[-_]+', ' ')
  $clean = ($clean -replace '\s+', ' ').Trim()
  if ($clean.Length -gt 0) {
    return $clean.Substring(0,1).ToUpper() + $clean.Substring(1)
  }
  return "Untitled"
}

function Get-RelativeWebPath([string]$fullPath) {
  $rel = $fullPath.Substring($root.Length).TrimStart('\', '/')
  return ($rel -replace '\\', '/')
}

function Get-CacheKey([string]$filePath) {
  $info = Get-Item $filePath
  $rawKey = ($filePath + "|" + $info.LastWriteTimeUtc.Ticks + "|" + $info.Length)
  $sha = [System.Security.Cryptography.SHA256]::Create()
  $bytes = [System.Text.Encoding]::UTF8.GetBytes($rawKey)
  $hash = ($sha.ComputeHash($bytes) | ForEach-Object { $_.ToString("x2") }) -join ""
  $sha.Dispose()
  $safeBase = ($info.BaseName -replace '[^a-zA-Z0-9]+', '-').Trim('-').ToLower()
  if ($safeBase.Length -gt 24) { $safeBase = $safeBase.Substring(0, 24) }
  if (-not $safeBase) { $safeBase = "img" }
  return "$safeBase-$($hash.Substring(0, 8))"
}

function Export-WebOptimizedJpg([string]$srcPath, [string]$destDir, [string]$outName, [int]$maxEdge) {
  $destPath = Join-Path $destDir ($outName + ".jpg")
  if (Test-Path $destPath) {
    return $destPath
  }

  $img = [System.Drawing.Image]::FromFile($srcPath)
  $orient = 1
  foreach ($prop in $img.PropertyItems) {
    if ($prop.Id -eq 0x0112 -and $prop.Value.Length -ge 2) {
      $orient = [BitConverter]::ToUInt16($prop.Value, 0)
    }
  }
  if ($orient -eq 3) { $img.RotateFlip([System.Drawing.RotateFlipType]::Rotate180FlipNone) }
  elseif ($orient -eq 6) { $img.RotateFlip([System.Drawing.RotateFlipType]::Rotate90FlipNone) }
  elseif ($orient -eq 8) { $img.RotateFlip([System.Drawing.RotateFlipType]::Rotate270FlipNone) }

  $w = $img.Width
  $h = $img.Height
  $scale = 1.0
  $longEdge = [Math]::Max($w, $h)
  if ($longEdge -gt $maxEdge) { $scale = $maxEdge / [double]$longEdge }

  $newW = [Math]::Max(1, [int][Math]::Round($w * $scale))
  $newH = [Math]::Max(1, [int][Math]::Round($h * $scale))

  $bmp = New-Object System.Drawing.Bitmap($newW, $newH)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.DrawImage($img, 0, 0, $newW, $newH)

  $bmp.Save($destPath, $jpegCodec, $encParams)
  $g.Dispose()
  $bmp.Dispose()
  $img.Dispose()
  return $destPath
}

function Get-PhotoMeta([string]$fullPath) {
  $result = @{
    aspect = "medium"
    lens = "35mm"
    aperture = "f/2.0"
    iso = "ISO 200"
    location = "India"
  }
  try {
    $img = [System.Drawing.Image]::FromFile($fullPath)
    $w = $img.Width
    $h = $img.Height
    $orient = 1

    foreach ($prop in $img.PropertyItems) {
      if ($prop.Id -eq 0x0112 -and $prop.Value.Length -ge 2) {
        $orient = [BitConverter]::ToUInt16($prop.Value, 0)
      }
      elseif ($prop.Id -eq 0x8827 -and $prop.Value.Length -ge 2) {
        $isoVal = [BitConverter]::ToUInt16($prop.Value, 0)
        if ($isoVal -gt 0) { $result.iso = "ISO $isoVal" }
      }
      elseif ($prop.Id -eq 0x829D -and $prop.Value.Length -ge 8) {
        $n = [BitConverter]::ToUInt32($prop.Value, 0)
        $d = [BitConverter]::ToUInt32($prop.Value, 4)
        if ($d -gt 0) { $result.aperture = "f/" + [math]::Round($n / $d, 1) }
      }
      elseif ($prop.Id -eq 0x920A -and $prop.Value.Length -ge 8) {
        $n = [BitConverter]::ToUInt32($prop.Value, 0)
        $d = [BitConverter]::ToUInt32($prop.Value, 4)
        if ($d -gt 0) { $result.lens = ([math]::Round($n / $d, 0)).ToString() + "mm" }
      }
      elseif ($prop.Id -eq 0x0110) {
        $model = ([System.Text.Encoding]::ASCII.GetString($prop.Value)).Trim([char]0).Trim()
        if ($model -eq "ILCE-7CM2") { $result.location = "Sony a7C II" }
        elseif ($model.Length -gt 1) { $result.location = $model }
      }
    }
    $img.Dispose()

    if ($orient -in @(5, 6, 7, 8)) {
      $tmp = $w; $w = $h; $h = $tmp
    }
    $ratio = $w / [double][Math]::Max(1, $h)
    if ($ratio -ge 1.45) { $result.aspect = "wide" }
    elseif ($ratio -ge 1.05) { $result.aspect = "medium" }
    elseif ($ratio -ge 0.72) { $result.aspect = "narrow" }
    else { $result.aspect = "tall" }
  } catch {}
  return $result
}

function Find-MatchingThumb([string]$videoFullPath) {
  $dir = Split-Path -Parent $videoFullPath
  $base = [System.IO.Path]::GetFileNameWithoutExtension($videoFullPath)
  foreach ($ext in $imgExts) {
    $candidate = Join-Path $dir ($base + $ext)
    if (Test-Path $candidate) { return Get-RelativeWebPath $candidate }
  }
  return ""
}

function Get-VideoItems([string]$dirPath, [string]$defaultOrientation, [string]$defaultCategory, [string]$sectionOverride = "") {
  $list = @()
  if (-not (Test-Path $dirPath)) { return $list }
  $files = Get-ChildItem -Path $dirPath -File -Recurse | Where-Object { $vidExts -contains $_.Extension.ToLower() } | Sort-Object Name
  foreach ($file in $files) {
    $orient = $defaultOrientation
    if ($file.FullName -match 'vertical|9x16|9-16|reel|story|bts') { $orient = "vertical" }
    if ($file.FullName -match '1_Showreel_Vertical|Commercial_Vertical|Personal_Vertical') { $orient = "vertical" }
    elseif ($file.FullName -match '1_Showreel_Horizontal|Commercial_Horizontal|Personal_Horizontal|horizontal|landscape|16x9') { $orient = "landscape" }

    $sec = $sectionOverride
    if (-not $sec) {
      if ($file.FullName -match 'Personal|shigmotsav|govyachi|travel') { $sec = "Personal" }
      else { $sec = "Commercial" }
    }

    $catLabel = if ($orient -eq "vertical") { "$sec · Vertical reel" } else { "$sec · Film" }
    if ($defaultCategory -and $defaultCategory -notmatch 'Commercial|Personal') {
      $catLabel = if ($orient -eq "vertical") { "Vertical reel" } else { $defaultCategory }
    }

    $list += [PSCustomObject]@{
      id = ($file.BaseName -replace '[^a-zA-Z0-9]+', '-').ToLower()
      title = Get-CleanTitle $file.Name
      section = $sec
      category = $catLabel
      duration = ""
      orientation = $orient
      videoPath = Get-RelativeWebPath $file.FullName
      thumbnailPath = Find-MatchingThumb $file.FullName
      placeholderStyle = "warm-horizon"
      notes = ""
    }
  }
  return $list
}

# 0. Landing Background Video (full-screen 25% opacity muted loop behind name)
$landingBgDir = Join-Path $mediaRoot "0_Landing_Background_Video"
$landingBgVideo = ""
if (Test-Path $landingBgDir) {
  $bgFile = Get-ChildItem -Path $landingBgDir -File | Where-Object { $vidExts -contains $_.Extension.ToLower() } | Sort-Object Name | Select-Object -First 1
  if ($bgFile) { $landingBgVideo = Get-RelativeWebPath $bgFile.FullName }
}

# 1. Showreel (2 stacked horizontal + 1 vertical)
$allShowreel = @()
$allShowreel += Get-VideoItems (Join-Path $mediaRoot "1A_Commercial_Horizontal") "landscape" "Commercial" "Commercial"
$allShowreel += Get-VideoItems (Join-Path $mediaRoot "1B_Commercial_Vertical") "vertical" "Commercial" "Commercial"
$allShowreel += Get-VideoItems (Join-Path $mediaRoot "1C_Personal_Horizontal") "landscape" "Personal" "Personal"
$allShowreel += Get-VideoItems (Join-Path $mediaRoot "1D_Personal_Vertical") "vertical" "Personal" "Personal"
$allShowreel += Get-VideoItems (Join-Path $mediaRoot "1_Showreel_Horizontal") "landscape" "Commercial" ""
$allShowreel += Get-VideoItems (Join-Path $mediaRoot "1_Showreel_Vertical") "vertical" "Commercial" ""

$hItems = @($allShowreel | Where-Object { $_.orientation -ne "vertical" })
$vItems = @($allShowreel | Where-Object { $_.orientation -eq "vertical" })
$showreelItems = @()
$hi = 0
$vi = 0
while ($hi -lt $hItems.Count -or $vi -lt $vItems.Count) {
  for ($pair = 0; $pair -lt 2; $pair++) {
    if ($hi -lt $hItems.Count) {
      $showreelItems += $hItems[$hi]
      $hi++
    }
  }
  if ($vi -lt $vItems.Count) {
    $showreelItems += $vItems[$vi]
    $vi++
  }
}

# 2. Photography -> auto-optimized into media/_web/photos/ (max 1400px)
$photoCats = @("Travel", "People", "Culture", "Nature", "Commercial")
$photoItems = @()
$photoDir = Join-Path $mediaRoot "2_Photography"
$photoWebDir = Join-Path $webRoot "photos"
$photoFiles = Get-ChildItem -Path $photoDir -File -Recurse | Where-Object { $imgExts -contains $_.Extension.ToLower() } | Sort-Object Name
$keptPhotoFiles = @()
$idx = 0
foreach ($pf in $photoFiles) {
  $cat = $photoCats[$idx % $photoCats.Count]
  $parentName = Split-Path -Leaf (Split-Path -Parent $pf.FullName)
  if ($photoCats -contains $parentName) { $cat = $parentName }
  $meta = Get-PhotoMeta $pf.FullName
  $cacheName = Get-CacheKey $pf.FullName
  $webFile = Export-WebOptimizedJpg $pf.FullName $photoWebDir $cacheName 1400
  $keptPhotoFiles += (Split-Path -Leaf $webFile)
  $photoItems += [PSCustomObject]@{
    id = "photo-$idx"
    title = Get-CleanTitle $pf.Name "Still" ($idx + 1)
    category = $cat
    imagePath = Get-RelativeWebPath $webFile
    aspect = $meta.aspect
    placeholderStyle = "warm-horizon"
    instagramUrl = ""
    exif = [PSCustomObject]@{
      lens = $meta.lens
      aperture = $meta.aperture
      iso = $meta.iso
      location = $meta.location
    }
  }
  $idx++
}
Get-ChildItem -Path $photoWebDir -File | Where-Object { $keptPhotoFiles -notcontains $_.Name } | Remove-Item -Force -ErrorAction SilentlyContinue

# 3. Illustrator Posters -> auto-optimized into media/_web/posters/ (max 1400px)
$posterTabs = @("Posters", "Key Art", "Typography", "Editorial")
$posterItems = @()
$posterDir = Join-Path $mediaRoot "3_Illustrator_Posters"
$posterWebDir = Join-Path $webRoot "posters"
$posterFiles = Get-ChildItem -Path $posterDir -File -Recurse | Where-Object { $imgExts -contains $_.Extension.ToLower() } | Sort-Object Name
$keptPosterFiles = @()
$pIdx = 0
foreach ($af in $posterFiles) {
  $tag = $posterTabs[$pIdx % $posterTabs.Count]
  $parentName = Split-Path -Leaf (Split-Path -Parent $af.FullName)
  if ($posterTabs -contains $parentName) { $tag = $parentName }
  if ($af.Name -match 'story') { $tag = "Key Art" }
  elseif ($af.Name -match 'carousel') { $tag = "Editorial" }
  elseif ($af.Name -match 'understanding') { $tag = "Typography" }

  $webPoster = Export-WebOptimizedJpg $af.FullName $posterWebDir (Get-CacheKey $af.FullName) 1400
  $keptPosterFiles += (Split-Path -Leaf $webPoster)
  $posterItems += [PSCustomObject]@{
    id = "poster-$pIdx"
    title = Get-CleanTitle $af.Name "Poster" ($pIdx + 1)
    category = "$tag · Illustrator"
    filterTag = $tag
    year = (Get-Date).Year.ToString()
    imagePath = Get-RelativeWebPath $webPoster
    placeholderStyle = "bazaar-dusk"
    notes = ""
  }
  $pIdx++
}
Get-ChildItem -Path $posterWebDir -File | Where-Object { $keptPosterFiles -notcontains $_.Name } | Remove-Item -Force -ErrorAction SilentlyContinue

# 4. Before and After -> auto-optimized into media/_web/grade/ (max 1920px)
$baDir = Join-Path $mediaRoot "4_Before_After"
$baWebDir = Join-Path $webRoot "grade"
Get-ChildItem -Path $baWebDir -File | Remove-Item -Force -ErrorAction SilentlyContinue
$baFiles = @(Get-ChildItem -Path $baDir -File | Where-Object { $imgExts -contains $_.Extension.ToLower() } | Sort-Object Name)
$rawPath = ""
$finalPath = ""
$rawSimulated = $false
foreach ($bf in $baFiles) {
  if ($bf.BaseName -match 'raw|before') {
    $rawPath = Get-RelativeWebPath (Export-WebOptimizedJpg $bf.FullName $baWebDir "grade-raw" 1920)
  } elseif ($bf.BaseName -match 'final|after|grade') {
    $finalPath = Get-RelativeWebPath (Export-WebOptimizedJpg $bf.FullName $baWebDir "grade-final" 1920)
  }
}
if ($baFiles.Count -ge 2) {
  if (-not $rawPath) { $rawPath = Get-RelativeWebPath (Export-WebOptimizedJpg $baFiles[0].FullName $baWebDir "grade-raw" 1920) }
  if (-not $finalPath) { $finalPath = Get-RelativeWebPath (Export-WebOptimizedJpg $baFiles[1].FullName $baWebDir "grade-final" 1920) }
} elseif ($baFiles.Count -eq 1) {
  $singleWeb = Get-RelativeWebPath (Export-WebOptimizedJpg $baFiles[0].FullName $baWebDir "grade-final" 1920)
  $rawPath = $singleWeb
  $finalPath = $singleWeb
  $rawSimulated = $true
}

# 5-8. Tool portfolios (Premiere Pro, After Effects, Colour Grading, Sound Design)
$toolsWebDir = Join-Path $webRoot "tools"
$keptToolWebFiles = @()
$toolPrefixIdx = 0

function Get-ToolMediaItems([string]$dirPath, [string]$defaultCategory) {
  $items = @()
  $items += Get-VideoItems $dirPath "landscape" $defaultCategory
  if (Test-Path $dirPath) {
    $videoBases = @{}
    Get-ChildItem -Path $dirPath -File -Recurse | Where-Object { $vidExts -contains $_.Extension.ToLower() } | ForEach-Object {
      $videoBases[$_.BaseName.ToLower()] = $true
    }
    $imgFiles = Get-ChildItem -Path $dirPath -File -Recurse | Where-Object {
      ($imgExts -contains $_.Extension.ToLower()) -and (-not $videoBases.ContainsKey($_.BaseName.ToLower()))
    } | Sort-Object Name
    foreach ($im in $imgFiles) {
      $script:toolPrefixIdx++
      $webImg = Export-WebOptimizedJpg $im.FullName $toolsWebDir (Get-CacheKey $im.FullName) 1400
      $script:keptToolWebFiles += (Split-Path -Leaf $webImg)
      $items += [PSCustomObject]@{
        id = ($im.BaseName -replace '[^a-zA-Z0-9]+', '-').ToLower()
        kind = "poster"
        title = Get-CleanTitle $im.Name $defaultCategory $script:toolPrefixIdx
        category = "$defaultCategory · Still"
        year = (Get-Date).Year.ToString()
        imagePath = Get-RelativeWebPath $webImg
        placeholderStyle = "warm-horizon"
        notes = ""
      }
    }
  }
  return @($items)
}

$premiereItems = @(Get-ToolMediaItems (Join-Path $mediaRoot "5_Premiere_Pro") "Premiere Pro")
$aeItems = @(Get-ToolMediaItems (Join-Path $mediaRoot "6_After_Effects") "After Effects")
$gradeItems = @(Get-ToolMediaItems (Join-Path $mediaRoot "7_Colour_Grading") "Colour grading")
$soundItems = @(Get-ToolMediaItems (Join-Path $mediaRoot "8_Sound_Design") "Sound design")
Get-ChildItem -Path $toolsWebDir -File | Where-Object { $keptToolWebFiles -notcontains $_.Name } | Remove-Item -Force -ErrorAction SilentlyContinue

# Build JS output
$sb = New-Object System.Text.StringBuilder
[void]$sb.AppendLine("// Auto-generated by Update My Media.bat")
[void]$sb.AppendLine("(function () {")
[void]$sb.AppendLine("  if (!window.SITE) return;")

if ($landingBgVideo) {
  $bgEsc = $landingBgVideo.Replace("'", "\'")
  [void]$sb.AppendLine("  if (window.SITE.landing) { window.SITE.landing.ambientVideo = '$bgEsc'; }")
}
if ($showreelItems.Count -gt 0) {
  $json = ConvertTo-Json -InputObject @($showreelItems) -Depth 6
  [void]$sb.AppendLine("  window.SITE.projects = $json;")
}
if ($photoItems.Count -gt 0) {
  $json = ConvertTo-Json -InputObject @($photoItems) -Depth 6
  [void]$sb.AppendLine("  window.SITE.photos = $json;")
}
if ($posterItems.Count -gt 0) {
  $json = ConvertTo-Json -InputObject @($posterItems) -Depth 6
  [void]$sb.AppendLine("  if (window.SITE.toolPortfolios && window.SITE.toolPortfolios['illustrator']) {")
  [void]$sb.AppendLine("    window.SITE.toolPortfolios['illustrator'].items = $json;")
  [void]$sb.AppendLine("  }")
}
if ($rawPath -and $finalPath) {
  $rawEsc = $rawPath.Replace("'", "\'")
  $finalEsc = $finalPath.Replace("'", "\'")
  [void]$sb.AppendLine("  window.SITE.beforeAfter.rawImage = '$rawEsc';")
  [void]$sb.AppendLine("  window.SITE.beforeAfter.finalImage = '$finalEsc';")
  [void]$sb.AppendLine("  window.SITE.beforeAfter.rawSimulated = $(if ($rawSimulated) { 'true' } else { 'false' });")
  if ($rawSimulated) {
    [void]$sb.AppendLine("  window.SITE.beforeAfter.caption = 'Shot on Sony a7C II. Flat ungraded profile compared with finished grade.';")
  }
}
if ($premiereItems.Count -gt 0) {
  $json = ConvertTo-Json -InputObject @($premiereItems) -Depth 6
  [void]$sb.AppendLine("  if (window.SITE.toolPortfolios && window.SITE.toolPortfolios['premiere-pro']) {")
  [void]$sb.AppendLine("    window.SITE.toolPortfolios['premiere-pro'].items = $json;")
  [void]$sb.AppendLine("  }")
}
if ($aeItems.Count -gt 0) {
  $json = ConvertTo-Json -InputObject @($aeItems) -Depth 6
  [void]$sb.AppendLine("  if (window.SITE.toolPortfolios && window.SITE.toolPortfolios['after-effects']) {")
  [void]$sb.AppendLine("    window.SITE.toolPortfolios['after-effects'].items = $json;")
  [void]$sb.AppendLine("  }")
}
if ($gradeItems.Count -gt 0) {
  $json = ConvertTo-Json -InputObject @($gradeItems) -Depth 6
  [void]$sb.AppendLine("  if (window.SITE.toolPortfolios && window.SITE.toolPortfolios['colour-grading']) {")
  [void]$sb.AppendLine("    window.SITE.toolPortfolios['colour-grading'].items = $json;")
  [void]$sb.AppendLine("  }")
}
if ($soundItems.Count -gt 0) {
  $json = ConvertTo-Json -InputObject @($soundItems) -Depth 6
  [void]$sb.AppendLine("  if (window.SITE.toolPortfolios && window.SITE.toolPortfolios['sound-design']) {")
  [void]$sb.AppendLine("    window.SITE.toolPortfolios['sound-design'].items = $json;")
  [void]$sb.AppendLine("  }")
}

[void]$sb.AppendLine("})();")

$outFile = Join-Path $root "media-manifest.js"
[System.IO.File]::WriteAllText($outFile, $sb.ToString(), [System.Text.UTF8Encoding]::new($false))

$webTotalMB = [math]::Round(((Get-ChildItem $webRoot -Recurse -File | Measure-Object -Property Length -Sum).Sum) / 1MB, 2)
Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host " Media updated & web-optimized!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host " Landing BG video  : $(if ($landingBgVideo) { $landingBgVideo } else { 'None yet (drop 10-15s clip in 0_Landing_Background_Video)' })"
Write-Host " Showreel videos   : $($showreelItems.Count)"
Write-Host " Photography stills: $($photoItems.Count) (optimized web cache: $webTotalMB MB total)"
Write-Host " Illustrator items : $($posterItems.Count)"
Write-Host " Before/After      : $(if ($rawPath -and $finalPath) { if ($rawSimulated) { 'Ready (1 photo with flat-log simulation)' } else { 'Ready (2 photos)' } } else { 'Using built-in placeholder' })"
Write-Host " Premiere Pro clips: $($premiereItems.Count)"
Write-Host " After Effects     : $($aeItems.Count)"
Write-Host " Colour Grading    : $($gradeItems.Count)"
Write-Host " Sound Design      : $($soundItems.Count)"
