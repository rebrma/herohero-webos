# Run Herohero in the LG Simulator

[Česky](SIMULATOR.cs.md)

1. Launch **LG webOS TV 26 Simulator**. To install it, follow [LG’s simulator installation guide](https://webostv.developer.lge.com/develop/tools/simulator-installation).
2. Extract `Herohero-LG-1.0.0-Simulator.zip` under your user profile, for example in Documents. The extracted directory contains `app` and `service`.
3. Choose **File → Add Service** and select the **service** directory containing `package.json`. In **Tools → Service List**, turn on `com.community.heroherotv.service` if it is stopped.
4. Choose **File → Launch App** and select the **app** directory containing `appinfo.json`. The **Service** and **App** buttons on the virtual remote perform the same actions.
5. In Herohero, select **Home** for public episodes or **Sign in** to use your own account. Use the top menu to change language. Try navigating with the virtual remote.

If the interface opens but the feed stays empty, check the internet connection and the running service in **Tools → Service List**. Keep the two directories in place for subsequent launches. To install on a physical TV, use an installer from [Releases](https://github.com/rebrma/herohero-webos/releases/latest).

The simulator uses the computer’s media capabilities. Resolution, codec support and performance can differ on a TV. [Simulator features and limitations](https://webostv.developer.lge.com/develop/tools/simulator-introduction)
