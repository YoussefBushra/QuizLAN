; Let phones on the Wi-Fi reach the quiz without a Windows Firewall prompt.
!macro customInstall
  nsExec::Exec 'netsh advfirewall firewall delete rule name="QuizLAN"'
  nsExec::Exec 'netsh advfirewall firewall add rule name="QuizLAN" dir=in action=allow program="$INSTDIR\QuizLAN.exe" enable=yes profile=any'
!macroend

!macro customUnInstall
  nsExec::Exec 'netsh advfirewall firewall delete rule name="QuizLAN"'
!macroend
