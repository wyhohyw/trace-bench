param([int]$RootId)
$ErrorActionPreference='Stop'
$cores=@{}
$peak=0
$count=0
while(Get-Process -Id $RootId -ErrorAction SilentlyContinue){
  $rows=@(Get-CimInstance Win32_Process -Property ProcessId,ParentProcessId,CreationDate,KernelModeTime,UserModeTime,WorkingSetSize)
  $root=$rows | Where-Object ProcessId -eq $RootId | Select-Object -First 1
  if (-not $root) {break}
  $queue=[Collections.Generic.Queue[object]]::new()
  $queue.Enqueue($root)
  $seen=@{}
  $rss=0.0
  while($queue.Count){
    $p=$queue.Dequeue()
    $id=[int]$p.ProcessId
    if($seen.ContainsKey($id)){continue}
    $seen[$id]=$true
    $rss += [double]$p.WorkingSetSize
    $cores[([string]$id+'/'+$p.CreationDate.Ticks)]=([double]$p.UserModeTime+[double]$p.KernelModeTime)/1e7
    foreach($child in $rows){if($child.ParentProcessId -eq $id -and $child.CreationDate -ge $p.CreationDate){$queue.Enqueue($child)}}
  }
  $peak=[Math]::Max([double]$peak,$rss)
  $count++
  Start-Sleep -Milliseconds 750
}
if($count){@{cpuSeconds=($cores.Values | Measure-Object -Sum).Sum;peakRssBytes=$peak;samples=$count}|ConvertTo-Json -Compress}
