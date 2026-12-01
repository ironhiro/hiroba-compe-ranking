' Windows 작업 스케줄러용 외부 트리거. GitHub 예약 실행이 빠질 때를 대비해 워크플로를 직접 실행한다.
' 사용: wscript tools\trigger.vbs ranking | members   (창 없이 gh 실행)
Dim mode, cmd
mode = WScript.Arguments(0)
If mode = "ranking" Then
  cmd = "gh workflow run collect-ranking.yml -R ironhiro/hiroba-compe-ranking -f skip_if_done=true"
Else
  cmd = "gh workflow run collect-members.yml -R ironhiro/hiroba-compe-ranking"
End If
CreateObject("WScript.Shell").Run cmd, 0, True
