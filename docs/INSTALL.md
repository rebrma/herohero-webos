# Install Herohero TV on an LG TV

[Česky](INSTALL.cs.md)

You need a network-connected webOS TV, a computer on the same local network and an LG Developer account. The targeted TV software is webOS 6.0 or later. This release installs through LG Developer Mode.

## Prepare the television

1. Sign in to LG’s developer site to activate your LG Developer account. In **Apps** on the television, search for and install **Developer Mode** by LG.
2. Open it, sign in with that LG account and turn **Dev Mode Status** on. The TV restarts.
3. Reopen **Developer Mode**. Turn on **Key Server** and leave the screen showing the TV’s IP address and **Passphrase**. You will need both on your computer. [LG’s illustrated steps](https://webostv.developer.lge.com/develop/getting-started/developer-mode-app)

## Install from a computer

Install a current **Node.js LTS** release, version 20 or newer, with npm. Open a new terminal after installation. Run `node --version` and `npm --version` to check. The installer uses an existing LG webOS CLI or offers to download version 3.2.6 into a per-user cache. That download needs an internet connection. [Node.js downloads](https://nodejs.org/en/download) · [LG CLI documentation](https://webostv.developer.lge.com/develop/tools/cli-installation)

**Windows.** Download `Herohero-LG-1.0.0-Windows.zip`, right-click it, select **Extract All** and open the extracted folder. Double-click `Herohero-LG-Setup.exe`. The EXE and the IPK must stay in the same folder. The community-built EXE is unsigned. To check the archive in PowerShell, compare the result of `Get-FileHash .\Herohero-LG-1.0.0-Windows.zip -Algorithm SHA256` with the release checksum list.

**macOS.** Open Terminal in the folder containing the downloaded archive. These commands create a subdirectory and start the installer. To check the download first, run `shasum -a 256 Herohero-LG-1.0.0-macOS-Linux.tar.gz`.

```sh
tar -xzf Herohero-LG-1.0.0-macOS-Linux.tar.gz
cd Herohero-LG-1.0.0
node ./Herohero-LG-Setup.cjs
```

**Linux.** Run the same three commands in a terminal in the download folder. For the checksum, use `sha256sum Herohero-LG-1.0.0-macOS-Linux.tar.gz`. The launcher works with the Node.js runtime for your computer’s architecture.

**In the installer.** Choose English or Czech. Enter the **TV’s IPv4 address**. When the LG CLI asks for its passphrase, type the six characters shown on the TV, preserving case. The installer checks the paired device, installs the included IPK and launches Herohero TV. Enter your **Herohero** credentials on the TV’s sign-in screen. LG pairing and Herohero sign-in use separate accounts.

## Update and renew

For an update, extract the new release and run its installer again. Use the same television and keep its Developer Mode active. Check **Remain Session** in Developer Mode and select **Extend** before it runs out. When Developer Mode is disabled, LG removes apps installed through it. [LG Developer Mode session details](https://webostv.developer.lge.com/develop/getting-started/developer-mode-app)

## Troubleshooting

| Symptom | Action |
| --- | --- |
| Cannot find the television | Confirm its current IP in Developer Mode. Check that the TV and computer are on the same local network. Guest Wi-Fi and VPN routing can prevent pairing. |
| Pairing fails | Reopen Developer Mode, switch **Key Server** on and enter the current case-sensitive passphrase at the LG CLI prompt. |
| The CLI reports an OSE profile | If you use a global LG CLI, select its television profile with `ares-config --profile tv` and rerun the installer. |
| The package is missing | Extract the whole release archive. Keep `com.community.heroherotv_1.0.0_all.ipk` next to the installer. |
| Herohero reports a sign-in error | Check your email and password on Herohero. The TV form uses email/password. A social sign-in alone may require setting a Herohero password on the web first, if your account supports it. |
| A post is locked or has no supported stream | Open its creator page on Herohero to check membership and availability for your account. |

## Manual installation with LG CLI

If you already paired your TV in LG CLI, replace `my-tv` below with its device name. Run the commands in the folder containing the IPK.

```sh
ares-install --device my-tv com.community.heroherotv_1.0.0_all.ipk
ares-launch --device my-tv com.community.heroherotv
```

To uninstall, remove Herohero TV from the app list on your TV.
