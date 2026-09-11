# Welcome to your Expo app 👋

## Map development setup

This app uses MapLibre Native for the Android map and 3D buildings. It must run in a custom development build; Expo Go is not supported.

### Requirements

- Node.js 20.19 or newer
- JDK 17 (Eclipse Temurin recommended)
- Android Studio with Android SDK Platform 36 and Platform-Tools
- An Android emulator or Android device
- A MapTiler API key

### Setup

Create `MyApp/.env` locally. Do not commit this file:

```env
EXPO_PUBLIC_MAPTILER_KEY=your_maptiler_api_key
```

The value is the API key from the MapTiler Cloud account used for the map tiles and 3D building data. Each team member should use an approved key from the team account. Do not paste a real key into this README, `.env.example`, or source code.

Then run:

```bash
npm install
npx expo run:android
```

For a connected device, use `npx expo run:android --device`. After the native development build is installed, start Metro with:

```bash
npx expo start --dev-client --lan
```

Open the installed MyApp development build, not Expo Go. The map requires internet access to load MapTiler tiles.

### Android phone setup

For a physical phone, enable **Developer options** and **USB debugging**, then connect the phone and verify it is detected:

```powershell
adb devices
```

For wireless debugging on Android 11 or newer, put the phone and computer on the same Wi-Fi. On the phone, open **Developer options > Wireless debugging > Pair device with pairing code**, then run the pairing command using the address and port shown on the phone:

```powershell
adb pair PHONE_IP:PAIRING_PORT
```

Enter the temporary pairing code from the phone. Then copy the separate **IP address & Port** from the main Wireless debugging screen and connect:

```powershell
adb connect PHONE_IP:DEBUG_PORT
adb devices
```

The phone should appear with status `device`. Install the development build with:

```powershell
npx expo run:android --device
```

After installation, keep the phone and computer on the same Wi-Fi and run `npx expo start --dev-client --lan`. Open the installed MyApp development build, not Expo Go.

### Map files

- `src/components/MapViewer.tsx` contains the native map, 2D/3D toggle, Manila bounds, building layer, and map overlay.
- `src/components/HomePage.tsx` places the map in the home screen and controls the 2D/3D state.
- `app.json` enables the MapLibre config plugin.
- `package.json` and `package-lock.json` define the required dependencies.
- `.env.example` documents the required environment variable.

The Android and `.expo` folders are generated/local build output and should not be copied as source files. The team should run `npx expo run:android` to generate the native project.

Tile-request warnings such as `stream was reset: CANCEL` can occur while panning because MapLibre cancels tiles that are no longer visible. They are not build errors.

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
