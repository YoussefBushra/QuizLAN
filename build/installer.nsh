; Let phones on the Wi-Fi reach the quiz without a Windows Firewall prompt.
!macro customInstall
  nsExec::Exec 'netsh advfirewall firewall delete rule name="Church Quiz"'
  nsExec::Exec 'netsh advfirewall firewall add rule name="Church Quiz" dir=in action=allow program="$INSTDIR\Church Quiz.exe" enable=yes profile=any'
!macroend

!macro customUnInstall
  nsExec::Exec 'netsh advfirewall firewall delete rule name="Church Quiz"'
!macroend
