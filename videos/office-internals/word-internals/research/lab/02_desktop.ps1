# 只读本集 01 脚本新建的无宏样本。不附着到已有的 Office 会话。
$ErrorActionPreference = 'Stop'
if (Get-Process -Name WINWORD -ErrorAction SilentlyContinue) { throw 'Word is already running' }
$lab = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../../out/lab'))
$app = New-Object -ComObject Word.Application
try {
    $app.Visible = $false
    $result = foreach ($name in @('通知.docx', '换色.docx', '锁色.docx')) {
        $file = Join-Path $lab $name
        $doc = $null
        try {
            $doc = $app.Documents.Open($file, $false, $true, $false)
            $pieces = foreach ($bounds in @(@(0,3), @(3,5), @(5,7))) {
                $range = $doc.Range($bounds[0], $bounds[1])
                $rgb = [BitConverter]::GetBytes([int]$range.Font.Color)
                [ordered]@{text=$range.Text; bold=[bool]$range.Font.Bold; rgb=[Convert]::ToHexString($rgb[0..2])}
            }
            [ordered]@{name=$name; runs=$pieces}
        } finally {
            if ($null -ne $doc) { $doc.Close(0) }
        }
    }
    $data = [ordered]@{version=$app.Version; results=$result} | ConvertTo-Json -Depth 6
    [IO.File]::WriteAllText((Join-Path $PSScriptRoot 'out_02_desktop.json'), ($data + [char]10))
    $data
} finally {
    if ($app.Documents.Count -eq 0) { $app.Quit() }
    [void][Runtime.InteropServices.Marshal]::ReleaseComObject($app)
}
