<#
  远程计算：把源文件同步到 Mac Studio M4（经跳板机 jump），在那边跑工具，再把结果取回本机。
  本机只做编辑与编排；截图、扫描、混音、渲染、编码都在远程做。

  用法（任意目录）：
    remote.ps1 sync [-Full] [-Audio]     同步有改动的源文件（-Full 全量；-Audio 连配音缓存一起）
    remote.ps1 shot <时刻…> [--scale 0.5] [--name 名字]    三维截图（tools/shot3d.js），截图取回到 shots/
    remote.ps1 scan --from 20 --to 55    全片扫描的一段（kit/tools/scan.js）
    remote.ps1 camcheck                  镜头自查（tools/camcheck.js）
    remote.ps1 check                     总闸门（kit/tools/check.js）
    remote.ps1 glprobe                   WebGL 能力探测
    remote.ps1 audio                     同步配音缓存并混音（kit/tools/audio.js）
    remote.ps1 bg <名字> [-Cd 目录] "<整条命令>"    后台跑一条长命令（渲染、预演、封装），日志在远程 build/remote/<名字>.log
    remote.ps1 log <名字> [行数]         看后台任务的日志
    remote.ps1 run [-Cd 目录] <命令与参数…>         在远程执行一条命令；每个参数按一个词传给远程的 shell
    remote.ps1 pull <相对路径…>          把远程生成物取回本机（相对仓库根目录）
    remote.ps1 push <相对路径…>          只把指定的文件送到远程（不动同步时间戳）；并行改各自的场景文件时用，之后配 -NoSync 跑 shot / scan
  开关：-NoSync 不同步（源文件没改时省一次往返）；-Full 配合 sync。
#>
param([Parameter(Position = 0)][string]$Action, [switch]$Full, [switch]$Audio, [switch]$NoSync, [Parameter(ValueFromRemainingArguments = $true)][string[]]$Rest)
# 动作之后的参数全部先进 $Rest；-Cd 目录 在这里从 $Rest 里取出（它若声明成位置参数，会把第一个时刻或命令吃掉）
$Cd = ''
if ($Rest) {
  $i = [Array]::IndexOf($Rest, '-Cd')
  if ($i -ge 0 -and $i + 1 -lt $Rest.Count) {
    $Cd = $Rest[$i + 1]
    $pre = if ($i -gt 0) { $Rest[0..($i - 1)] } else { @() }
    $post = if ($i + 2 -lt $Rest.Count) { $Rest[($i + 2)..($Rest.Count - 1)] } else { @() }
    $Rest = @($pre) + @($post)
  }
}
$ErrorActionPreference = 'Stop'
$Repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..\..')).Path
$Remote = '/Users/yymacstudio/ft-agent'
$Series = 'videos/storage-media/magnetic'
$State = Join-Path $Repo 'videos\storage-media\magnetic\build\remote'; New-Item -ItemType Directory -Force -Path $State | Out-Null; $Stamp = Join-Path $State 'sync.stamp'   # 同步时间戳等状态文件放在 build/remote（不入库）
$ErrFile = Join-Path $State 'sync.err'
$ListFile = Join-Path $State 'sync.list'
$Head = "export PATH=/opt/homebrew/bin:`$HOME/.local/bin:`$PATH`ncd $Remote`n"

# 把一个字符串包成远程 shell 里的一个词
function Q([string]$s) { "'" + ($s -replace "'", "'\''") + "'" }

# 在远程执行一条命令（经 base64 传，避免多层引号被吃掉）。远程制作锁被别人占着时按 LockRetries 次重试。
function Invoke-Remote([string]$Cmd, [int]$LockRetries = 0) {
  $ErrorActionPreference = 'Continue'
  $b = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes((($Head + $Cmd) -replace "`r", '')))
  for ($i = 0; ; $i++) {
    $out = & ssh jump "ssh macstudiom4 'echo $b | base64 -d | zsh'" 2>&1 | Out-String
    $code = $LASTEXITCODE
    if ($code -eq 0 -or $i -ge $LockRetries -or $out -notmatch '制作锁') { break }
    Start-Sleep -Seconds 15
  }
  [pscustomobject]@{ Code = $code; Out = $out }
}

# 同步：增量时只传比上次同步更新的文件（src、tools、project.json、review、kit/tools；-Audio 时加 audio）；-Full 时全量。
function Sync-Sources([bool]$WithAudio = $false) {
  $t0 = (Get-Date).ToUniversalTime()
  $dst = "ssh macstudiom4 'mkdir -p $Remote && tar -xf - -C $Remote'"
  if (-not (Test-Path $Stamp)) { New-Item -ItemType File -Path $Stamp -Force | Out-Null; (Get-Item $Stamp).LastWriteTimeUtc = [datetime]'2000-01-01' }
  Set-Content -LiteralPath $ErrFile -Value '' -NoNewline
  $ran = $false
  if ($Full) {
    $ex = @('--exclude=kit/local', '--exclude=kit/config.local.json', '--exclude=videos/storage-media/*/out', '--exclude=videos/storage-media/*/shots', '--exclude=videos/storage-media/*/build/voice_demo')
    if (-not $WithAudio) { $ex += '--exclude=videos/storage-media/*/audio' }
    $list = @('package.json', 'package-lock.json', 'node_modules', 'kit', 'assets/fonts', 'docs', 'videos/catalog.json', 'videos/storage-media')
    & tar -cf - -C $Repo @ex @list 2> $ErrFile | & ssh jump $dst
    $ran = $true
  } else {
    $since = (Get-Item $Stamp).LastWriteTimeUtc
    $list = @("$Series/src", "$Series/tools", "$Series/project.json", "$Series/review", 'kit/tools')
    if ($WithAudio) { $list += "$Series/audio" }
    $files = New-Object System.Collections.Generic.List[string]
    foreach ($p in $list) {
      $full = Join-Path $Repo $p
      if (Test-Path $full -PathType Leaf) { if ((Get-Item $full).LastWriteTimeUtc -gt $since) { $files.Add($p) } }
      elseif (Test-Path $full) { foreach ($f in (Get-ChildItem $full -Recurse -File -Force)) { if ($f.LastWriteTimeUtc -gt $since) { $files.Add($f.FullName.Substring($Repo.Length + 1)) } } }
    }
    if ($files.Count) {
      [IO.File]::WriteAllText($ListFile, (($files | ForEach-Object { $_ -replace '\\', '/' }) -join "`n") + "`n", (New-Object Text.UTF8Encoding $false))
      & tar -cf - -C $Repo -T $ListFile 2> $ErrFile | & ssh jump $dst
      $ran = $true
    }
  }
  if ($ran) {
    $err = Get-Content $ErrFile -Raw
    if ($LASTEXITCODE -ne 0 -or $err) { throw "同步失败（退出码 $LASTEXITCODE）：$err" }
  }
  (Get-Item $Stamp).LastWriteTimeUtc = $t0
}

