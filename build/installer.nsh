; Let phones on the Wi-Fi reach the quiz without a Windows Firewall prompt.
!macro customInstall
  nsExec::Exec 'netsh advfirewall firewall delete rule name="KahootBP"'
  nsExec::Exec 'netsh advfirewall firewall add rule name="KahootBP" dir=in action=allow program="$INSTDIR\KahootBP.exe" enable=yes profile=any'
!macroend

!macro customUnInstall
  nsExec::Exec 'netsh advfirewall firewall delete rule name="KahootBP"'
!macroend
