# 只读本集 01 脚本新建的无宏样本。不附着到已有的 Office 会话。
$ErrorActionPreference = 'Stop'
if (Get-Process -Name EXCEL -ErrorAction SilentlyContinue) { throw 'Excel is already running' }
$lab = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../../out/lab'))
$app = New-Object -ComObject Excel.Application
try {
    $app.Visible = $false
    $result = foreach ($name in @('报名.xlsx', '补报.xlsx')) {
        $file = Join-Path $lab $name
        $doc = $null
        try {
            $doc = $app.Workbooks.Open($file, 0, $true)
            $sheet = $doc.Worksheets.Item(1)
            $app.CalculateFull()
            [ordered]@{name=$name; hall=$sheet.Range("A1").Value2; b2=$sheet.Range("B2").Value2; formula=$sheet.Range("B3").Formula; total=$sheet.Range("B3").Value2}
        } finally {
            if ($null -ne $doc) { $doc.Close($false) }
        }
    }
    $data = [ordered]@{version=$app.Version; results=$result} | ConvertTo-Json -Depth 6
    [IO.File]::WriteAllText((Join-Path $PSScriptRoot 'out_02_desktop.json'), ($data + [char]10))
    $data
} finally {
    if ($app.Workbooks.Count -eq 0) { $app.Quit() }
    [void][Runtime.InteropServices.Marshal]::ReleaseComObject($app)
}
