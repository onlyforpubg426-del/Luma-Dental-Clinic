$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
function Read-PageSample([string]$file) {
  $image=[System.Drawing.Bitmap]::new((Resolve-Path -LiteralPath $file).Path)
  try {
    $thumb=[System.Drawing.Bitmap]::new($image,[int]($image.Width/8),[int]($image.Height/8))
    try {
      $region=[Drawing.Rectangle]::new(0,0,$thumb.Width,$thumb.Height)
      $lock=$thumb.LockBits($region,[Drawing.Imaging.ImageLockMode]::ReadOnly,[Drawing.Imaging.PixelFormat]::Format32bppArgb)
      $bytes=[byte[]]::new($lock.Stride*$thumb.Height)
      [Runtime.InteropServices.Marshal]::Copy($lock.Scan0,$bytes,0,$bytes.Length)
      $thumb.UnlockBits($lock)
      return ,$bytes
    } finally { $thumb.Dispose() }
  } finally { $image.Dispose() }
}
$results=foreach($file in Get-ChildItem reports -Filter *.jpg){
  $old=Read-PageSample (Join-Path ../migration-backups/baseline $file.Name)
  $new=Read-PageSample $file.FullName
  if($old.Length -ne $new.Length){throw $file.Name}
  $diff=0
  for($i=0;$i -lt $old.Length;$i+=12){
    if([math]::Abs([int]$new[$i+1]-$old[$i+1]) -gt 24){$diff++}
  }
  [pscustomobject]@{file=$file.Name;changedPercent=[math]::Round(1200*$diff/$old.Length,4)}
}
$results | Export-Csv reports/visual.csv -NoTypeInformation
$results | Sort-Object changedPercent -Descending | Select-Object -First 8
