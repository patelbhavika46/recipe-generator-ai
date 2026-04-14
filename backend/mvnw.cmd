@REM Maven Wrapper launch script for Windows
@echo off
setlocal

set MAVEN_PROJECTBASEDIR=%~dp0
set MAVEN_WRAPPER_JAR=%MAVEN_PROJECTBASEDIR%.mvn\wrapper\maven-wrapper.jar
set MAVEN_WRAPPER_PROPERTIES=%MAVEN_PROJECTBASEDIR%.mvn\wrapper\maven-wrapper.properties

if not exist "%MAVEN_WRAPPER_JAR%" (
  echo Downloading Maven Wrapper...
  powershell -Command "& {Invoke-WebRequest -Uri (Select-String -Path '%MAVEN_WRAPPER_PROPERTIES%' -Pattern 'wrapperUrl=(.*)' | ForEach-Object { $_.Matches.Groups[1].Value }) -OutFile '%MAVEN_WRAPPER_JAR%'}"
)

java -classpath "%MAVEN_WRAPPER_JAR%" ^
  "-Dmaven.multiModuleProjectDirectory=%MAVEN_PROJECTBASEDIR%" ^
  org.apache.maven.wrapper.MavenWrapperMain %*