# 把远程的若干路径（相对仓库根目录）取回本机
function Pull([string[]]$Paths) {
  $ErrorActionPreference = 'Continue'
  $list = ($Paths | ForEach-Object { $_.Trim() }) -join ' '
  & ssh jump "ssh macstudiom4 'cd $Remote && tar -cf - $list'" | & tar -xf - -C $Repo
  if ($LASTEXITCODE -ne 0) { throw "取回失败：$list" }
}

switch ($Action) {
  'sync' { Sync-Sources $Audio.IsPresent; Write-Output '同步完成' }
  'shot' {
    if (-not $NoSync) { Sync-Sources }
    $r = Invoke-Remote "cd $Series; node tools/shot3d.js $($Rest -join ' ')"
    Write-Output $r.Out
    $files = @([regex]::Matches($r.Out, '(?:videos/storage-media/magnetic/)?shots/[^\s]+\.png') | ForEach-Object { if ($_.Value.StartsWith('videos/')) { $_.Value } else { "$Series/" + $_.Value } } | Select-Object -Unique)
    if ($files.Count) { Pull $files; Write-Output ("已取回 " + $files.Count + " 张截图到 $Series/shots/") }
    if ($r.Code -ne 0) { exit 1 }
  }
  'scan' {
    if (-not $NoSync) { Sync-Sources }
    $r = Invoke-Remote "node kit/tools/scan.js $Series $($Rest -join ' ')" 40
    Write-Output $r.Out
    if ($r.Code -ne 0) { exit 1 }
  }
  'camcheck' { if (-not $NoSync) { Sync-Sources }; $r = Invoke-Remote "cd $Series; node tools/camcheck.js"; Write-Output $r.Out; if ($r.Code -ne 0) { exit 1 } }
  'check' { if (-not $NoSync) { Sync-Sources }; $r = Invoke-Remote "node kit/tools/check.js $Series $($Rest -join ' ')" 40; Write-Output $r.Out; if ($r.Code -ne 0) { exit 1 } }
  'glprobe' { if (-not $NoSync) { Sync-Sources }; $r = Invoke-Remote "node kit/tools/glprobe.js $Series"; Write-Output $r.Out; if ($r.Code -ne 0) { exit 1 } }
  'audio' { if (-not $NoSync) { Sync-Sources $true }; $r = Invoke-Remote "node kit/tools/audio.js $Series $($Rest -join ' ')" 40; Write-Output $r.Out; if ($r.Code -ne 0) { exit 1 } }
  'bg' {
    if ($Rest.Count -lt 2) { throw 'bg 要给名字和整条命令' }
    if (-not $NoSync) { Sync-Sources $true }
    $name = $Rest[0]; $cmd = ($Rest[1] -replace '"', '\"') + '; echo EXIT $?'; if ($Cd) { $cmd = "cd $Cd; " + $cmd }; $log = "$Series/build/remote/$name.log"
    $r = Invoke-Remote "mkdir -p $Series/build/remote; nohup zsh -c `"$cmd`" > $log 2>&1 & echo started"
    Write-Output $r.Out; Write-Output "日志：$log（remote.ps1 log $name）"
  }
  'log' { $n = if ($Rest.Count -gt 1) { $Rest[1] } else { 80 }; $r = Invoke-Remote "tail -n $n $Series/build/remote/$($Rest[0]).log"; Write-Output $r.Out }
  'run' {
    if (-not $NoSync) { Sync-Sources }
    $cmd = ($Rest | ForEach-Object { Q $_ }) -join ' '; if ($Cd) { $cmd = "cd " + (Q $Cd) + "; " + $cmd }
    $r = Invoke-Remote $cmd; Write-Output $r.Out; if ($r.Code -ne 0) { exit 1 }
  }
  'pull' { Pull $Rest; Write-Output ("已取回：" + ($Rest -join ' ')) }
  'push' {
    $dst = "ssh macstudiom4 'mkdir -p $Remote && tar -xf - -C $Remote'"
    & tar -cf - -C $Repo ($Rest | ForEach-Object { $_ -replace '\\', '/' }) | & ssh jump $dst
    if ($LASTEXITCODE -ne 0) { throw "推送失败（退出码 $LASTEXITCODE）" }
    Write-Output ("已推送：" + ($Rest -join ' '))
  }
  default { throw "不认识的动作：$Action" }
}
