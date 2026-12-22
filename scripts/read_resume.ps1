Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::OpenRead('user_data\Rajesh_K_N_Resume_Improved.docx')
$entry = $zip.Entries | Where-Object { $_.FullName -eq 'word/document.xml' }
$stream = $entry.Open()
$reader = New-Object System.IO.StreamReader($stream)
$xml = $reader.ReadToEnd()
$reader.Close()
$stream.Close()
$zip.Dispose()
$clean = [System.Text.RegularExpressions.Regex]::Replace($xml, '<w:p[^>]*>', "`r`n")
$clean = [System.Text.RegularExpressions.Regex]::Replace($clean, '<[^>]+>', '')
[System.IO.File]::WriteAllText('user_data\resume_text.txt', $clean)
Write-Output $clean
