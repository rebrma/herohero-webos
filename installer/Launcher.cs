using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Text;

class Launcher
{
    static int Main()
    {
        Console.OutputEncoding = new UTF8Encoding(false);
        string script = Path.Combine(Path.GetTempPath(), "Herohero-LG-" + Guid.NewGuid().ToString("N") + ".cjs");
        try
        {
            string node = null;
            foreach (string part in (Environment.GetEnvironmentVariable("PATH") ?? "").Split(Path.PathSeparator))
            {
                string dir = part.Trim().Trim('"');
                if (!Path.IsPathRooted(dir)) continue;
                string test = Path.Combine(dir, "node.exe");
                if (File.Exists(test)) { node = test; break; }
            }
            if (node == null)
                throw new InvalidOperationException("Install Node.js 20+ from https://nodejs.org and reopen the installer.\nNainstalujte Node.js 20+ z https://nodejs.org a znovu spusťte instalátor.");
            using (Stream src = Assembly.GetExecutingAssembly().GetManifestResourceStream("setup.cjs"))
            using (FileStream dst = new FileStream(script, FileMode.CreateNew, FileAccess.Write, FileShare.None))
                src.CopyTo(dst);
            string releaseDir = AppDomain.CurrentDomain.BaseDirectory;
            ProcessStartInfo info = new ProcessStartInfo(node, "\"" + script + "\"");
            info.WorkingDirectory = releaseDir;
            info.UseShellExecute = false;
            info.EnvironmentVariables["HEROHERO_LG_BUNDLE_DIR"] = releaseDir;
            using (Process worker = Process.Start(info)) { worker.WaitForExit(); return worker.ExitCode; }
        }
        catch (Exception ex) { Console.Error.WriteLine(ex.Message); return 1; }
        finally
        {
            if (File.Exists(script)) File.Delete(script);
            if (!Console.IsInputRedirected)
            {
                Console.WriteLine("Press Enter to close / Pro zavření stiskněte Enter.");
                Console.ReadLine();
            }
        }
    }
}
