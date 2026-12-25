using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Windows.Forms;

internal static class Program
{
    [STAThread]
    private static int Main(string[] args)
    {
        try
        {
            string rootDir = AppDomain.CurrentDomain.BaseDirectory.TrimEnd('\\', '/');
            string programDir = Path.Combine(rootDir, "Program");
            string targetExe = Path.Combine(programDir, "vidbee.exe");

            if (!File.Exists(targetExe))
            {
                MessageBox.Show(
                    "VidBee executable not found:\n" + targetExe,
                    "VidBee Launcher",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error
                );
                return 1;
            }

            bool isPortable = File.Exists(Path.Combine(rootDir, "portable"));
            var startInfo = new ProcessStartInfo
            {
                FileName = targetExe,
                WorkingDirectory = programDir,
                UseShellExecute = false
            };

            var launchArgs = new List<string>();

            if (isPortable)
            {
                string dataDir = Path.Combine(rootDir, "Data");
                string roamingDir = Path.Combine(dataDir, "Roaming");
                string localDir = Path.Combine(dataDir, "Local");
                string userDataDir = Path.Combine(dataDir, "UserData");
                string sessionDataDir = Path.Combine(dataDir, "SessionData");
                string homeDir = Path.Combine(dataDir, "Home");
                string cacheDir = Path.Combine(dataDir, "Cache");
                string configDir = Path.Combine(dataDir, "Config");
                string localShareDir = Path.Combine(dataDir, "LocalShare");
                string denoDir = Path.Combine(dataDir, "Deno");
                string tempDir = Path.Combine(dataDir, "Temp");
                string downloadsDir = Path.Combine(dataDir, "Downloads");

                string[] dirs = new[]
                {
                    roamingDir,
                    localDir,
                    userDataDir,
                    sessionDataDir,
                    homeDir,
                    Path.Combine(homeDir, "Desktop"),
                    Path.Combine(homeDir, "Documents"),
                    Path.Combine(homeDir, "Downloads"),
                    Path.Combine(homeDir, "Music"),
                    Path.Combine(homeDir, "Pictures"),
                    Path.Combine(homeDir, "Videos"),
                    cacheDir,
                    configDir,
                    localShareDir,
                    denoDir,
                    Path.Combine(dataDir, "Logs"),
                    Path.Combine(dataDir, "CrashDumps"),
                    tempDir,
                    downloadsDir
                };

                foreach (string dir in dirs)
                {
                    Directory.CreateDirectory(dir);
                }

                startInfo.EnvironmentVariables["APPDATA"] = roamingDir;
                startInfo.EnvironmentVariables["LOCALAPPDATA"] = localDir;
                startInfo.EnvironmentVariables["USERPROFILE"] = homeDir;
                startInfo.EnvironmentVariables["HOME"] = homeDir;
                startInfo.EnvironmentVariables["XDG_CACHE_HOME"] = cacheDir;
                startInfo.EnvironmentVariables["XDG_CONFIG_HOME"] = configDir;
                startInfo.EnvironmentVariables["XDG_DATA_HOME"] = localShareDir;
                startInfo.EnvironmentVariables["DENO_DIR"] = denoDir;
                startInfo.EnvironmentVariables["TEMP"] = tempDir;
                startInfo.EnvironmentVariables["TMP"] = tempDir;
                startInfo.EnvironmentVariables["VIDBEE_PORTABLE"] = "1";
                startInfo.EnvironmentVariables["VIDBEE_PORTABLE_DIR"] = rootDir;
                startInfo.EnvironmentVariables["NO_UPDATE_NOTIFIER"] = "1";
                startInfo.EnvironmentVariables["SENTRYCLI_SKIP_DOWNLOAD"] = "1";

                launchArgs.Add(QuoteArgument("--user-data-dir=" + userDataDir));
            }

            foreach (string arg in args)
            {
                launchArgs.Add(QuoteArgument(arg));
            }

            startInfo.Arguments = string.Join(" ", launchArgs.ToArray());
            Process.Start(startInfo);
            return 0;
        }
        catch (Exception ex)
        {
            MessageBox.Show(
                "Failed to launch VidBee:\n" + ex.Message,
                "VidBee Launcher",
                MessageBoxButtons.OK,
                MessageBoxIcon.Error
            );
            return 1;
        }
    }

    private static string QuoteArgument(string arg)
    {
        if (string.IsNullOrEmpty(arg))
        {
            return "\"\"";
        }
        if (arg.IndexOfAny(new[] { ' ', '\t', '"' }) == -1)
        {
            return arg;
        }
        return "\"" + arg.Replace("\\", "\\\\").Replace("\"", "\\\"") + "\"";
    }
}
