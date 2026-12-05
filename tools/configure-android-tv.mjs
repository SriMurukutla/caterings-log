import {readFileSync,writeFileSync} from "node:fs";
const file="android/app/src/main/AndroidManifest.xml";
let xml=readFileSync(file,"utf8");
xml=xml.replace("<application",`<uses-feature android:name="android.software.leanback" android:required="false" />\n    <uses-feature android:name="android.hardware.touchscreen" android:required="false" />\n    <application`);
xml=xml.replace("android:theme=",`android:banner="@mipmap/ic_launcher" android:theme=`);
xml=xml.replace('<category android:name="android.intent.category.LAUNCHER" />','<category android:name="android.intent.category.LAUNCHER" />\n                <category android:name="android.intent.category.LEANBACK_LAUNCHER" />');
writeFileSync(file,xml);
