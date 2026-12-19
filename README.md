# Herohero TV for LG webOS

**English** · [Česky](README.cs.md)

An unofficial Herohero player for LG TVs, designed for webOS 6.0 and newer. Browse creators and subscriptions, open an episode description and return to what you were watching. Use the remote’s direction pad and OK or point and click with the Magic Remote. The TV app and guided installers support English and Czech.

## Install

Download and **extract the entire archive** for your computer. Each contains the TV app, installer and both language guides. [Latest release](https://github.com/rebrma/herohero-webos/releases/latest)

| Computer | Download | After extraction |
| --- | --- | --- |
| Windows 10/11 x64 | `Herohero-LG-1.0.0-Windows.zip` | Run `Herohero-LG-Setup.exe` |
| macOS, Intel or Apple silicon | `Herohero-LG-1.0.0-macOS-Linux.tar.gz` | In Terminal, run `node ./Herohero-LG-Setup.cjs` |
| Linux x64 or ARM64 | Same archive as macOS | In a terminal, run `node ./Herohero-LG-Setup.cjs` |

1. Install Node.js 20 or newer on the computer. Open **Apps** on the LG TV, install **Developer Mode** and sign in there with your LG Developer account. Turn on **Dev Mode Status** and let the TV restart. [Node.js LTS](https://nodejs.org/en/download) · [LG’s illustrated setup guide](https://webostv.developer.lge.com/develop/getting-started/developer-mode-app)
2. Connect the computer and TV to the same network. Reopen **Developer Mode** on the TV, turn on **Key Server** and note the TV’s IP address. Start the installer on the computer and follow its pairing prompt. The case-sensitive passphrase comes from the TV screen.
3. After the app opens on the TV, select **Sign in** and enter your Herohero account email and password. From the menu, open your subscriptions or search for a creator.

See the [installation and troubleshooting guide](docs/INSTALL.md) for individual OS commands, updates and Developer Mode renewal. A standalone IPK is available if you already use LG’s tools.

**Using a computer without a TV?** Download `Herohero-LG-1.0.0-Simulator.zip` and follow the [LG Simulator guide](docs/SIMULATOR.md).

<details>
<summary>Sign-in screen in the LG webOS TV 26 Simulator</summary>

![Herohero sign-in screen in the LG Simulator](docs/lg-simulator-login.png)

</details>

## Watching

- **Home** shows episodes in progress and popular episodes. Open a card for its description, playback and resume options.
- In the player, use **Left/Right** on the timeline and **OK** to seek. **Back** cancels a pending seek or returns to the previous screen. Available quality options depend on the stream and TV player.
- A locked post can take you to the creator’s Herohero page. Checkout takes place on Herohero. The TV app does not collect card details.
- Change **English / Čeština** from the app menu. Signing out clears the saved sign-in session on this device.

## Build and test

The `app/` directory contains the TV interface and `service/` contains its companion webOS JavaScript service. Package them together using the TV profile of LG’s CLI. Run these commands from the repository root.

```sh
npm install --global @webos-tools/cli@3.2.6
ares-config --profile tv
mkdir dist
ares-package --no-minify app service -o dist
```

In the LG Simulator, load the `service` directory under **File → Add Service**, start it, then load the `app` directory. On physical hardware install the generated IPK. [Simulator guide](https://webostv.developer.lge.com/develop/tools/simulator-dev-guide)

Version 1.0.0 was tested in LG webOS TV 26 Simulator with its companion service. Search, public feed, real public video at 3840 × 2160 and remote Back were exercised there. Email sign-in, session renewal, subscriptions and sign-out were also tested with a local test fixture. A physical LG TV and a real subscriber account were unavailable for testing.

To rebuild the release archives on Windows, run `.\installer\Build.ps1` and then `python tools/package_release.py dist/com.community.heroherotv_1.0.0_all.ipk dist`. Installer tests run with `python installer/test-offline.py` and use simulated devices.

[![Star Herohero TV on GitHub](docs/github-star.svg)](https://github.com/rebrma/herohero-webos#top)

If the app helped you watch on your LG TV, a **Star** on GitHub helps others find it.
