# Herohero TV pro LG webOS

**Čeština** · [English](README.md)

Neoficiální přehrávač Herohero navržený pro LG TV s webOS 6.0 a novějším. Na televizi můžeš otevřít předplatná, vyhledat tvůrce, přečíst si popis epizody a pokračovat od uloženého místa. Aplikaci můžeš ovládat šipkami a OK nebo ukazatelem Magic Remote. Aplikace i instalátory mají češtinu a angličtinu.

## Instalace

Stáhni a **rozbal celý archiv** pro svůj počítač. Obsahuje televizní aplikaci, instalátor a návody v obou jazycích. [Nejnovější vydání](https://github.com/rebrma/herohero-webos/releases/latest)

| Počítač | Soubor | Po rozbalení |
| --- | --- | --- |
| Windows 10/11 x64 | `Herohero-LG-1.0.0-Windows.zip` | Spusť `Herohero-LG-Setup.exe` |
| macOS, Intel i Apple silicon | `Herohero-LG-1.0.0-macOS-Linux.tar.gz` | V Terminálu spusť `node ./Herohero-LG-Setup.cjs` |
| Linux x64 nebo ARM64 | Stejný archiv jako pro macOS | V terminálu spusť `node ./Herohero-LG-Setup.cjs` |

1. Na počítač nainstaluj Node.js 20 nebo novější. Na LG TV otevři **Apps**, nainstaluj **Developer Mode** a přihlas se v něm svým účtem LG Developer. Zapni **Dev Mode Status** a nech TV restartovat. [Node.js LTS](https://nodejs.org/en/download) · [Obrázkový návod od LG](https://webostv.developer.lge.com/develop/getting-started/developer-mode-app)
2. Připoj počítač a TV ke stejné síti. Na TV znovu otevři **Developer Mode**, zapni **Key Server** a poznamenej si IP adresu televizoru. Na počítači spusť instalátor a projdi párováním. Kód **Passphrase** opiš z TV včetně velkých a malých písmen.
3. Po spuštění Herohero na TV vyber **Přihlásit se** a zadej e-mail a heslo svého účtu Herohero. V nabídce otevři předplatná nebo vyhledej tvůrce.

V [podrobném návodu](docs/INSTALL.cs.md) najdeš příkazy pro svůj systém, aktualizace, obnovení Developer Mode i řešení potíží. Pokud používáš nástroje LG, můžeš si stáhnout také samostatný IPK.

**Chceš aplikaci spustit na počítači bez TV?** Stáhni `Herohero-LG-1.0.0-Simulator.zip` a postupuj podle [návodu pro simulátor LG](docs/SIMULATOR.cs.md).

<details>
<summary>Přihlášení v LG webOS TV 26 Simulatoru</summary>

![Přihlašovací obrazovka Herohero v simulátoru LG](docs/lg-simulator-login.png)

</details>

## Přehrávání

- **Domů** zobrazí rozkoukané a oblíbené epizody. Otevřením karty zobrazíš popis a možnosti přehrání od začátku nebo od uložené pozice.
- Na časové ose vyber šipkami **vlevo/vpravo** místo a potvrď ho tlačítkem **OK**. **Zpět** zruší rozpracovaný posun nebo tě vrátí na předchozí obrazovku. Nabídka kvality závisí na streamu a přehrávači TV.
- U zamčeného příspěvku můžeš přejít na stránku tvůrce. Předplatné se platí na Herohero. Platební kartu do televizní aplikace nezadáváš.
- Jazyk změníš v nabídce **English / Čeština**. Odhlášením z televizoru odstraníš uložené přihlášení.

## Sestavení a zkouška

Ve složce `app/` je televizní rozhraní, ve složce `service/` doprovodná služba pro webOS. Obě části zabal společně. Z kořene repozitáře spusť příkazy pro TV profil LG CLI.

```sh
npm install --global @webos-tools/cli@3.2.6
ares-config --profile tv
mkdir dist
ares-package --no-minify app service -o dist
```

V simulátoru LG přidej složku `service` přes **File → Add Service**, službu spusť a pak otevři složku `app`. Do fyzické TV se instaluje hotový IPK. [Návod k simulátoru LG](https://webostv.developer.lge.com/develop/tools/simulator-dev-guide)

Ve verzi 1.0.0 jsme v LG webOS TV 26 Simulatoru s přibalenou službou ověřili vyhledávání, veřejný katalog, přehrání skutečného veřejného videa v rozlišení 3840 × 2160 a tlačítko Zpět. Přihlášení e-mailem, obnovení relace, odběry a odhlášení jsme otestovali s místním modelem účtu. Fyzickou LG TV a skutečný předplatitelský účet jsme k testu neměli.

Pro sestavení distribučních archivů ve Windows spusť `.\installer\Build.ps1` a potom `python tools/package_release.py dist/com.community.heroherotv_1.0.0_all.ipk dist`. Příkaz `python installer/test-offline.py` ověří instalátor pomocí simulovaných zařízení.

[![Dát projektu hvězdičku](docs/github-star.svg)](https://github.com/rebrma/herohero-webos#top)

Pokud se ti s aplikací na LG dobře sleduje Herohero, potěší mě hvězdička přes **Star** na GitHubu.
