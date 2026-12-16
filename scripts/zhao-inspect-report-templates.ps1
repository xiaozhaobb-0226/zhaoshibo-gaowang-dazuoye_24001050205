# 姓名：赵士渤；学号：24001050205；时间：2026-12-16
[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$zhaoRoot = [IO.Path]::GetFullPath((Split-Path -Parent $PSScriptRoot))
$zhaoSource = 'C:\Users\25013\Desktop\大麦网'
$zhaoWork = Join-Path $zhaoRoot 'backend/java/storage/report-work'
[IO.Directory]::CreateDirectory($zhaoWork) | Out-Null
$zhaoFiles = @('大作业报告模板.docx', '高级网页设计I 三级项目报告2026.doc', '高级网页设计I 三级项目实验指导书.docx', '《Web架构技术》大作业要求.doc')
$zhaoApp = $null
try {
    $zhaoApp = New-Object -ComObject Word.Application
    $zhaoApp.Visible = $false
    $zhaoApp.DisplayAlerts = 0
    $zhaoApp.AutomationSecurity = 3
    foreach ($zhaoAddIn in $zhaoApp.COMAddIns) { try { $zhaoAddIn.Connect = $false } catch {} }
    foreach ($zhaoName in $zhaoFiles) {
        $zhaoFile = Join-Path $zhaoSource $zhaoName
        $zhaoBefore = (Get-FileHash -LiteralPath $zhaoFile -Algorithm SHA256).Hash
        $zhaoDoc = $zhaoApp.Documents.Open($zhaoFile, $false, $true, $false)
        try {
            $zhaoParagraphs = @()
            for ($zhaoIndex = 1; $zhaoIndex -le $zhaoDoc.Paragraphs.Count; $zhaoIndex++) {
                $zhaoParagraph = $zhaoDoc.Paragraphs.Item($zhaoIndex)
                $zhaoParagraphs += [ordered]@{ zhaoIndex = $zhaoIndex; zhaoStart = $zhaoParagraph.Range.Start; zhaoEnd = $zhaoParagraph.Range.End; zhaoStyle = [string]$zhaoParagraph.Style.NameLocal; zhaoText = $zhaoParagraph.Range.Text; zhaoFont = [string]$zhaoParagraph.Range.Font.NameFarEast; zhaoSize = $zhaoParagraph.Range.Font.Size }
            }
            $zhaoTables = @()
            for ($zhaoIndex = 1; $zhaoIndex -le $zhaoDoc.Tables.Count; $zhaoIndex++) {
                $zhaoTable = $zhaoDoc.Tables.Item($zhaoIndex)
                $zhaoCells = @()
                foreach ($zhaoCell in $zhaoTable.Range.Cells) { $zhaoCells += [ordered]@{ zhaoRow = $zhaoCell.RowIndex; zhaoColumn = $zhaoCell.ColumnIndex; zhaoStart = $zhaoCell.Range.Start; zhaoText = $zhaoCell.Range.Text } }
                $zhaoTables += [ordered]@{ zhaoIndex = $zhaoIndex; zhaoCells = $zhaoCells }
            }
            $zhaoSections = @()
            foreach ($zhaoSection in $zhaoDoc.Sections) { $zhaoSetup = $zhaoSection.PageSetup; $zhaoSections += [ordered]@{ zhaoWidth = $zhaoSetup.PageWidth; zhaoHeight = $zhaoSetup.PageHeight; zhaoTop = $zhaoSetup.TopMargin; zhaoBottom = $zhaoSetup.BottomMargin; zhaoLeft = $zhaoSetup.LeftMargin; zhaoRight = $zhaoSetup.RightMargin } }
            $zhaoValue = [ordered]@{ zhaoMeta = [ordered]@{ zhaoAuthor = '赵士渤'; zhaoStudentId = '24001050205'; zhaoDate = '2026-12-16' }; zhaoFile = $zhaoName; zhaoSha256 = $zhaoBefore.ToLowerInvariant(); zhaoApplication = [string]$zhaoApp.Name; zhaoVersion = [string]$zhaoApp.Version; zhaoParagraphs = $zhaoParagraphs; zhaoTables = $zhaoTables; zhaoSections = $zhaoSections; zhaoPages = $zhaoDoc.ComputeStatistics(2); zhaoInlineShapes = $zhaoDoc.InlineShapes.Count; zhaoShapes = $zhaoDoc.Shapes.Count }
            $zhaoBase = [IO.Path]::GetFileNameWithoutExtension($zhaoName)
            [IO.File]::WriteAllText((Join-Path $zhaoWork ($zhaoBase + '.json')), ($zhaoValue | ConvertTo-Json -Depth 12), [Text.UTF8Encoding]::new($false))
            [IO.File]::WriteAllText((Join-Path $zhaoWork ($zhaoBase + '.txt')), $zhaoDoc.Content.Text, [Text.UTF8Encoding]::new($false))
            if ($zhaoName -like '*报告*') {
                [IO.File]::WriteAllText((Join-Path $zhaoWork ($zhaoBase + '-original.flat.xml')), $zhaoDoc.WordOpenXML, [Text.UTF8Encoding]::new($false))
            }
            Write-Output ('READ ' + $zhaoName + '; paragraphs=' + $zhaoParagraphs.Count + '; tables=' + $zhaoTables.Count + '; pages=' + $zhaoValue.zhaoPages)
        } finally { $zhaoDoc.Close(0); [void][Runtime.InteropServices.Marshal]::FinalReleaseComObject($zhaoDoc) }
        if ((Get-FileHash -LiteralPath $zhaoFile -Algorithm SHA256).Hash -ne $zhaoBefore) { throw '课程原件被改变，停止' }
    }
} finally {
    if ($null -ne $zhaoApp) { $zhaoNoSave = 0; $zhaoApp.Quit([ref]$zhaoNoSave); [void][Runtime.InteropServices.Marshal]::FinalReleaseComObject($zhaoApp) }
}
