Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
scriptDir = fso.GetParentFolderName(WScript.ScriptFullName)
telemetryScript = scriptDir & "\magpie-telemetry.mjs"
shell.Run "node """ & telemetryScript & """", 0, False
