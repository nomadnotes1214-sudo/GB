import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const mobileDirectory = dirname(fileURLToPath(import.meta.url));
const projectDirectory = join(mobileDirectory, 'android');
const packageDirectory = join(projectDirectory, 'app', 'src', 'main', 'java', 'com', 'nomadnotes', 'photovault');
const sourceDirectory = join(mobileDirectory, 'android-native', 'com', 'nomadnotes', 'photovault');
const activityPath = join(packageDirectory, 'MainActivity.java');
const manifestPath = join(projectDirectory, 'app', 'src', 'main', 'AndroidManifest.xml');
const webIndexPath = join(mobileDirectory, 'www', 'index.html');

if (!existsSync(activityPath) || !existsSync(manifestPath)) {
    throw new Error('Create the Capacitor Android project before setting up PhotoVault native media support.');
}

for (const filename of ['VaultMediaPlugin.java', 'MediaDeleteActivity.java']) {
    copyFileSync(join(sourceDirectory, filename), join(packageDirectory, filename));
}

let activity = readFileSync(activityPath, 'utf8');
if (!activity.includes('registerPlugin(VaultMediaPlugin.class)')) {
    const classDeclaration = /public class MainActivity extends BridgeActivity\s*\{/;
    if (!classDeclaration.test(activity)) {
        throw new Error('The generated MainActivity has an unexpected structure; VaultMediaPlugin was not registered.');
    }
    activity = activity.replace(
        classDeclaration,
        'public class MainActivity extends BridgeActivity {\n' +
            '    @Override\n' +
            '    public void onCreate(android.os.Bundle savedInstanceState) {\n' +
            '        registerPlugin(VaultMediaPlugin.class);\n' +
            '        super.onCreate(savedInstanceState);\n' +
            '    }'
    );
    writeFileSync(activityPath, activity);
}

let manifest = readFileSync(manifestPath, 'utf8');
if (!manifest.includes('com.nomadnotes.photovault.MediaDeleteActivity')) {
    if (!manifest.includes('</application>')) {
        throw new Error('The generated Android manifest has an unexpected structure; delete confirmation was not registered.');
    }
    manifest = manifest.replace(
        '</application>',
        '        <activity android:name="com.nomadnotes.photovault.MediaDeleteActivity" android:exported="false" />\n' +
            '    </application>'
    );
    writeFileSync(manifestPath, manifest);
}

if (existsSync(webIndexPath)) {
    let webIndex = readFileSync(webIndexPath, 'utf8');
    if (!webIndex.includes('src="capacitor.js"')) {
        const scriptTag = '    <script src="capacitor.js" defer></script>\n';
        const appScript = '    <script src="script.js" defer></script>';
        if (!webIndex.includes(appScript)) {
            throw new Error('The mobile app entry point was not found; Capacitor bridge was not added.');
        }
        webIndex = webIndex.replace(appScript, scriptTag + appScript);
        writeFileSync(webIndexPath, webIndex);
    }
}

console.log(`Configured native vault media support in ${resolve(projectDirectory)}.`);
