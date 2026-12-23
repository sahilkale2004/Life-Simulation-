# One-click rebuild script for Crease & Crown APK
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$apk = $PSScriptRoot
$web = "$apk\assets\web"
$build = "$apk\build"
$bt = "$env:LOCALAPPDATA\Android\Sdk\build-tools\34.0.0"
$platform = "$env:LOCALAPPDATA\Android\Sdk\platforms\android-34\android.jar"
$ks = "$apk\crease-crown.keystore"

# 1. Sync latest web & launcher files
if (Test-Path $web) { Remove-Item -Recurse -Force $web }
New-Item -ItemType Directory -Force -Path "$web\src", "$web\launcher" | Out-Null
Copy-Item "$root\index.html","$root\styles.css","$root\update.json","$root\manifest.webmanifest","$root\sw.js" -Destination $web -Force
Copy-Item "$root\src\*.js" -Destination "$web\src" -Force
Copy-Item "$root\launcher\*" -Destination "$web\launcher" -Force

# 2. Clean & compile
if (Test-Path $build) { Remove-Item -Recurse -Force $build }
New-Item -ItemType Directory -Force -Path "$build\res", "$build\classes", "$build\gen", "$build\dex" | Out-Null

& "$bt\aapt2.exe" compile --dir "$apk\res" -o "$build\res\compiled.zip"
& "$bt\aapt2.exe" link -o "$build\unsigned.apk" -I $platform --manifest "$apk\AndroidManifest.xml" --java "$build\gen" -A "$apk\assets" --auto-add-overlay "$build\res\compiled.zip"
$javaFiles = @(Get-ChildItem -Recurse -Filter "*.java" "$apk\src", "$build\gen" | ForEach-Object { $_.FullName })
& javac -source 8 -target 8 -bootclasspath $platform -d "$build\classes" $javaFiles
$classFiles = @(Get-ChildItem -Recurse -Filter "*.class" "$build\classes" | ForEach-Object { $_.FullName })
& "$bt\d8.bat" --min-api 24 --lib $platform --output "$build\dex" $classFiles

Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::Open("$build\unsigned.apk", "Update")
[System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, "$build\dex\classes.dex", "classes.dex", "Optimal") | Out-Null
$zip.Dispose()

# 3. Normalize Windows backslashes to POSIX forward slashes (/) + keep resources.arsc uncompressed
python -c "
import zipfile
src = zipfile.ZipFile(r'$build\unsigned.apk', 'r')
dst = zipfile.ZipFile(r'$build\unsigned_posix.apk', 'w')
for item in src.infolist():
    data = src.read(item.filename)
    info = zipfile.ZipInfo(item.filename.replace(chr(92), '/'), date_time=item.date_time)
    info.compress_type = zipfile.ZIP_STORED if info.filename == 'resources.arsc' else item.compress_type
    info.external_attr = item.external_attr
    dst.writestr(info, data)
src.close(); dst.close()
"

# 4. Align, sign & verify
& "$bt\zipalign.exe" -f -p 4 "$build\unsigned_posix.apk" "$build\aligned.apk"
& "$bt\apksigner.bat" sign --ks $ks --ks-key-alias creasecrown --ks-pass pass:crease123 --key-pass pass:crease123 --out "$root\CreaseAndCrown.apk" "$build\aligned.apk"
& "$bt\apksigner.bat" verify "$root\CreaseAndCrown.apk"
Write-Host "Built & verified: $root\CreaseAndCrown.apk"
