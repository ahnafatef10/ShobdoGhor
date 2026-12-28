set -e
J=/usr/lib/android-sdk/platforms/android-23/android.jar
# resources in res/values-v31 need an android.jar of API 31 or newer (only used to link resources, not packed into the app)
R=${RES_JAR:-$HOME/sdk/android-33.jar}
[ -f "$R" ] || { echo "Set RES_JAR to an android.jar of API 31+ (platforms/android-33/android.jar)"; exit 1; }
rm -rf obj out; mkdir obj out
aapt package -f -M AndroidManifest.xml -S res -A assets -I $R --min-sdk-version 21 --target-sdk-version 34 --version-code 5 --version-name 2.3 -F out/u.apk
javac -source 8 -target 8 -nowarn -encoding utf-8 -cp $J -d obj MainActivity.java
dalvik-exchange --dex --min-sdk-version=21 --output=out/classes.dex obj
(cd out && zip -q u.apk classes.dex)
zipalign -f 4 out/u.apk out/a.apk
[ -f key.jks ] || keytool -genkeypair -keystore key.jks -storepass android -keypass android -alias k -keyalg RSA -keysize 2048 -validity 10000 -dname CN=Shobdoghor
apksigner sign --ks key.jks --ks-pass pass:android --out out/Shobdoghor.apk out/a.apk
apksigner verify out/Shobdoghor.apk
