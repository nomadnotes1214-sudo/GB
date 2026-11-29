const installAppButton = document.getElementById('install-app-button');
const installHelpDialog = document.getElementById('install-help-dialog');
const closeInstallHelp = document.getElementById('close-install-help');
const installDesktopInstructions = document.getElementById('install-desktop-instructions');
const installAndroidInstructions = document.getElementById('install-android-instructions');
const installIosInstructions = document.getElementById('install-ios-instructions');
const installHttpsNote = document.getElementById('install-https-note');
const installMessage = document.getElementById('install-message');

let deferredInstallPrompt;
let serviceWorkerError;

function isInstalledApp() {
    return window.matchMedia('(display-mode: standalone)').matches ||
        window.navigator.standalone === true;
}

function showInstallInstructions() {
    installDesktopInstructions.hidden = true;
    installAndroidInstructions.hidden = true;
    installIosInstructions.hidden = true;
    installHttpsNote.hidden = window.isSecureContext && 'serviceWorker' in navigator;

    const userAgent = navigator.userAgent || '';
    if (/iPad|iPhone|iPod/.test(userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
        installIosInstructions.hidden = false;
    } else if (/Android/i.test(userAgent)) {
        installAndroidInstructions.hidden = false;
    } else {
        installDesktopInstructions.hidden = false;
    }

    installMessage.textContent = serviceWorkerError
        ? 'Offline app setup could not finish. Check your connection, then reload PhotoVault.'
        : '';
    installMessage.dataset.kind = serviceWorkerError ? 'error' : 'info';
    installHelpDialog.showModal();
}

installAppButton.addEventListener('click', async function () {
    if (deferredInstallPrompt) {
        const promptEvent = deferredInstallPrompt;
        deferredInstallPrompt = undefined;
        try {
            await promptEvent.prompt();
            const result = await promptEvent.userChoice;
            if (result.outcome === 'accepted') {
                installAppButton.hidden = true;
                installMessage.textContent = 'PhotoVault is being installed on this device.';
                installMessage.dataset.kind = 'info';
                return;
            }
            installAppButton.hidden = false;
            return;
        } catch (error) {
            console.error('Unable to open the PhotoVault install prompt:', error);
            showInstallInstructions();
            installMessage.textContent = 'The install prompt could not be opened. Use your browser menu to install PhotoVault.';
            installMessage.dataset.kind = 'error';
            return;
        }
        showInstallInstructions();
        return;
    }
    showInstallInstructions();
});

closeInstallHelp.addEventListener('click', function () {
    installHelpDialog.close();
});

window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferredInstallPrompt = event;
    installAppButton.hidden = false;
});

window.addEventListener('appinstalled', function () {
    deferredInstallPrompt = undefined;
    installAppButton.hidden = true;
});

if (isInstalledApp()) {
    installAppButton.hidden = true;
}

if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('./service-worker.js', { scope: './' })
        .then(function () {
            serviceWorkerError = undefined;
        })
        .catch(function (error) {
            serviceWorkerError = error;
            console.error('Unable to enable PhotoVault offline support:', error);
        });
} else {
    serviceWorkerError = new Error('Secure hosting is required for offline support.');
}
