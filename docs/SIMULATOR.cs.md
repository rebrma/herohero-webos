# Herohero v simulátoru LG

[English](SIMULATOR.md)

1. Spusť **LG webOS TV 26 Simulator**. Pokud ho potřebuješ nainstalovat, použij [návod LG](https://webostv.developer.lge.com/develop/tools/simulator-installation).
2. Rozbal `Herohero-LG-1.0.0-Simulator.zip` do složky ve svém uživatelském profilu, například do Dokumentů. Uvnitř najdeš složky `app` a `service`.
3. V simulátoru zvol **File → Add Service** a vyber složku **service** obsahující `package.json`. V **Tools → Service List** zapni `com.community.heroherotv.service`, pokud ještě neběží.
4. Zvol **File → Launch App** a vyber složku **app** obsahující `appinfo.json`. Stejné akce zpřístupňují tlačítka **Service** a **App** dole na virtuálním ovladači.
5. Na obrazovce Herohero zvol **Domů** pro veřejné epizody nebo **Přihlásit se** pro vlastní účet. Jazyk změníš v horní nabídce. Navigaci můžeš vyzkoušet také na virtuálním ovladači.

Pokud se zobrazí obrazovka aplikace, ale nenačte se žádná epizoda, zkontroluj internet a běžící službu v **Tools → Service List**. Složky ponech na místě i pro příští spuštění. Pro fyzickou televizi stáhni příslušný instalační archiv ze [sekce Releases](https://github.com/rebrma/herohero-webos/releases/latest).

Simulátor používá multimediální výbavu počítače. Rozlišení, podpora kodeků a plynulost na konkrétní TV se mohou lišit. [Možnosti a omezení simulátoru](https://webostv.developer.lge.com/develop/tools/simulator-introduction)
