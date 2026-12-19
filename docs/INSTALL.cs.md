# Instalace Herohero TV na televizor LG

[English](INSTALL.md)

Potřebuješ televizor s webOS, počítač ve stejné místní síti a účet LG Developer. Aplikace cílí na webOS 6.0 a novější. Toto vydání se instaluje přes LG Developer Mode.

## Připrav televizor

1. Přihlas se na vývojářský web LG a aktivuj účet LG Developer. Na televizoru otevři **Apps**, vyhledej **Developer Mode** od LG a nainstaluj ho.
2. Otevři Developer Mode, přihlas se účtem LG a zapni **Dev Mode Status**. Televizor se restartuje.
3. Znovu otevři **Developer Mode** a zapni **Key Server**. Nech na obrazovce IP adresu televizoru a **Passphrase**. Obojí budeš potřebovat při párování z počítače. [Obrázkový postup LG](https://webostv.developer.lge.com/develop/getting-started/developer-mode-app)

## Spusť instalátor na počítači

Nainstaluj aktuální **Node.js LTS**, alespoň verzi 20, včetně npm. Po instalaci otevři nové okno terminálu. Příkazy `node --version` a `npm --version` mají vypsat čísla verzí. Instalátor použije dostupné nástroje LG. Když chybí, nabídne stažení LG CLI 3.2.6 do složky tvého uživatele. K tomuto stažení potřebuje internet. [Stažení Node.js](https://nodejs.org/en/download) · [Dokumentace LG CLI](https://webostv.developer.lge.com/develop/tools/cli-installation)

**Windows.** Stáhni `Herohero-LG-1.0.0-Windows.zip`, klikni na něj pravým tlačítkem a vyber **Extrahovat vše**. V rozbalené složce spusť `Herohero-LG-Setup.exe`. EXE i IPK ponech vedle sebe. Komunitní EXE nemá podpis Authenticode. Pokud chceš ověřit stažený ZIP, spusť v PowerShellu `Get-FileHash .\Herohero-LG-1.0.0-Windows.zip -Algorithm SHA256` a porovnej výsledek se seznamem kontrolních součtů u vydání.

**macOS.** Otevři Terminál ve složce se staženým archivem. Následující příkazy vytvoří podsložku a spustí instalátor. Kontrolní součet archivu zjistíš příkazem `shasum -a 256 Herohero-LG-1.0.0-macOS-Linux.tar.gz`.

```sh
tar -xzf Herohero-LG-1.0.0-macOS-Linux.tar.gz
cd Herohero-LG-1.0.0
node ./Herohero-LG-Setup.cjs
```

**Linux.** V terminálu přejdi do složky se staženým archivem a spusť stejné tři příkazy jako na macOS. Kontrolní součet zjistíš příkazem `sha256sum Herohero-LG-1.0.0-macOS-Linux.tar.gz`. Stejný instalátor využije Node.js pro architekturu tvého počítače.

**V instalátoru.** Vyber češtinu nebo angličtinu a zadej **IPv4 adresu televizoru**. Až tě LG CLI vyzve, opiš šestimístný kód **Passphrase** přesně podle TV včetně velkých a malých písmen. Instalátor ověří spojení, nainstaluje přiložený IPK a spustí Herohero TV. Teprve na přihlašovací obrazovce televizní aplikace zadej e-mail a heslo svého účtu **Herohero**.

## Aktualizace a prodloužení Developer Mode

Při aktualizaci rozbal nové vydání a znovu spusť jeho instalátor pro stejnou TV. V aplikaci Developer Mode průběžně kontroluj **Remain Session**. Před vypršením můžeš termín prodloužit tlačítkem **Extend**. Při vypnutí Developer Mode LG odstraní aplikace nainstalované tímto způsobem. [Podrobnosti od LG](https://webostv.developer.lge.com/develop/getting-started/developer-mode-app)

## Když se něco nepovede

| Problém | Co zkontrolovat |
| --- | --- |
| Počítač nevidí TV | Ověř aktuální IP adresu v Developer Mode a společnou místní síť. Oddělená Wi-Fi pro hosty nebo VPN mohou bránit spojení. |
| Párování selže | Otevři Developer Mode, zapni **Key Server** a do výzvy LG CLI opiš právě zobrazený kód včetně velikosti písmen. |
| CLI hlásí profil OSE | Používáš-li globálně instalované LG CLI, spusť `ares-config --profile tv` a zopakuj instalaci. |
| Instalátoru chybí balíček | Rozbal celý stažený archiv. Soubor `com.community.heroherotv_1.0.0_all.ipk` musí ležet vedle instalátoru. |
| Herohero odmítá přihlášení | Ověř e-mail a heslo na webu Herohero. Formulář na TV používá e-mail a heslo. Pokud používáš pouze sociální přihlášení, ověř na webu, zda tvůj účet umožňuje nastavit heslo. |
| Příspěvek je zamčený nebo chybí podporovaný stream | Na stránce tvůrce na Herohero zkontroluj své členství a dostupnost příspěvku. |

## Ruční instalace přes LG CLI

Pokud už máš televizor spárovaný s LG CLI, nahraď `my-tv` názvem svého zařízení. Příkazy spusť ve složce s IPK.

```sh
ares-install --device my-tv com.community.heroherotv_1.0.0_all.ipk
ares-launch --device my-tv com.community.heroherotv
```

Aplikaci můžeš odinstalovat ze seznamu aplikací v televizoru.
