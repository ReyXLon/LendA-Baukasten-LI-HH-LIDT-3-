# Sprachausgabe lokal mit Windows-SAPI (System.Speech), deutsche Stimme, ohne Dienste und ohne Upload.
# Aufruf: powershell -File narrate.ps1 -Json <Datei mit [{"file":"...wav","text":"..."}]>
param([Parameter(Mandatory = $true)][string]$Json, [int]$Rate = -1)
Add-Type -AssemblyName System.Speech
$s = New-Object System.Speech.Synthesis.SpeechSynthesizer
$v = $s.GetInstalledVoices() | Where-Object { $_.VoiceInfo.Culture.Name -eq 'de-DE' } | Select-Object -First 1
if (-not $v) { Write-Error 'Keine deutsche SAPI-Stimme installiert'; exit 2 }
$s.SelectVoice($v.VoiceInfo.Name); $s.Rate = $Rate
$fmt = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(24000, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)
$items = Get-Content -Raw -Encoding UTF8 $Json | ConvertFrom-Json
foreach ($i in $items) { $s.SetOutputToWaveFile($i.file, $fmt); $s.Speak($i.text); $s.SetOutputToNull() }
Write-Output ('Stimme: ' + $v.VoiceInfo.Name)
