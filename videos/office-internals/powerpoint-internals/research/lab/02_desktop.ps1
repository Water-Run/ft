# 只读本集 01 脚本新建的无宏样本。不附着到已有的 Office 会话。
$ErrorActionPreference = 'Stop'
if (Get-Process -Name POWERPNT -ErrorAction SilentlyContinue) { throw 'PowerPoint is already running' }
$lab = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../../out/lab'))
$app = New-Object -ComObject PowerPoint.Application
try {
    # WithWindow = 0 以隐藏方式读回
    $result = foreach ($name in @('汇报.pptx', '改母版.pptx', '改版式.pptx')) {
        $file = Join-Path $lab $name
        $doc = $null
        try {
            $doc = $app.Presentations.Open($file, -1, 0, 0)
            $positions = foreach ($i in 1,2) {
                $shapes = $doc.Slides.Item($i).Shapes
                [ordered]@{title=$shapes.Title.TextFrame.TextRange.Text; cm=[Math]::Round($shapes.Title.Top*2.54/72, 3); ruleCm=[Math]::Round($shapes.Item(2).Top*2.54/72, 3)}
            }
            [ordered]@{name=$name; pages=$positions}
        } finally {
            if ($null -ne $doc) { $doc.Close() }
        }
    }
    $data = [ordered]@{version=$app.Version; results=$result} | ConvertTo-Json -Depth 6
    [IO.File]::WriteAllText((Join-Path $PSScriptRoot 'out_02_desktop.json'), ($data + [char]10))
    $data
} finally {
    if ($app.Presentations.Count -eq 0) { $app.Quit() }
    [void][Runtime.InteropServices.Marshal]::ReleaseComObject($app)
}
