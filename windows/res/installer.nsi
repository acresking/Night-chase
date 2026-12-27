Target amd64-unicode
Unicode true
!include MUI2.nsh
Name "Night Chase"
OutFile "${OUT}"
InstallDir "$LOCALAPPDATA\Programs\Night Chase"
RequestExecutionLevel user
SetCompressor /SOLID lzma
SetDatablockOptimize on
SetCompressorDictSize 64
BrandingText " "
!define MUI_ICON "${ICO}"
!define MUI_UNICON "${ICO}"
!define KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\NightChase"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Night Chase.exe"
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
!insertmacro MUI_LANGUAGE "Hebrew"
VIProductVersion "${VER}.0"
VIAddVersionKey /LANG=1033 "ProductName" "Night Chase"
VIAddVersionKey /LANG=1033 "FileDescription" "Night Chase Setup"
VIAddVersionKey /LANG=1033 "FileVersion" "${VER}"
VIAddVersionKey /LANG=1033 "LegalCopyright" "Night Chase"
Section
  SetOutPath "$INSTDIR"
  File /r "${DIR}/*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortCut "$SMPROGRAMS\Night Chase.lnk" "$INSTDIR\Night Chase.exe"
  CreateShortCut "$DESKTOP\Night Chase.lnk" "$INSTDIR\Night Chase.exe"
  WriteRegStr HKCU "${KEY}" "DisplayName" "Night Chase"
  WriteRegStr HKCU "${KEY}" "DisplayVersion" "${VER}"
  WriteRegStr HKCU "${KEY}" "DisplayIcon" "$INSTDIR\Night Chase.exe"
  WriteRegStr HKCU "${KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${KEY}" "NoRepair" 1
SectionEnd
; only what was installed is removed: a folder with other things in it stays, and so does the save in AppData
Section Uninstall
  !include "${GONE}"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
  Delete "$SMPROGRAMS\Night Chase.lnk"
  Delete "$DESKTOP\Night Chase.lnk"
  DeleteRegKey HKCU "${KEY}"
SectionEnd
