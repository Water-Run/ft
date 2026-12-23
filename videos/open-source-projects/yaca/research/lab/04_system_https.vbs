On Error Resume Next
Dim h, u
For Each u In Array("https://api.deepseek.com/", "https://www.lua.org/")
  Err.Clear
  Set h = CreateObject("WinHttp.WinHttpRequest.5.1")
  h.SetTimeouts 5000, 5000, 5000, 5000
  h.Open "GET", u, False
  h.Send
  If Err.Number <> 0 Then
    WScript.Echo u & "  WinHTTP error 0x" & Hex(Err.Number)
  Else
    WScript.Echo u & "  HTTP " & h.Status
  End If
Next
