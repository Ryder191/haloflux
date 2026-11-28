Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
scriptDir = fso.GetParentFolderName(WScript.ScriptFullName)
telemetryScript = scriptDir & "\magpie-telemetry.mjs"
nodeExe = "node"
pfNode = shell.ExpandEnvironmentStrings("%ProgramFiles%\nodejs\node.exe")
If fso.FileExists(pfNode) Then
  nodeExe = """" & pfNode & """"
End If
shell.CurrentDirectory = scriptDir
shell.Run nodeExe & " """ & telemetryScript & """", 0, False
