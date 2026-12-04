const databaseName = 'my-media-library';
const databaseVersion = 2;
const mediaStoreName = 'media';
const vaultStoreName = 'vault';
const vaultFormatVersion = 3;
const keyDerivationIterations = 600000;
const verifierText = 'my-media-library-encryption-check-v1';
const autoLockDelay = 5 * 60 * 1000;
const failedAttemptsPerLockout = 5;
const lockoutDurations = [5 * 60 * 1000, 20 * 60 * 1000, 24 * 60 * 60 * 1000];
const supabaseConfiguration = window.PHOTOVAULT_SUPABASE_CONFIG || {};
const authAccessTokenStorageKey = 'photovault-supabase-access-token';
const authRefreshTokenStorageKey = 'photovault-supabase-refresh-token';
const authExpiryStorageKey = 'photovault-supabase-expires-at';
const authFlowStorageKey = 'photovault-supabase-flow';
const capacitor = window.Capacitor;
const vaultMediaPlugin = capacitor && capacitor.isNativePlatform() && capacitor.registerPlugin
    ? capacitor.registerPlugin('VaultMedia')
    : null;
const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

const vaultScreen = document.getElementById('vault-screen');
const vaultTitle = document.getElementById('vault-title');
const vaultDescription = document.getElementById('vault-description');
const vaultForm = document.getElementById('vault-form');
const vaultSubmit = document.getElementById('vault-submit');
const vaultMessage = document.getElementById('vault-message');
const masterPassword = document.getElementById('master-password');
const confirmPassword = document.getElementById('confirm-password');
const confirmPasswordField = document.getElementById('confirm-password-field');
const passwordHint = document.getElementById('password-hint');
const forgotPasswordHelp = document.getElementById('forgot-password-help');
const legacyNotice = document.getElementById('legacy-notice');
const settingsMenu = document.getElementById('settings-menu');
const lockButton = document.getElementById('lock-button');
const changePasswordButton = document.getElementById('change-password-button');
const recoveryKeyButton = document.getElementById('recovery-key-button');
const exportBackupButton = document.getElementById('export-backup-button');
const restoreBackupButton = document.getElementById('restore-backup-button');
const recoveryEmailButton = document.getElementById('recovery-email-button');
const recoveryPhoneButton = document.getElementById('recovery-phone-button');
const enableEmailRecoveryButton = document.getElementById('email-recovery-button');
const passwordChangeDialog = document.getElementById('change-password-dialog');
const passwordChangeForm = document.getElementById('change-password-form');
const currentMasterPassword = document.getElementById('current-master-password');
const newMasterPassword = document.getElementById('new-master-password');
const confirmNewMasterPassword = document.getElementById('confirm-new-master-password');
const passwordChangeSubmit = document.getElementById('confirm-password-change');
const cancelPasswordChange = document.getElementById('cancel-password-change');
const passwordChangeMessage = document.getElementById('password-change-message');
const recoveryContactDialog = document.getElementById('recovery-contact-dialog');
const recoveryContactForm = document.getElementById('recovery-contact-form');
const recoveryContactTitle = document.getElementById('recovery-contact-title');
const recoveryContactLabel = document.getElementById('recovery-contact-label');
const recoveryContactInput = document.getElementById('recovery-contact-value');
const recoveryContactMessage = document.getElementById('recovery-contact-message');
const cancelRecoveryContact = document.getElementById('cancel-recovery-contact');
const saveRecoveryContact = document.getElementById('save-recovery-contact');
const forgotPasswordForm = document.getElementById('forgot-password-form');
const recoveryCodeInput = document.getElementById('recovery-code-input');
const recoveryNewPassword = document.getElementById('recovery-new-password');
const recoveryConfirmPassword = document.getElementById('recovery-confirm-password');
const forgotPasswordSubmit = document.getElementById('forgot-password-submit');
const forgotPasswordMessage = document.getElementById('forgot-password-message');
const replaceRecoveryKeyDialog = document.getElementById('replace-recovery-key-dialog');
const replaceRecoveryKeyForm = document.getElementById('replace-recovery-key-form');
const recoveryKeyCurrentPassword = document.getElementById('recovery-key-current-password');
const replaceRecoveryKeyMessage = document.getElementById('replace-recovery-key-message');
const cancelReplaceRecoveryKey = document.getElementById('cancel-replace-recovery-key');
const confirmReplaceRecoveryKey = document.getElementById('confirm-replace-recovery-key');
const recoveryKeyDialog = document.getElementById('recovery-key-dialog');
const recoveryKeyForm = document.getElementById('recovery-key-form');
const recoveryKeyValue = document.getElementById('recovery-key-value');
const recoveryKeySaved = document.getElementById('recovery-key-saved');
const confirmRecoveryKey = document.getElementById('confirm-recovery-key');
const copyRecoveryKey = document.getElementById('copy-recovery-key');
const downloadRecoveryKey = document.getElementById('download-recovery-key');
const recoveryKeyMessage = document.getElementById('recovery-key-message');
const emailRecoveryRequestForm = document.getElementById('email-recovery-request-form');
const forgotRecoveryMethod = document.getElementById('forgot-recovery-method');
const forgotEmailField = document.getElementById('forgot-email-field');
const forgotEmailInput = document.getElementById('forgot-email-input');
const forgotPhoneField = document.getElementById('forgot-phone-field');
const forgotPhoneInput = document.getElementById('forgot-phone-input');
const sendEmailRecoveryLink = document.getElementById('send-email-recovery-link');
const emailRecoveryRequestMessage = document.getElementById('email-recovery-request-message');
const forgotPhoneCodeStep = document.getElementById('forgot-phone-code-step');
const forgotPhoneCode = document.getElementById('forgot-phone-code');
const verifyForgotPhoneCode = document.getElementById('verify-forgot-phone-code');
const emailPasswordResetPanel = document.getElementById('email-password-reset-panel');
const emailRecoveryRestorePanel = document.getElementById('email-recovery-restore-panel');
const chooseEmailRecoveryBackup = document.getElementById('choose-email-recovery-backup');
const emailPasswordResetForm = document.getElementById('email-password-reset-form');
const emailResetNewPassword = document.getElementById('email-reset-new-password');
const emailResetConfirmPassword = document.getElementById('email-reset-confirm-password');
const confirmEmailPasswordReset = document.getElementById('confirm-email-password-reset');
const emailPasswordResetMessage = document.getElementById('email-password-reset-message');
const enableEmailRecoveryDialog = document.getElementById('enable-account-recovery-dialog');
const enableEmailRecoveryForm = document.getElementById('enable-account-recovery-form');
const enableRecoveryMethod = document.getElementById('enable-recovery-method');
const enableRecoveryEmailField = document.getElementById('enable-recovery-email-field');
const enableEmailRecoveryAddress = document.getElementById('enable-recovery-email');
const enableRecoveryPhoneField = document.getElementById('enable-recovery-phone-field');
const enableRecoveryPhone = document.getElementById('enable-recovery-phone');
const enableRecoveryCodeField = document.getElementById('enable-recovery-code-field');
const enableRecoveryCode = document.getElementById('enable-recovery-code');
const enableRecoveryPasswordField = document.getElementById('enable-recovery-password-field');
const enableRecoveryPassword = document.getElementById('enable-recovery-password');
const enableEmailRecoveryMessage = document.getElementById('enable-account-recovery-message');
const sendEnableEmailRecovery = document.getElementById('send-enable-account-recovery');
const verifyEnableRecoveryCode = document.getElementById('verify-enable-recovery-code');
const finishEnableRecovery = document.getElementById('finish-enable-recovery');
const cancelEnableEmailRecovery = document.getElementById('cancel-enable-account-recovery');
const backupFilePicker = document.getElementById('backup-file-picker');
const restoreBackupDialog = document.getElementById('restore-backup-dialog');
const restoreBackupForm = document.getElementById('restore-backup-form');
const restoreBackupPassword = document.getElementById('restore-backup-password');
const restoreBackupRecoveryKey = document.getElementById('restore-backup-recovery-key');
const restoreBackupCredentials = document.getElementById('restore-backup-credentials');
const restoreEmailPasswordFields = document.getElementById('restore-email-password-fields');
const restoreEmailNewPassword = document.getElementById('restore-email-new-password');
const restoreEmailConfirmPassword = document.getElementById('restore-email-confirm-password');
const restoreBackupMessage = document.getElementById('restore-backup-message');
const restoreBackupHint = document.getElementById('restore-backup-hint');
const confirmRestoreBackup = document.getElementById('confirm-restore-backup');
const cancelRestoreBackup = document.getElementById('cancel-restore-backup');
const libraryApp = document.getElementById('library-app');
const chooseFilesButton = document.getElementById('choose-files');
const filePicker = document.getElementById('file-picker');
const statusMessage = document.getElementById('status-message');
const photosGrid = document.getElementById('photos-grid');
const videosGrid = document.getElementById('videos-grid');
const photosEmpty = document.getElementById('photos-empty');
const videosEmpty = document.getElementById('videos-empty');
const mediaCount = document.getElementById('media-count');
const photoCount = document.getElementById('photo-count');
const videoCount = document.getElementById('video-count');

let database;
let vaultRecord;
let encryptionKey;
let previewUrls = [];
let autoLockTimer;
let lockoutTimer;
let lockoutUntil = 0;
let vaultSession = 0;
let changingPassword = false;
let restoringBackup = false;
let replacingRecoveryKey = false;
let activeRecoveryContact;
let pendingBackup;
let supabaseAccessToken = '';
let supabaseRefreshToken = '';
let supabaseTokenExpiresAt = 0;
let pendingSupabaseFlow = '';
let pendingSmsPhone = '';
let pendingSmsFlow = '';
let smsResendTimer;
let pendingRecoveredVaultKeyBytes;
let pendingRecoveredVaultUserId = '';
let supabaseCallbackError = '';

function setVaultMessage(message, kind) {
    vaultMessage.textContent = message;
    vaultMessage.dataset.kind = kind || 'info';
}

function setStatus(message, kind) {
    statusMessage.textContent = message;
    statusMessage.dataset.kind = kind || 'info';
}

function setPasswordChangeMessage(message, kind) {
    passwordChangeMessage.textContent = message;
    passwordChangeMessage.dataset.kind = kind || 'info';
}

function setRecoveryContactMessage(message, kind) {
    recoveryContactMessage.textContent = message;
    recoveryContactMessage.dataset.kind = kind || 'info';
}

function openDatabase() {
    return new Promise(function (resolve, reject) {
        if (!('indexedDB' in window)) {
            reject(new Error('This browser does not support local encrypted storage.'));
            return;
        }

        const request = window.indexedDB.open(databaseName, databaseVersion);

        request.onupgradeneeded = function () {
            const db = request.result;
            if (!db.objectStoreNames.contains(mediaStoreName)) {
                db.createObjectStore(mediaStoreName, { keyPath: 'id', autoIncrement: true });
            }
            if (!db.objectStoreNames.contains(vaultStoreName)) {
                db.createObjectStore(vaultStoreName, { keyPath: 'key' });
            }
        };

        request.onerror = function () {
            reject(request.error || new Error('The local media library could not be opened.'));
        };

        request.onblocked = function () {
            setVaultMessage('Close other tabs using this library, then reload this page.', 'error');
        };

        request.onsuccess = function () {
            const db = request.result;
            db.onversionchange = function () {
                db.close();
            };
            resolve(db);
        };
    });
}

function getCryptoSubtle() {
    if (!window.crypto || !window.crypto.subtle) {
        throw new Error('Secure encryption is not available here. Open this page in a supported, up-to-date browser.');
    }

    return window.crypto.subtle;
}

async function deriveEncryptionKey(password, salt) {
    const subtle = getCryptoSubtle();
    const passwordBytes = textEncoder.encode(password);

    try {
        const passwordMaterial = await subtle.importKey(
            'raw',
            passwordBytes,
            'PBKDF2',
            false,
            ['deriveKey']
        );

        return await subtle.deriveKey(
            {
                name: 'PBKDF2',
                salt: salt,
                iterations: keyDerivationIterations,
                hash: 'SHA-256'
            },
            passwordMaterial,
            { name: 'AES-GCM', length: 256 },
            false,
            ['encrypt', 'decrypt']
        );
    } finally {
        passwordBytes.fill(0);
    }
}

function createRandomId() {
    const bytes = window.crypto.getRandomValues(new Uint8Array(16));
    return Array.from(bytes, function (byte) {
        return byte.toString(16).padStart(2, '0');
    }).join('');
}

async function encryptBytes(key, id, purpose, bytes) {
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const additionalData = textEncoder.encode(`${purpose}:${id}`);
    const ciphertext = await getCryptoSubtle().encrypt(
        { name: 'AES-GCM', iv: iv, additionalData: additionalData },
        key,
        bytes
    );

    return { iv: iv, ciphertext: ciphertext };
}

async function decryptBytes(key, id, purpose, iv, ciphertext) {
    const additionalData = textEncoder.encode(`${purpose}:${id}`);
    return getCryptoSubtle().decrypt(
        { name: 'AES-GCM', iv: iv, additionalData: additionalData },
        key,
        ciphertext
    );
}

function bytesToBase64(value) {
    const bytes = value instanceof Uint8Array ? value : new Uint8Array(value);
    let binary = '';
    for (let offset = 0; offset < bytes.length; offset += 0x8000) {
        binary += String.fromCharCode.apply(null, bytes.subarray(offset, offset + 0x8000));
    }
    return window.btoa(binary);
}

function base64ToBytes(value) {
    const binary = window.atob(value);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) {
        bytes[index] = binary.charCodeAt(index);
    }
    return bytes;
}

function validAuthFlow(value) {
    return value === 'enroll' || value === 'recovery';
}

function isValidPhoneNumber(value) {
    return /^\+[1-9]\d{7,14}$/.test(value);
}

function setSupabaseAuthFlow(flow) {
    pendingSupabaseFlow = flow;
    try {
        window.sessionStorage.setItem(authFlowStorageKey, flow);
    } catch (error) {
        console.error('Unable to save the temporary recovery flow:', error);
    }
}

function stopSmsResendCooldown(button, defaultText) {
    if (smsResendTimer) {
        window.clearInterval(smsResendTimer);
        smsResendTimer = undefined;
    }
    if (button) {
        button.disabled = false;
        button.textContent = defaultText;
    }
}

function startSmsResendCooldown(button, resendText) {
    if (smsResendTimer) {
        window.clearInterval(smsResendTimer);
    }
    let remainingSeconds = 60;
    button.disabled = true;
    button.textContent = `Resend code in ${remainingSeconds}s`;
    smsResendTimer = window.setInterval(function () {
        remainingSeconds -= 1;
        if (remainingSeconds <= 0) {
            stopSmsResendCooldown(button, resendText);
            return;
        }
        button.textContent = `Resend code in ${remainingSeconds}s`;
    }, 1000);
}

function clearPendingSmsVerification(button, buttonText) {
    pendingSmsPhone = '';
    pendingSmsFlow = '';
    stopSmsResendCooldown(button, buttonText);
}

function storeSupabaseSession(session) {
    supabaseAccessToken = session.access_token || '';
    supabaseRefreshToken = session.refresh_token || '';
    const expiresAt = Number(session.expires_at);
    const expiresIn = Number(session.expires_in);
    supabaseTokenExpiresAt = Number.isFinite(expiresAt) && expiresAt > 0
        ? expiresAt * 1000
        : Date.now() + (Number.isFinite(expiresIn) && expiresIn > 0 ? expiresIn * 1000 : 3600 * 1000);
    try {
        window.sessionStorage.setItem(authAccessTokenStorageKey, supabaseAccessToken);
        window.sessionStorage.setItem(authRefreshTokenStorageKey, supabaseRefreshToken);
        window.sessionStorage.setItem(authExpiryStorageKey, String(supabaseTokenExpiresAt));
    } catch (error) {
        supabaseCallbackError = 'This browser could not temporarily store the verified recovery session. Keep this tab open and try again.';
    }
}

function clearSupabaseSession() {
    supabaseAccessToken = '';
    supabaseRefreshToken = '';
    supabaseTokenExpiresAt = 0;
    pendingSmsPhone = '';
    pendingSmsFlow = '';
    try {
        window.sessionStorage.removeItem(authAccessTokenStorageKey);
        window.sessionStorage.removeItem(authRefreshTokenStorageKey);
        window.sessionStorage.removeItem(authExpiryStorageKey);
        window.sessionStorage.removeItem(authFlowStorageKey);
    } catch (error) {
        console.error('Unable to clear the temporary email session:', error);
    }
    pendingSupabaseFlow = '';
}

function initializeSupabaseAuthFromUrl() {
    const currentUrl = new URL(window.location.href);
    const fragment = new URLSearchParams(currentUrl.hash.replace(/^#/, ''));
    const query = currentUrl.searchParams;
    const accessToken = fragment.get('access_token') || query.get('access_token');
    const refreshToken = fragment.get('refresh_token') || query.get('refresh_token');
    const flow = query.get('photovault_flow');

    if (accessToken && refreshToken) {
        storeSupabaseSession({
            access_token: accessToken,
            refresh_token: refreshToken,
            expires_at: fragment.get('expires_at') || query.get('expires_at'),
            expires_in: fragment.get('expires_in') || query.get('expires_in')
        });
        if (validAuthFlow(flow)) {
            pendingSupabaseFlow = flow;
            try {
                window.sessionStorage.setItem(authFlowStorageKey, flow);
            } catch (error) {
                supabaseCallbackError = 'The verified recovery session could not be saved for this tab.';
            }
        }
    } else {
        try {
            supabaseAccessToken = window.sessionStorage.getItem(authAccessTokenStorageKey) || '';
            supabaseRefreshToken = window.sessionStorage.getItem(authRefreshTokenStorageKey) || '';
            supabaseTokenExpiresAt = Number(window.sessionStorage.getItem(authExpiryStorageKey)) || 0;
            const storedFlow = window.sessionStorage.getItem(authFlowStorageKey) || '';
            pendingSupabaseFlow = validAuthFlow(flow) ? flow : (validAuthFlow(storedFlow) ? storedFlow : '');
        } catch (error) {
            supabaseCallbackError = 'This browser could not read the temporary email session.';
        }
    }

    const callbackError = fragment.get('error_description') || query.get('error_description');
    if (callbackError) {
        supabaseCallbackError = 'The email link could not be verified. Request a new link and try again.';
    }
    if (accessToken || callbackError || validAuthFlow(flow)) {
        window.history.replaceState(null, document.title, currentUrl.pathname);
    }
}

function getSupabaseBaseUrl() {
    if (typeof supabaseConfiguration.url !== 'string' || typeof supabaseConfiguration.anonKey !== 'string' ||
        !supabaseConfiguration.url.trim() || !supabaseConfiguration.anonKey.trim()) {
        throw new Error('Account recovery is not configured yet. Add the Supabase project URL and public anon key to supabase-config.js.');
    }

    let parsed;
    try {
        parsed = new URL(supabaseConfiguration.url);
    } catch (error) {
        throw new Error('The Supabase project URL in supabase-config.js is invalid.');
    }
    if (parsed.protocol !== 'https:' || !parsed.hostname.endsWith('.supabase.co')) {
        throw new Error('Configure a valid HTTPS Supabase project URL in supabase-config.js.');
    }
    return parsed.origin;
}

async function supabaseRequest(path, options, accessToken) {
    const baseUrl = getSupabaseBaseUrl();
    const headers = {
        apikey: supabaseConfiguration.anonKey,
        Accept: 'application/json'
    };
    if (options && options.body !== undefined) {
        headers['Content-Type'] = 'application/json';
    }
    if (accessToken) {
        headers.Authorization = `Bearer ${accessToken}`;
    }

    const response = await window.fetch(`${baseUrl}${path}`, Object.assign({}, options, {
        headers: Object.assign(headers, options && options.headers ? options.headers : {})
    }));
    const responseText = await response.text();
    let result = {};
    if (responseText) {
        try {
            result = JSON.parse(responseText);
        } catch (error) {
            throw new Error('The recovery service returned an invalid response.');
        }
    }
    if (!response.ok) {
        throw new Error(result.msg || result.message || result.error_description || result.error ||
            `The recovery service returned status ${response.status}.`);
    }
    return result;
}

async function getSupabaseAccessToken() {
    if (supabaseAccessToken && supabaseTokenExpiresAt > Date.now() + 60000) {
        return supabaseAccessToken;
    }
    if (!supabaseRefreshToken) {
        throw new Error('Verify your recovery email or SMS again, then retry.');
    }

    const refreshedSession = await supabaseRequest('/auth/v1/token?grant_type=refresh_token', {
        method: 'POST',
        body: JSON.stringify({ refresh_token: supabaseRefreshToken })
    });
    storeSupabaseSession(refreshedSession);
    if (!supabaseAccessToken) {
        throw new Error('The verified recovery session expired. Request a new link or SMS code and try again.');
    }
    return supabaseAccessToken;
}

function getSupabaseAuthFlow() {
    if (pendingSupabaseFlow) {
        return pendingSupabaseFlow;
    }
    try {
        const flow = window.sessionStorage.getItem(authFlowStorageKey) || '';
        return validAuthFlow(flow) ? flow : '';
    } catch (error) {
        return '';
    }
}

function clearSupabaseAuthFlow() {
    pendingSupabaseFlow = '';
    try {
        window.sessionStorage.removeItem(authFlowStorageKey);
    } catch (error) {
        console.error('Unable to clear the temporary email recovery flow:', error);
    }
}

async function requestSupabaseEmailLink(email, flow, createUser) {
    const baseUrl = getSupabaseBaseUrl();
    const redirectUrl = new URL(window.location.pathname, window.location.origin);
    redirectUrl.searchParams.set('photovault_flow', flow);
    const endpoint = new URL(`${baseUrl}/auth/v1/otp`);
    endpoint.searchParams.set('redirect_to', redirectUrl.toString());

    try {
        window.sessionStorage.setItem(authFlowStorageKey, flow);
    } catch (error) {
        throw new Error('This browser could not prepare the email verification flow.');
    }

    try {
        const result = await supabaseRequest(
            endpoint.pathname + endpoint.search,
            {
                method: 'POST',
                body: JSON.stringify({ email: email.trim(), create_user: createUser })
            }
        );
        pendingSupabaseFlow = flow;
        return result;
    } catch (error) {
        pendingSupabaseFlow = '';
        try {
            window.sessionStorage.removeItem(authFlowStorageKey);
        } catch (storageError) {
            console.error('Unable to clear the failed email flow:', storageError);
        }
        throw error;
    }
}

async function requestSupabasePhoneCode(phone, flow, createUser) {
    const normalizedPhone = phone.trim();
    if (!isValidPhoneNumber(normalizedPhone)) {
        throw new Error('Enter a valid phone number in international format, such as +12345678900.');
    }

    await supabaseRequest('/auth/v1/otp', {
        method: 'POST',
        body: JSON.stringify({
            phone: normalizedPhone,
            create_user: createUser,
            channel: 'sms'
        })
    });
    pendingSmsPhone = normalizedPhone;
    pendingSmsFlow = flow;
}

async function verifySupabasePhoneCode(phone, token, flow) {
    const normalizedPhone = phone.trim();
    if (!isValidPhoneNumber(normalizedPhone) || normalizedPhone !== pendingSmsPhone || flow !== pendingSmsFlow) {
        throw new Error('Request a new SMS code for this phone number before verifying it.');
    }
    if (!/^\d{4,10}$/.test(token.trim())) {
        throw new Error('Enter the verification code from the SMS.');
    }

    const session = await supabaseRequest('/auth/v1/verify', {
        method: 'POST',
        body: JSON.stringify({
            phone: normalizedPhone,
            token: token.trim(),
            type: 'sms'
        })
    });
    if (!session.access_token || !session.refresh_token) {
        throw new Error('The phone verification did not return a valid sign-in session.');
    }
    storeSupabaseSession(session);
    setSupabaseAuthFlow(flow);
    pendingSmsPhone = '';
    pendingSmsFlow = '';
    return getSupabaseUser();
}

async function getSupabaseUser() {
    const token = await getSupabaseAccessToken();
    const user = await supabaseRequest('/auth/v1/user', { method: 'GET' }, token);
    if (!user || !user.id || !(user.email_confirmed_at || user.phone_confirmed_at || user.confirmed_at)) {
        throw new Error('Verify your email address or phone number before using account recovery.');
    }
    return user;
}

async function callVaultRecovery(action, vaultKeyBytes) {
    const token = await getSupabaseAccessToken();
    const body = { action: action };
    if (vaultKeyBytes) {
        body.vaultKey = bytesToBase64(vaultKeyBytes);
    }
    return supabaseRequest('/functions/v1/vault-recovery', {
        method: 'POST',
        body: JSON.stringify(body)
    }, token);
}

async function getVaultKeyFromVerifiedEmail() {
    const user = await getSupabaseUser();
    const recovery = await callVaultRecovery('recover');
    if (recovery.userId !== user.id || typeof recovery.vaultKey !== 'string') {
        throw new Error('The recovery service returned invalid vault data.');
    }

    const keyBytes = base64ToBytes(recovery.vaultKey);
    if (keyBytes.byteLength !== 32) {
        keyBytes.fill(0);
        throw new Error('The recovery service returned invalid vault data.');
    }
    return { keyBytes: keyBytes, user: user };
}

async function enrollVaultEmailRecovery(password) {
    const record = await getVaultRecord();
    if (!record || record.formatVersion !== vaultFormatVersion) {
        throw new Error('Unlock once to finish upgrading the vault before enabling account recovery.');
    }
    const user = await getSupabaseUser();
    if (record.recoveryUserId && record.recoveryUserId !== user.id) {
        throw new Error('This vault is already linked to another verified recovery account.');
    }

    const vaultKeyBytes = await unwrapVaultKeyWithPassword(password, record);
    try {
        const key = await importVaultKey(vaultKeyBytes);
        await verifyVaultKey(key, record);
        const escrow = await callVaultRecovery('enroll', vaultKeyBytes);
        if (escrow.userId !== user.id) {
            throw new Error('The recovery service returned an unexpected account.');
        }
        const updatedRecord = Object.assign({}, record, { recoveryUserId: user.id });
        await commitVaultState(updatedRecord, []);
        vaultRecord = updatedRecord;
        return user.email || user.phone || 'your verified recovery contact';
    } finally {
        vaultKeyBytes.fill(0);
    }
}

async function finishPendingEmailEnrollment(password) {
    if (getSupabaseAuthFlow() !== 'enroll') {
        return '';
    }
    const email = await enrollVaultEmailRecovery(password);
    clearSupabaseAuthFlow();
    clearSupabaseSession();
    return email;
}

async function prepareEmailPasswordReset() {
    if (getSupabaseAuthFlow() !== 'recovery') {
        return;
    }
    if (!vaultRecord || vaultRecord.formatVersion !== vaultFormatVersion || !vaultRecord.recoveryUserId) {
        throw new Error('Account recovery is not linked to this local vault. Use its offline recovery key or restore an enrolled backup.');
    }
    const verified = await getVaultKeyFromVerifiedEmail();
    if (verified.user.id !== vaultRecord.recoveryUserId) {
        verified.keyBytes.fill(0);
        throw new Error('This verified recovery account is not linked to this vault.');
    }
    const keyBytes = verified.keyBytes;
    try {
        const key = await importVaultKey(keyBytes);
        await verifyVaultKey(key, vaultRecord);
        pendingRecoveredVaultKeyBytes = keyBytes;
        pendingRecoveredVaultUserId = verified.user.id;
        vaultTitle.textContent = 'Set a new master password';
        vaultDescription.textContent = 'Your recovery method is verified. Choose a new password to unlock your existing local files.';
        vaultForm.hidden = true;
        forgotPasswordHelp.hidden = true;
        emailPasswordResetPanel.hidden = false;
        emailResetNewPassword.focus();
    } catch (error) {
        keyBytes.fill(0);
        throw new Error('The account recovery data does not match this local vault.');
    }
}

async function prepareEmailRecoveryForBackup() {
    const verified = await getVaultKeyFromVerifiedEmail();
    pendingRecoveredVaultKeyBytes = verified.keyBytes;
    pendingRecoveredVaultUserId = verified.user.id;
    vaultTitle.textContent = 'Restore your encrypted backup';
    vaultDescription.textContent = 'Your recovery method is verified. Select a backup and set a new master password to restore it.';
    vaultForm.hidden = true;
    forgotPasswordHelp.hidden = true;
    emailRecoveryRestorePanel.hidden = false;
    chooseEmailRecoveryBackup.focus();
}

function createRecoveryCode() {
    const bytes = window.crypto.getRandomValues(new Uint8Array(32));
    const code = bytesToBase64(bytes)
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/g, '');
    return { bytes: bytes, code: code };
}

function parseRecoveryCode(code) {
    const normalized = code.trim().replace(/\s/g, '').replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized + '='.repeat((4 - normalized.length % 4) % 4);
    const bytes = base64ToBytes(padded);
    if (bytes.length !== 32) {
        bytes.fill(0);
        throw new Error('Enter the complete 43-character recovery key.');
    }
    return bytes;
}

async function importVaultKey(keyBytes) {
    return getCryptoSubtle().importKey(
        'raw',
        keyBytes,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt']
    );
}

async function importRecoveryKey(keyBytes) {
    return getCryptoSubtle().importKey(
        'raw',
        keyBytes,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt']
    );
}

function sameBytes(first, second) {
    if (!first || !second || first.length !== second.length) {
        return false;
    }

    for (let index = 0; index < first.length; index += 1) {
        if (first[index] !== second[index]) {
            return false;
        }
    }

    return true;
}

async function encryptRecoveryContacts(key, contacts) {
    const contactBytes = textEncoder.encode(JSON.stringify(contacts));
    try {
        return await encryptBytes(key, 'vault', 'recovery-contacts', contactBytes);
    } finally {
        contactBytes.fill(0);
    }
}

async function decryptRecoveryContacts(key, record) {
    const hasIv = Boolean(record.recoveryContactsIv);
    const hasCiphertext = Boolean(record.recoveryContactsCiphertext);
    if (!hasIv && !hasCiphertext) {
        return { email: '', phone: '' };
    }
    if (!hasIv || !hasCiphertext) {
        throw new Error('Saved contact settings are incomplete and could not be opened.');
    }

    const contactBytes = new Uint8Array(await decryptBytes(
        key,
        'vault',
        'recovery-contacts',
        record.recoveryContactsIv,
        record.recoveryContactsCiphertext
    ));

    try {
        const contacts = JSON.parse(textDecoder.decode(contactBytes));
        if (!contacts || typeof contacts.email !== 'string' || typeof contacts.phone !== 'string') {
            throw new Error('Saved contact settings have an invalid format.');
        }
        return { email: contacts.email, phone: contacts.phone };
    } finally {
        contactBytes.fill(0);
    }
}

async function saveRecoveryContacts(key, session, contacts) {
    const encryptedContacts = await encryptRecoveryContacts(key, contacts);
    if (session !== vaultSession || encryptionKey !== key) {
        throw new Error('The vault was locked before contact settings could be saved.');
    }

    return new Promise(function (resolve, reject) {
        let transaction;
        let updatedRecord;
        let updateError;

        try {
            transaction = database.transaction(vaultStoreName, 'readwrite');
            const store = transaction.objectStore(vaultStoreName);
            const request = store.get('vault');

            request.onsuccess = function () {
                const record = request.result;
                if (!record) {
                    updateError = new Error('Vault settings could not be found while saving contact settings.');
                    transaction.abort();
                    return;
                }
                if (session !== vaultSession || encryptionKey !== key) {
                    updateError = new Error('The vault was locked before contact settings could be saved.');
                    transaction.abort();
                    return;
                }
                if (!vaultRecord || !sameBytes(record.salt, vaultRecord.salt)) {
                    updateError = new Error('The vault password changed in another tab. Reopen the vault before saving contact settings.');
                    transaction.abort();
                    return;
                }

                record.recoveryContactsIv = encryptedContacts.iv;
                record.recoveryContactsCiphertext = encryptedContacts.ciphertext;
                updatedRecord = record;
                store.put(record);
            };

            transaction.oncomplete = function () {
                resolve(updatedRecord);
            };
            transaction.onerror = function () {
                reject(updateError || transaction.error || new Error('Contact settings could not be saved.'));
            };
            transaction.onabort = function () {
                reject(updateError || transaction.error || new Error('Saving contact settings was interrupted.'));
            };
        } catch (error) {
            reject(error);
        }
    });
}

async function encryptMediaRecord(id, metadata, file, key) {
    const metadataBytes = textEncoder.encode(JSON.stringify(metadata));
    const fileBytes = new Uint8Array(await file.arrayBuffer());

    try {
        const encryptedMetadata = await encryptBytes(key, id, 'metadata', metadataBytes);
        const encryptedFile = await encryptBytes(key, id, 'file', fileBytes);

        return {
            id: id,
            metadataIv: encryptedMetadata.iv,
            metadataCiphertext: encryptedMetadata.ciphertext,
            fileIv: encryptedFile.iv,
            fileCiphertext: encryptedFile.ciphertext
        };
    } finally {
        metadataBytes.fill(0);
        fileBytes.fill(0);
    }
}

async function decryptMediaRecord(record, key) {
    const metadataBytes = new Uint8Array(await decryptBytes(
        key,
        record.id,
        'metadata',
        record.metadataIv,
        record.metadataCiphertext
    ));

    let metadata;
    try {
        metadata = JSON.parse(textDecoder.decode(metadataBytes));
    } finally {
        metadataBytes.fill(0);
    }

    const fileBytes = new Uint8Array(await decryptBytes(
        key,
        record.id,
        'file',
        record.fileIv,
        record.fileCiphertext
    ));

    let file;
    try {
        file = new Blob([fileBytes], { type: metadata.type });
    } finally {
        fileBytes.fill(0);
    }

    return {
        id: record.id,
        name: metadata.name,
        type: metadata.type,
        size: metadata.size,
        addedAt: metadata.addedAt,
        file: file
    };
}

function getAllMediaRecords() {
    return new Promise(function (resolve, reject) {
        const transaction = database.transaction(mediaStoreName, 'readonly');
        const request = transaction.objectStore(mediaStoreName).getAll();
        let records;

        request.onsuccess = function () {
            records = request.result;
        };
        request.onerror = function () {
            reject(request.error || new Error('Saved media could not be read.'));
        };
        transaction.oncomplete = function () {
            resolve(records);
        };
        transaction.onerror = function () {
            reject(transaction.error || new Error('Saved media could not be read.'));
        };
        transaction.onabort = function () {
            reject(transaction.error || new Error('Reading saved media was interrupted.'));
        };
    });
}

function getVaultRecord() {
    return new Promise(function (resolve, reject) {
        const transaction = database.transaction(vaultStoreName, 'readonly');
        const request = transaction.objectStore(vaultStoreName).get('vault');

        request.onsuccess = function () {
            resolve(request.result);
        };
        request.onerror = function () {
            reject(request.error || new Error('Vault settings could not be read.'));
        };
        transaction.onabort = function () {
            reject(transaction.error || new Error('Reading vault settings was interrupted.'));
        };
    });
}

function getLockoutState(record) {
    return {
        failedAttempts: Number.isSafeInteger(record.failedAttempts)
            ? Math.max(0, Math.min(record.failedAttempts, failedAttemptsPerLockout - 1))
            : 0,
        lockoutLevel: Number.isSafeInteger(record.lockoutLevel)
            ? Math.max(0, Math.min(record.lockoutLevel, lockoutDurations.length))
            : 0,
        lockoutUntil: Number.isSafeInteger(record.lockoutUntil) ? Math.max(0, record.lockoutUntil) : 0
    };
}

function recordFailedUnlockAttempt() {
    return new Promise(function (resolve, reject) {
        let transaction;
        let updatedRecord;
        let state;
        let updateError;

        try {
            transaction = database.transaction(vaultStoreName, 'readwrite');
            const store = transaction.objectStore(vaultStoreName);
            const request = store.get('vault');

            request.onsuccess = function () {
                const record = request.result;
                if (!record) {
                    updateError = new Error('Vault settings could not be found while recording the failed attempt.');
                    transaction.abort();
                    return;
                }

                const now = Date.now();
                const previousState = getLockoutState(record);
                if (previousState.lockoutUntil > now) {
                    updatedRecord = record;
                    state = previousState;
                    return;
                }

                let failedAttempts = previousState.failedAttempts + 1;
                let lockoutLevel = previousState.lockoutLevel;
                let nextLockoutUntil = 0;

                if (failedAttempts >= failedAttemptsPerLockout) {
                    failedAttempts = 0;
                    lockoutLevel = Math.min(lockoutLevel + 1, lockoutDurations.length);
                    nextLockoutUntil = now + lockoutDurations[lockoutLevel - 1];
                }

                record.failedAttempts = failedAttempts;
                record.lockoutLevel = lockoutLevel;
                record.lockoutUntil = nextLockoutUntil;
                updatedRecord = record;
                state = getLockoutState(record);
                store.put(record);
            };

            transaction.oncomplete = function () {
                if (updateError) {
                    reject(updateError);
                    return;
                }
                resolve({ record: updatedRecord, state: state });
            };
            transaction.onerror = function () {
                reject(updateError || transaction.error || new Error('The failed password attempt could not be saved.'));
            };
            transaction.onabort = function () {
                reject(updateError || transaction.error || new Error('Saving the failed password attempt was interrupted.'));
            };
        } catch (error) {
            reject(error);
        }
    });
}

function clearFailedUnlockAttempts() {
    return new Promise(function (resolve, reject) {
        let transaction;
        let updatedRecord;
        let isLocked = false;
        let updateError;

        try {
            transaction = database.transaction(vaultStoreName, 'readwrite');
            const store = transaction.objectStore(vaultStoreName);
            const request = store.get('vault');

            request.onsuccess = function () {
                const record = request.result;
                if (!record) {
                    updateError = new Error('Vault settings could not be found while resetting failed attempts.');
                    transaction.abort();
                    return;
                }

                const state = getLockoutState(record);
                if (state.lockoutUntil > Date.now()) {
                    updatedRecord = record;
                    isLocked = true;
                    return;
                }

                record.failedAttempts = 0;
                record.lockoutLevel = 0;
                record.lockoutUntil = 0;
                updatedRecord = record;
                store.put(record);
            };

            transaction.oncomplete = function () {
                if (updateError) {
                    reject(updateError);
                    return;
                }
                resolve({ record: updatedRecord, isLocked: isLocked });
            };
            transaction.onerror = function () {
                reject(updateError || transaction.error || new Error('Failed-attempt protection could not be reset.'));
            };
            transaction.onabort = function () {
                reject(updateError || transaction.error || new Error('Resetting failed attempts was interrupted.'));
            };
        } catch (error) {
            reject(error);
        }
    });
}

function formatLockoutTime(milliseconds) {
    const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
        return `${hours}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;
    }

    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function showLockoutCountdown(until) {
    window.clearInterval(lockoutTimer);
    lockoutUntil = until;

    function updateCountdown() {
        const remaining = lockoutUntil - Date.now();
        if (remaining <= 0) {
            lockoutUntil = 0;
            window.clearInterval(lockoutTimer);
            vaultSubmit.disabled = false;
            setVaultMessage('You can try your password again now.', 'info');
            return;
        }

        vaultSubmit.disabled = true;
        setVaultMessage(`Too many incorrect attempts. Try again in ${formatLockoutTime(remaining)}.`, 'error');
    }

    updateCountdown();
    if (lockoutUntil > Date.now()) {
        lockoutTimer = window.setInterval(updateCountdown, 1000);
    }
}

function commitVaultState(record, encryptedRecords) {
    return new Promise(function (resolve, reject) {
        let transaction;

        try {
            transaction = database.transaction([mediaStoreName, vaultStoreName], 'readwrite');
            const mediaStore = transaction.objectStore(mediaStoreName);

            encryptedRecords.forEach(function (mediaRecord) {
                mediaStore.put(mediaRecord);
            });
            transaction.objectStore(vaultStoreName).put(record);
        } catch (error) {
            reject(error);
            return;
        }

        transaction.oncomplete = resolve;
        transaction.onerror = function () {
            reject(transaction.error || new Error('Vault settings and encrypted media could not be saved.'));
        };
        transaction.onabort = function () {
            reject(transaction.error || new Error('Saving the encrypted vault was interrupted.'));
        };
    });
}

function replaceVaultState(record, encryptedRecords, expectedSalt) {
    return new Promise(function (resolve, reject) {
        let transaction;
        let updateError;

        try {
            transaction = database.transaction([mediaStoreName, vaultStoreName], 'readwrite');
            const vaultStore = transaction.objectStore(vaultStoreName);
            const currentRecordRequest = vaultStore.get('vault');
            currentRecordRequest.onsuccess = function () {
                const currentRecord = currentRecordRequest.result;
                const vaultChanged = expectedSalt
                    ? !currentRecord || !sameBytes(currentRecord.salt, expectedSalt)
                    : Boolean(currentRecord);
                if (vaultChanged) {
                    updateError = new Error('The local vault changed in another tab. Reopen it before restoring this backup.');
                    transaction.abort();
                    return;
                }

                const mediaStore = transaction.objectStore(mediaStoreName);
                mediaStore.clear();
                encryptedRecords.forEach(function (mediaRecord) {
                    mediaStore.put(mediaRecord);
                });
                vaultStore.put(record);
            };
        } catch (error) {
            reject(error);
            return;
        }

        transaction.oncomplete = resolve;
        transaction.onerror = function () {
            reject(updateError || transaction.error || new Error('The previous vault could not be replaced with this backup.'));
        };
        transaction.onabort = function () {
            reject(updateError || transaction.error || new Error('Restoring the encrypted backup was interrupted.'));
        };
    });
}

const vaultBinaryFields = [
    'salt',
    'verifierIv',
    'verifierCiphertext',
    'keyWrapPasswordIv',
    'keyWrapPasswordCiphertext',
    'keyWrapRecoveryIv',
    'keyWrapRecoveryCiphertext',
    'recoveryContactsIv',
    'recoveryContactsCiphertext'
];
const mediaBinaryFields = [
    'metadataIv',
    'metadataCiphertext',
    'fileIv',
    'fileCiphertext'
];
const vaultPlainFields = ['key', 'formatVersion', 'failedAttempts', 'lockoutLevel', 'lockoutUntil', 'recoveryUserId'];
const mediaPlainFields = ['id'];

function binaryValueToBase64(value) {
    if (value instanceof ArrayBuffer) {
        return bytesToBase64(new Uint8Array(value));
    }
    if (ArrayBuffer.isView(value)) {
        return bytesToBase64(new Uint8Array(value.buffer, value.byteOffset, value.byteLength));
    }
    throw new Error('The encrypted backup contains invalid binary data.');
}

function base64ToBytesStrict(value) {
    if (typeof value !== 'string' || value.length === 0 || value.length % 4 !== 0 ||
        !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value)) {
        throw new Error('The selected file is not a valid PhotoVault backup.');
    }
    return base64ToBytes(value);
}

function encodeBackupRecord(record, binaryFields, plainFields) {
    const encoded = {};
    plainFields.forEach(function (field) {
        if (record[field] !== undefined) {
            encoded[field] = record[field];
        }
    });
    binaryFields.forEach(function (field) {
        if (record[field] !== undefined) {
            encoded[field] = binaryValueToBase64(record[field]);
        }
    });
    return encoded;
}

function decodeBackupRecord(record, binaryFields, plainFields) {
    const decoded = {};
    plainFields.forEach(function (field) {
        if (record[field] !== undefined) {
            decoded[field] = record[field];
        }
    });
    binaryFields.forEach(function (field) {
        if (record[field] !== undefined) {
            decoded[field] = base64ToBytesStrict(record[field]);
        }
    });
    return decoded;
}

function requireBinaryField(record, field, expectedLength, minimumLength) {
    const value = record[field];
    if (!(value instanceof Uint8Array) ||
        (expectedLength !== undefined && value.length !== expectedLength) ||
        (minimumLength !== undefined && value.length < minimumLength)) {
        throw new Error('The selected backup is incomplete or damaged.');
    }
}

function parseEncryptedBackup(text) {
    let backup;
    try {
        backup = JSON.parse(text);
    } catch (error) {
        throw new Error('The selected file is not a valid PhotoVault backup.');
    }
    if (!backup || typeof backup !== 'object' || Array.isArray(backup) ||
        !backup.vault || typeof backup.vault !== 'object' || Array.isArray(backup.vault) ||
        backup.format !== 'photovault-encrypted-backup' ||
        backup.backupFormatVersion !== 1 || backup.vaultFormatVersion !== vaultFormatVersion ||
        !Array.isArray(backup.media)) {
        throw new Error('This backup format is not supported or is incomplete.');
    }

    const record = decodeBackupRecord(backup.vault, vaultBinaryFields, vaultPlainFields);
    if (record.key !== 'vault' || record.formatVersion !== vaultFormatVersion) {
        throw new Error('The backup does not contain a supported vault.');
    }
    if (record.recoveryUserId !== undefined &&
        (typeof record.recoveryUserId !== 'string' ||
            !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(record.recoveryUserId))) {
        throw new Error('The backup contains an invalid account recovery reference.');
    }
    requireBinaryField(record, 'salt', 16);
    requireBinaryField(record, 'verifierIv', 12);
    requireBinaryField(record, 'verifierCiphertext', undefined, 16);
    requireBinaryField(record, 'keyWrapPasswordIv', 12);
    requireBinaryField(record, 'keyWrapPasswordCiphertext', undefined, 48);
    requireBinaryField(record, 'keyWrapRecoveryIv', 12);
    requireBinaryField(record, 'keyWrapRecoveryCiphertext', undefined, 48);
    if (Boolean(record.recoveryContactsIv) !== Boolean(record.recoveryContactsCiphertext)) {
        throw new Error('The backup contains incomplete encrypted contact settings.');
    }
    if (record.recoveryContactsIv) {
        requireBinaryField(record, 'recoveryContactsIv', 12);
        requireBinaryField(record, 'recoveryContactsCiphertext', undefined, 16);
    }

    const seenIds = new Set();
    const media = backup.media.map(function (entry) {
        if (!entry || typeof entry !== 'object' || Array.isArray(entry) ||
            (typeof entry.id !== 'string' && !Number.isSafeInteger(entry.id)) ||
            (typeof entry.id === 'string' && (entry.id.length === 0 || entry.id.length > 256)) ||
            seenIds.has(entry.id)) {
            throw new Error('The backup contains an invalid or duplicate media identifier.');
        }
        seenIds.add(entry.id);
        const mediaRecord = decodeBackupRecord(entry, mediaBinaryFields, mediaPlainFields);
        requireBinaryField(mediaRecord, 'metadataIv', 12);
        requireBinaryField(mediaRecord, 'metadataCiphertext', undefined, 16);
        requireBinaryField(mediaRecord, 'fileIv', 12);
        requireBinaryField(mediaRecord, 'fileCiphertext', undefined, 16);
        return mediaRecord;
    });

    record.failedAttempts = 0;
    record.lockoutLevel = 0;
    record.lockoutUntil = 0;
    return { vault: record, media: media };
}

async function exportEncryptedBackup() {
    if (!encryptionKey) {
        throw new Error('Unlock the vault before downloading a backup.');
    }

    const activeKey = encryptionKey;
    const session = vaultSession;
    const [record, media] = await Promise.all([getVaultRecord(), getAllMediaRecords()]);
    if (session !== vaultSession || encryptionKey !== activeKey) {
        throw new Error('The vault was locked before the backup could be prepared.');
    }
    if (!record || record.formatVersion !== vaultFormatVersion) {
        throw new Error('Unlock the vault once to finish its recovery-key upgrade before creating a backup.');
    }
    const backup = {
        format: 'photovault-encrypted-backup',
        backupFormatVersion: 1,
        vaultFormatVersion: vaultFormatVersion,
        exportedAt: new Date().toISOString(),
        vault: encodeBackupRecord(record, vaultBinaryFields, vaultPlainFields),
        media: media.map(function (item) {
            return encodeBackupRecord(item, mediaBinaryFields, mediaPlainFields);
        })
    };
    const file = new Blob([JSON.stringify(backup)], { type: 'application/json' });
    const downloadUrl = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `photovault-backup-${new Date().toISOString().slice(0, 10)}.photovault`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () {
        URL.revokeObjectURL(downloadUrl);
    }, 1000);
    return media.length;
}

function addEncryptedMedia(record) {
    return new Promise(function (resolve, reject) {
        const transaction = database.transaction(mediaStoreName, 'readwrite');
        transaction.objectStore(mediaStoreName).add(record);

        transaction.oncomplete = resolve;
        transaction.onerror = function () {
            reject(transaction.error || new Error('The encrypted file could not be saved.'));
        };
        transaction.onabort = function () {
            reject(transaction.error || new Error('Saving the encrypted file was interrupted.'));
        };
    });
}

function removeMediaRecord(id) {
    return new Promise(function (resolve, reject) {
        const transaction = database.transaction(mediaStoreName, 'readwrite');
        transaction.objectStore(mediaStoreName).delete(id);

        transaction.oncomplete = resolve;
        transaction.onerror = function () {
            reject(transaction.error || new Error('The file could not be deleted.'));
        };
        transaction.onabort = function () {
            reject(transaction.error || new Error('Deleting the file was interrupted.'));
        };
    });
}

function encryptVerifier(key) {
    const verifierBytes = textEncoder.encode(verifierText);
    return encryptBytes(key, 'vault', 'verifier', verifierBytes).finally(function () {
        verifierBytes.fill(0);
    });
}

async function verifyVaultKey(key, record) {
    const verifierBytes = new Uint8Array(await decryptBytes(
        key,
        'vault',
        'verifier',
        record.verifierIv,
        record.verifierCiphertext
    ));
    try {
        if (textDecoder.decode(verifierBytes) !== verifierText) {
            throw new Error('Vault data is damaged.');
        }
    } finally {
        verifierBytes.fill(0);
    }
}

async function unwrapVaultKeyWithPassword(password, record) {
    const passwordKey = await deriveEncryptionKey(password, record.salt);
    return new Uint8Array(await decryptBytes(
        passwordKey,
        'vault',
        'password-key-wrap',
        record.keyWrapPasswordIv,
        record.keyWrapPasswordCiphertext
    ));
}

async function unwrapVaultKeyWithRecovery(code, record) {
    if (record.formatVersion !== vaultFormatVersion) {
        throw new Error('This vault does not have an offline recovery key.');
    }

    const recoveryBytes = parseRecoveryCode(code);
    try {
        const recoveryKey = await importRecoveryKey(recoveryBytes);
        return new Uint8Array(await decryptBytes(
            recoveryKey,
            'vault',
            'recovery-key-wrap',
            record.keyWrapRecoveryIv,
            record.keyWrapRecoveryCiphertext
        ));
    } finally {
        recoveryBytes.fill(0);
    }
}

async function verifyPasswordForRecord(password, record) {
    if (record.formatVersion && record.formatVersion !== vaultFormatVersion) {
        throw new Error('This vault encryption version is not supported.');
    }

    if (record.formatVersion !== vaultFormatVersion) {
        const legacyKey = await deriveEncryptionKey(password, record.salt);
        try {
            await verifyVaultKey(legacyKey, record);
        } catch (error) {
            throw new Error('Incorrect password, or vault data is damaged.');
        }
        return legacyKey;
    }

    let vaultKeyBytes;
    try {
        vaultKeyBytes = await unwrapVaultKeyWithPassword(password, record);
        const key = await importVaultKey(vaultKeyBytes);
        await verifyVaultKey(key, record);
        return key;
    } catch (error) {
        throw new Error('Incorrect password, or vault data is damaged.');
    } finally {
        if (vaultKeyBytes) {
            vaultKeyBytes.fill(0);
        }
    }
}

async function verifyPassword(password) {
    return verifyPasswordForRecord(password, vaultRecord);
}

async function verifyRecoveryCode(code, record) {
    let vaultKeyBytes;
    try {
        vaultKeyBytes = await unwrapVaultKeyWithRecovery(code, record);
        const key = await importVaultKey(vaultKeyBytes);
        await verifyVaultKey(key, record);
        return key;
    } catch (error) {
        if (error.message && error.message.startsWith('This vault')) {
            throw error;
        }
        throw new Error('The recovery key is incorrect, or vault data is damaged.');
    } finally {
        if (vaultKeyBytes) {
            vaultKeyBytes.fill(0);
        }
    }
}

async function createPasswordWrappedRecord(record, vaultKeyBytes, password) {
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    const passwordKey = await deriveEncryptionKey(password, salt);
    const passwordWrap = await encryptBytes(passwordKey, 'vault', 'password-key-wrap', vaultKeyBytes);
    return Object.assign({}, record, {
        salt: salt,
        keyWrapPasswordIv: passwordWrap.iv,
        keyWrapPasswordCiphertext: passwordWrap.ciphertext,
        failedAttempts: 0,
        lockoutLevel: 0,
        lockoutUntil: 0
    });
}

async function resetPasswordWithVaultKeyBytes(vaultKeyBytes, password, record) {
    const key = await importVaultKey(vaultKeyBytes);
    await verifyVaultKey(key, record);
    const updatedRecord = await createPasswordWrappedRecord(record, vaultKeyBytes, password);
    await commitVaultState(updatedRecord, []);
    vaultRecord = updatedRecord;
    return key;
}

async function resetPasswordWithRecoveryKey(code, password) {
    const record = await getVaultRecord();
    if (!record || record.formatVersion !== vaultFormatVersion) {
        throw new Error('This vault has not been upgraded to support offline recovery.');
    }

    let vaultKeyBytes;
    try {
        vaultKeyBytes = await unwrapVaultKeyWithRecovery(code, record);
    } catch (error) {
        if (error.message && error.message.startsWith('This vault')) {
            throw error;
        }
        throw new Error('The recovery key is incorrect, or the vault data is damaged.');
    }

    try {
        return await resetPasswordWithVaultKeyBytes(vaultKeyBytes, password, record);
    } finally {
        vaultKeyBytes.fill(0);
    }
}

async function rotateRecoveryKey(password) {
    const record = await getVaultRecord();
    if (!record || record.formatVersion !== vaultFormatVersion) {
        throw new Error('Unlock the vault once to upgrade it before replacing the recovery key.');
    }

    let vaultKeyBytes;
    let key;
    const recoveryMaterial = createRecoveryCode();
    try {
        vaultKeyBytes = await unwrapVaultKeyWithPassword(password, record);
        key = await importVaultKey(vaultKeyBytes);
        await verifyVaultKey(key, record);
    } catch (error) {
        recoveryMaterial.bytes.fill(0);
        if (vaultKeyBytes) {
            vaultKeyBytes.fill(0);
        }
        if (error.message && error.message.startsWith('This vault')) {
            throw error;
        }
        throw new Error('Incorrect password, or vault data is damaged.');
    }

    try {
        const recoveryKey = await importRecoveryKey(recoveryMaterial.bytes);
        const recoveryWrap = await encryptBytes(
            recoveryKey,
            'vault',
            'recovery-key-wrap',
            vaultKeyBytes
        );
        const updatedRecord = Object.assign({}, record, {
            keyWrapRecoveryIv: recoveryWrap.iv,
            keyWrapRecoveryCiphertext: recoveryWrap.ciphertext
        });
        await commitVaultState(updatedRecord, []);
        vaultRecord = updatedRecord;
        return recoveryMaterial.code;
    } finally {
        vaultKeyBytes.fill(0);
        recoveryMaterial.bytes.fill(0);
    }
}

function downloadTextFile(text, filename) {
    const file = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const downloadUrl = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () {
        URL.revokeObjectURL(downloadUrl);
    }, 1000);
}

function showRecoveryKey(code) {
    recoveryKeyValue.textContent = code;
    recoveryKeySaved.checked = false;
    confirmRecoveryKey.disabled = true;
    recoveryKeyMessage.textContent = '';
    return new Promise(function (resolve) {
        recoveryKeyDialog.addEventListener('close', function () {
            recoveryKeyValue.textContent = '';
            resolve();
        }, { once: true });
        recoveryKeyDialog.showModal();
    });
}

function setVaultMode(mode, legacyCount) {
    const isSetup = mode === 'setup';
    vaultTitle.textContent = isSetup ? 'Create your encrypted vault' : 'Unlock your vault';
    vaultDescription.textContent = isSetup
        ? 'Choose a strong master password to encrypt your photos and videos on this device. Email or SMS recovery can be enabled after setup from the settings menu.'
        : 'Enter your master password to decrypt your local photos and videos.';
    confirmPasswordField.hidden = !isSetup;
    confirmPassword.required = isSetup;
    confirmPassword.disabled = !isSetup;
    passwordHint.hidden = !isSetup;
    forgotPasswordHelp.hidden = isSetup;
    forgotPasswordHelp.open = false;
    emailPasswordResetPanel.hidden = true;
    emailRecoveryRestorePanel.hidden = true;
    vaultForm.hidden = false;
    masterPassword.autocomplete = 'off';
    masterPassword.minLength = isSetup ? 12 : 1;
    vaultSubmit.textContent = isSetup ? 'Create encrypted vault' : 'Unlock vault';
    legacyNotice.hidden = !isSetup || legacyCount === 0;
    setVaultMessage('', 'info');
}

function clearSecretInputs() {
    masterPassword.value = '';
    confirmPassword.value = '';
    recoveryCodeInput.value = '';
    recoveryNewPassword.value = '';
    recoveryConfirmPassword.value = '';
    forgotPasswordMessage.textContent = '';
    emailResetNewPassword.value = '';
    emailResetConfirmPassword.value = '';
    forgotPhoneCode.value = '';
    enableRecoveryCode.value = '';
    enableRecoveryPassword.value = '';
}

function updateForgotRecoveryMethod(resetSmsStep) {
    const usePhone = forgotRecoveryMethod.value === 'phone';
    forgotEmailField.hidden = usePhone;
    forgotEmailInput.disabled = usePhone;
    forgotEmailInput.required = !usePhone;
    forgotPhoneField.hidden = !usePhone;
    forgotPhoneInput.disabled = !usePhone;
    forgotPhoneInput.required = usePhone;
    sendEmailRecoveryLink.textContent = usePhone ? 'Send SMS code' : 'Send recovery link';
    if (resetSmsStep) {
        clearSupabaseAuthFlow();
        clearPendingSmsVerification(sendEmailRecoveryLink, usePhone ? 'Send SMS code' : 'Send recovery link');
        forgotPhoneCodeStep.hidden = true;
        forgotPhoneCode.value = '';
        forgotPhoneCode.disabled = true;
        verifyForgotPhoneCode.disabled = true;
        emailRecoveryRequestMessage.textContent = '';
    }
}

function updateEnableRecoveryMethod(resetSmsStep) {
    if (resetSmsStep) {
        enableRecoveryMethod.disabled = false;
    }
    const usePhone = enableRecoveryMethod.value === 'phone';
    enableRecoveryEmailField.hidden = usePhone;
    enableEmailRecoveryAddress.disabled = usePhone;
    enableEmailRecoveryAddress.required = !usePhone;
    enableRecoveryPhoneField.hidden = !usePhone;
    enableRecoveryPhone.disabled = !usePhone;
    enableRecoveryPhone.required = usePhone;
    sendEnableEmailRecovery.textContent = usePhone ? 'Send SMS code' : 'Send verification link';
    if (resetSmsStep) {
        clearSupabaseAuthFlow();
        clearPendingSmsVerification(sendEnableEmailRecovery, usePhone ? 'Send SMS code' : 'Send verification link');
        sendEnableEmailRecovery.hidden = false;
        enableRecoveryCodeField.hidden = true;
        enableRecoveryCode.value = '';
        enableRecoveryCode.disabled = true;
        verifyEnableRecoveryCode.hidden = true;
        verifyEnableRecoveryCode.disabled = true;
        enableRecoveryPasswordField.hidden = true;
        enableRecoveryPassword.value = '';
        enableRecoveryPassword.disabled = true;
        finishEnableRecovery.hidden = true;
        finishEnableRecovery.disabled = true;
        enableEmailRecoveryMessage.textContent = '';
    }
}

function errorMessage(error) {
    if (error && error.name === 'QuotaExceededError') {
        return 'There is not enough browser storage to save this. Free space and try again.';
    }

    return error && error.message ? error.message : 'An unexpected storage error occurred.';
}

function releasePreviewUrls() {
    previewUrls.forEach(function (url) {
        URL.revokeObjectURL(url);
    });
    previewUrls = [];
}

function formatBytes(bytes) {
    if (bytes < 1024 * 1024) {
        return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function createMediaCard(item) {
    const card = document.createElement('li');
    card.className = 'media-card';

    const previewUrl = URL.createObjectURL(item.file);
    previewUrls.push(previewUrl);

    let preview;
    if (item.type.startsWith('video/')) {
        preview = document.createElement('video');
        preview.controls = true;
        preview.preload = 'metadata';
        preview.playsInline = true;
        preview.setAttribute('aria-label', item.name);
    } else {
        preview = document.createElement('img');
        preview.alt = item.name;
        preview.loading = 'lazy';
    }
    preview.className = 'media-preview';
    preview.src = previewUrl;
    card.appendChild(preview);

    const info = document.createElement('div');
    info.className = 'media-info';

    const name = document.createElement('p');
    name.className = 'media-name';
    name.textContent = item.name;
    name.title = item.name;

    const added = new Date(item.addedAt).toLocaleDateString();
    const metadata = document.createElement('p');
    metadata.className = 'media-meta';
    metadata.textContent = `${formatBytes(item.size)} · ${added}`;

    const actions = document.createElement('div');
    actions.className = 'media-actions';

    const download = document.createElement('a');
    download.href = previewUrl;
    download.download = item.name;
    download.textContent = 'Download';
    download.addEventListener('click', async function (event) {
        if (!vaultMediaPlugin) {
            return;
        }
        event.preventDefault();
        try {
            const { token } = await vaultMediaPlugin.beginDownload();
            try {
                const chunkSize = 128 * 1024;
                for (let offset = 0; offset < item.file.size; offset += chunkSize) {
                    const bytes = new Uint8Array(await item.file.slice(offset, offset + chunkSize).arrayBuffer());
                    let binary = '';
                    for (let index = 0; index < bytes.length; index += 1) {
                        binary += String.fromCharCode(bytes[index]);
                    }
                    await vaultMediaPlugin.appendDownloadChunk({ token, chunk: window.btoa(binary) });
                }
                await vaultMediaPlugin.finishDownload({ token, name: item.name, type: item.type });
                setStatus(`${item.name} downloaded to Downloads/PhotoVault.`);
            } catch (error) {
                try {
                    await vaultMediaPlugin.cancelDownload({ token });
                } catch (cleanupError) {
                    console.error(`Unable to clean up download ${item.name}:`, cleanupError);
                }
                throw error;
            }
        } catch (error) {
            console.error(`Unable to download ${item.name}:`, error);
            setStatus(`Could not download ${item.name}: ${errorMessage(error)}`, 'error');
        }
    });

    const deleteButton = document.createElement('button');
    deleteButton.className = 'delete-button';
    deleteButton.type = 'button';
    deleteButton.textContent = 'Delete';
    deleteButton.setAttribute('aria-label', `Delete ${item.name}`);
    deleteButton.addEventListener('click', async function () {
        if (!window.confirm(`Permanently delete "${item.name}" from this device?`)) {
            return;
        }

        const session = vaultSession;
        try {
            await removeMediaRecord(item.id);
            if (session !== vaultSession) {
                return;
            }
            const failedCount = await refreshGallery();
            if (session !== vaultSession) {
                return;
            }
            setStatus(failedCount > 0
                ? `Deleted ${item.name}. ${failedCount} other item(s) could not be decrypted.`
                : `Deleted ${item.name}.`);
        } catch (error) {
            console.error('Unable to delete media:', error);
            setStatus(`Could not delete ${item.name}: ${errorMessage(error)}`, 'error');
        }
    });

    actions.append(download, deleteButton);
    info.append(name, metadata, actions);
    card.appendChild(info);
    return card;
}

async function refreshGallery(key) {
    const activeKey = key || encryptionKey;
    const session = vaultSession;
    const records = await getAllMediaRecords();
    const decryptedItems = [];
    let failedCount = 0;

    for (const record of records) {
        if (session !== vaultSession) {
            return 0;
        }

        try {
            decryptedItems.push(await decryptMediaRecord(record, activeKey));
        } catch (error) {
            console.error(`Unable to decrypt media record ${record.id}:`, error);
            failedCount += 1;
        }
    }

    if (session !== vaultSession) {
        return 0;
    }

    releasePreviewUrls();
    photosGrid.replaceChildren();
    videosGrid.replaceChildren();

    decryptedItems.sort(function (first, second) {
        return second.addedAt - first.addedAt;
    });

    const photos = decryptedItems.filter(function (item) {
        return !item.type.startsWith('video/');
    });
    const videos = decryptedItems.filter(function (item) {
        return item.type.startsWith('video/');
    });

    photos.forEach(function (item) {
        photosGrid.appendChild(createMediaCard(item));
    });
    videos.forEach(function (item) {
        videosGrid.appendChild(createMediaCard(item));
    });

    mediaCount.textContent = `${records.length} ${records.length === 1 ? 'item' : 'items'}`;
    photoCount.textContent = `${photos.length} ${photos.length === 1 ? 'photo' : 'photos'}`;
    videoCount.textContent = `${videos.length} ${videos.length === 1 ? 'video' : 'videos'}`;
    photosEmpty.hidden = photos.length > 0;
    videosEmpty.hidden = videos.length > 0;

    if (failedCount > 0) {
        setStatus(`${failedCount} encrypted item(s) could not be opened. The saved data was left unchanged; check your backup.`, 'error');
    }

    return failedCount;
}

async function migrateExistingMedia(key) {
    const existingRecords = await getAllMediaRecords();
    const encryptedRecords = [];

    for (const record of existingRecords) {
        if (!record.file || typeof record.name !== 'string') {
            throw new Error('Existing media could not be safely migrated. The original data was left unchanged.');
        }

        const metadata = {
            name: record.name,
            type: record.type || record.file.type || 'application/octet-stream',
            size: record.size,
            addedAt: record.addedAt
        };
        encryptedRecords.push(await encryptMediaRecord(record.id, metadata, record.file, key));
    }

    return encryptedRecords;
}

async function createVault(password) {
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    const passwordKey = await deriveEncryptionKey(password, salt);
    const vaultKeyBytes = window.crypto.getRandomValues(new Uint8Array(32));
    const recoveryMaterial = createRecoveryCode();

    try {
        const key = await importVaultKey(vaultKeyBytes);
        const recoveryKey = await importRecoveryKey(recoveryMaterial.bytes);
        const verifier = await encryptVerifier(key);
        const passwordWrap = await encryptBytes(passwordKey, 'vault', 'password-key-wrap', vaultKeyBytes);
        const recoveryWrap = await encryptBytes(recoveryKey, 'vault', 'recovery-key-wrap', vaultKeyBytes);
        const encryptedRecords = await migrateExistingMedia(key);
        const record = {
            key: 'vault',
            formatVersion: vaultFormatVersion,
            salt: salt,
            verifierIv: verifier.iv,
            verifierCiphertext: verifier.ciphertext,
            keyWrapPasswordIv: passwordWrap.iv,
            keyWrapPasswordCiphertext: passwordWrap.ciphertext,
            keyWrapRecoveryIv: recoveryWrap.iv,
            keyWrapRecoveryCiphertext: recoveryWrap.ciphertext,
            failedAttempts: 0,
            lockoutLevel: 0,
            lockoutUntil: 0
        };

        await commitVaultState(record, encryptedRecords);
        vaultRecord = record;
        return { key: key, recoveryCode: recoveryMaterial.code };
    } finally {
        vaultKeyBytes.fill(0);
        recoveryMaterial.bytes.fill(0);
    }
}

async function migrateLegacyVault(legacyKey, password) {
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    const passwordKey = await deriveEncryptionKey(password, salt);
    const vaultKeyBytes = window.crypto.getRandomValues(new Uint8Array(32));
    const recoveryMaterial = createRecoveryCode();
    const legacyRecord = vaultRecord;
    const encryptedRecords = [];

    try {
        const records = await getAllMediaRecords();
        const key = await importVaultKey(vaultKeyBytes);
        const recoveryKey = await importRecoveryKey(recoveryMaterial.bytes);
        const verifier = await encryptVerifier(key);
        const passwordWrap = await encryptBytes(passwordKey, 'vault', 'password-key-wrap', vaultKeyBytes);
        const recoveryWrap = await encryptBytes(recoveryKey, 'vault', 'recovery-key-wrap', vaultKeyBytes);

        for (let index = 0; index < records.length; index += 1) {
            const item = await decryptMediaRecord(records[index], legacyKey);
            const metadata = {
                name: item.name,
                type: item.type,
                size: item.size,
                addedAt: item.addedAt
            };
            encryptedRecords.push(await encryptMediaRecord(records[index].id, metadata, item.file, key));
            setVaultMessage(`Upgrading encrypted storage: ${index + 1} of ${records.length} files...`, 'info');
        }

        const record = {
            key: 'vault',
            formatVersion: vaultFormatVersion,
            salt: salt,
            verifierIv: verifier.iv,
            verifierCiphertext: verifier.ciphertext,
            keyWrapPasswordIv: passwordWrap.iv,
            keyWrapPasswordCiphertext: passwordWrap.ciphertext,
            keyWrapRecoveryIv: recoveryWrap.iv,
            keyWrapRecoveryCiphertext: recoveryWrap.ciphertext,
            failedAttempts: 0,
            lockoutLevel: 0,
            lockoutUntil: 0
        };
        if (legacyRecord.recoveryContactsIv || legacyRecord.recoveryContactsCiphertext) {
            const contacts = await decryptRecoveryContacts(legacyKey, legacyRecord);
            const encryptedContacts = await encryptRecoveryContacts(key, contacts);
            record.recoveryContactsIv = encryptedContacts.iv;
            record.recoveryContactsCiphertext = encryptedContacts.ciphertext;
        }

        await commitVaultState(record, encryptedRecords);
        vaultRecord = record;
        return { key: key, recoveryCode: recoveryMaterial.code };
    } finally {
        vaultKeyBytes.fill(0);
        recoveryMaterial.bytes.fill(0);
    }
}

async function reencryptVault(oldPassword, newPassword, session, activeKey) {
    if (vaultRecord.formatVersion !== vaultFormatVersion) {
        throw new Error('Unlock the vault once to complete its recovery-key upgrade before changing the password.');
    }

    let vaultKeyBytes;
    let key;
    try {
        vaultKeyBytes = await unwrapVaultKeyWithPassword(oldPassword, vaultRecord);
        key = await importVaultKey(vaultKeyBytes);
        await verifyVaultKey(key, vaultRecord);
    } catch (error) {
        if (vaultKeyBytes) {
            vaultKeyBytes.fill(0);
        }
        throw new Error('Incorrect password, or vault data is damaged.');
    }

    try {
        if (session !== vaultSession || encryptionKey !== activeKey) {
            throw new Error('The vault was locked before the password change could start.');
        }

        const newVaultRecord = await createPasswordWrappedRecord(vaultRecord, vaultKeyBytes, newPassword);
        if (session !== vaultSession || encryptionKey !== activeKey) {
            throw new Error('The vault was locked. Your existing password and files are unchanged.');
        }

        await commitVaultState(newVaultRecord, []);
        return {
            key: activeKey,
            vaultRecord: newVaultRecord
        };
    } finally {
        vaultKeyBytes.fill(0);
    }
}

function resetAutoLockTimer() {
    window.clearTimeout(autoLockTimer);
    if (encryptionKey && !changingPassword && !restoringBackup) {
        autoLockTimer = window.setTimeout(function () {
            lockVault('Vault locked after five minutes of inactivity.');
        }, autoLockDelay);
    }
}

function lockVault(message) {
    if (!vaultRecord) {
        return;
    }

    vaultSession += 1;
    window.clearTimeout(autoLockTimer);
    encryptionKey = null;
    if (pendingRecoveredVaultKeyBytes) {
        pendingRecoveredVaultKeyBytes.fill(0);
        pendingRecoveredVaultKeyBytes = undefined;
        pendingRecoveredVaultUserId = '';
    }
    chooseFilesButton.disabled = true;
    filePicker.disabled = true;
    releasePreviewUrls();
    photosGrid.replaceChildren();
    videosGrid.replaceChildren();
    mediaCount.textContent = '0 items';
    photoCount.textContent = '0 photos';
    videoCount.textContent = '0 videos';
    statusMessage.textContent = '';
    photosEmpty.hidden = true;
    videosEmpty.hidden = true;
    filePicker.value = '';
    libraryApp.hidden = true;
    lockButton.hidden = true;
    settingsMenu.hidden = true;
    settingsMenu.open = false;
    changePasswordButton.hidden = true;
    vaultScreen.hidden = false;
    if (passwordChangeDialog.open) {
        passwordChangeDialog.close();
    }
    if (replaceRecoveryKeyDialog.open) {
        replaceRecoveryKeyDialog.close();
    }
    if (recoveryContactDialog.open) {
        recoveryContactDialog.close();
    }
    if (restoreBackupDialog.open) {
        restoreBackupDialog.close();
    }
    setVaultMode('unlock', 0);
    clearSecretInputs();
    setVaultMessage(message || 'Vault locked.', 'info');
    masterPassword.focus();
}

async function unlockLibrary(key) {
    const session = ++vaultSession;
    encryptionKey = key;
    clearSecretInputs();
    vaultScreen.hidden = true;
    libraryApp.hidden = false;
    lockButton.hidden = true;

    try {
        const failedCount = await refreshGallery(key);
        if (session !== vaultSession || !encryptionKey) {
            return;
        }

        lockButton.hidden = false;
        settingsMenu.hidden = false;
        changePasswordButton.hidden = false;
        enableEmailRecoveryButton.hidden = Boolean(vaultRecord.recoveryUserId);
        chooseFilesButton.disabled = false;
        filePicker.disabled = false;
        if (failedCount === 0) {
            setStatus('Vault unlocked.');
        }
        resetAutoLockTimer();
    } catch (error) {
        if (session !== vaultSession) {
            return;
        }

        lockVault(`The vault could not be opened: ${errorMessage(error)}`);
        throw error;
    }
}

async function openRecoveryContact(field) {
    if (!encryptionKey || (field !== 'email' && field !== 'phone')) {
        setStatus('Unlock the vault before editing contact settings.', 'error');
        return;
    }

    settingsMenu.open = false;
    activeRecoveryContact = field;
    const isEmail = field === 'email';
    const session = vaultSession;
    const key = encryptionKey;
    recoveryContactTitle.textContent = isEmail ? 'Saved email (local only)' : 'Saved phone (local only)';
    recoveryContactLabel.textContent = isEmail ? 'Email address' : 'Phone number';
    recoveryContactInput.type = isEmail ? 'email' : 'tel';
    recoveryContactInput.autocomplete = isEmail ? 'email' : 'tel';
    recoveryContactInput.maxLength = isEmail ? 254 : 64;
    recoveryContactInput.value = '';
    recoveryContactInput.disabled = true;
    saveRecoveryContact.disabled = true;
    setRecoveryContactMessage('Loading saved contact settings...', 'info');
    recoveryContactDialog.showModal();

    try {
        const contacts = await decryptRecoveryContacts(key, vaultRecord);
        if (session !== vaultSession || encryptionKey !== key || !recoveryContactDialog.open) {
            if (recoveryContactDialog.open) {
                recoveryContactDialog.close();
            }
            return;
        }

        recoveryContactInput.value = contacts[field];
        recoveryContactInput.disabled = false;
        saveRecoveryContact.disabled = false;
        setRecoveryContactMessage('Saved encrypted on this device only. Not used for password recovery or messages.', 'info');
        recoveryContactInput.focus();
    } catch (error) {
        console.error('Unable to open saved contact settings:', error);
        if (session === vaultSession && recoveryContactDialog.open) {
            setRecoveryContactMessage(`Saved contact settings could not be opened: ${errorMessage(error)}`, 'error');
        }
    }
}

vaultForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    if (!vaultRecord && masterPassword.value.length < 12) {
        setVaultMessage('Choose a master password with at least 12 characters.', 'error');
        return;
    }

    if (!vaultRecord && masterPassword.value !== confirmPassword.value) {
        setVaultMessage('The passwords do not match.', 'error');
        return;
    }

    const password = masterPassword.value;
    const operationSession = vaultSession;
    vaultSubmit.disabled = true;
    setVaultMessage(vaultRecord ? 'Unlocking your vault...' : 'Encrypting your vault. Keep this page open...', 'info');

    try {
        let key;
        let recoveryCode;
        let emailRecoveryEnabled;
        let emailRecoveryError;
        if (vaultRecord) {
            const currentRecord = await getVaultRecord();
            if (!currentRecord) {
                throw new Error('Vault settings could not be found. Your local vault may have been removed.');
            }
            vaultRecord = currentRecord;
            const needsRecoveryUpgrade = currentRecord.formatVersion !== vaultFormatVersion;

            const currentState = getLockoutState(vaultRecord);
            if (currentState.lockoutUntil > Date.now()) {
                showLockoutCountdown(currentState.lockoutUntil);
                return;
            }

            try {
                key = await verifyPassword(password);
            } catch (error) {
                if (!error.message || !error.message.startsWith('Incorrect password')) {
                    throw error;
                }

                let failedAttempt;
                try {
                    failedAttempt = await recordFailedUnlockAttempt();
                } catch (saveError) {
                    console.error('Unable to save the failed unlock attempt:', saveError);
                    setVaultMessage(`Incorrect password. Failed-attempt protection could not be saved: ${errorMessage(saveError)}`, 'error');
                    return;
                }

                vaultRecord = failedAttempt.record;
                setVaultMode('unlock', 0);
                if (failedAttempt.state.lockoutUntil > Date.now()) {
                    showLockoutCountdown(failedAttempt.state.lockoutUntil);
                } else {
                    const attemptsRemaining = failedAttemptsPerLockout - failedAttempt.state.failedAttempts;
                    const nextLockout = lockoutDurations[Math.min(
                        failedAttempt.state.lockoutLevel,
                        lockoutDurations.length - 1
                    )];
                    setVaultMessage(
                        `Incorrect password. ${attemptsRemaining} ${attemptsRemaining === 1 ? 'attempt' : 'attempts'} remain before a ${formatLockoutTime(nextLockout)} lockout.`,
                        'error'
                    );
                }
                return;
            }

            const resetState = await clearFailedUnlockAttempts();
            vaultRecord = resetState.record;
            if (resetState.isLocked) {
                showLockoutCountdown(getLockoutState(vaultRecord).lockoutUntil);
                return;
            }
            window.clearInterval(lockoutTimer);
            lockoutUntil = 0;
            if (needsRecoveryUpgrade) {
                setVaultMessage('Upgrading encrypted storage and creating your offline recovery key...', 'info');
                const upgradedVault = await migrateLegacyVault(key, password);
                key = upgradedVault.key;
                recoveryCode = upgradedVault.recoveryCode;
            }
        } else {
            const createdVault = await createVault(password);
            key = createdVault.key;
            recoveryCode = createdVault.recoveryCode;
        }

        if (recoveryCode) {
            await showRecoveryKey(recoveryCode);
        }
        if (operationSession !== vaultSession) {
            return;
        }
        if (getSupabaseAuthFlow() === 'enroll') {
            try {
                emailRecoveryEnabled = await finishPendingEmailEnrollment(password);
            } catch (error) {
                console.error('Unable to enable account recovery after verification:', error);
                emailRecoveryError = errorMessage(error);
            }
        }
        await unlockLibrary(key);
        if (emailRecoveryEnabled) {
            setStatus(`Account recovery enabled for ${emailRecoveryEnabled}.`);
        } else if (emailRecoveryError) {
            setStatus(`Vault unlocked, but account recovery could not be enabled: ${emailRecoveryError}`, 'error');
        }
    } catch (error) {
        console.error('Unable to unlock or create the encrypted vault:', error);
        if (vaultRecord) {
            setVaultMode('unlock', 0);
        }
        setVaultMessage(errorMessage(error), 'error');
    } finally {
        clearSecretInputs();
        vaultSubmit.disabled = lockoutUntil > Date.now();
    }
});

emailRecoveryRequestForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    sendEmailRecoveryLink.disabled = true;
    const usePhone = forgotRecoveryMethod.value === 'phone';
    emailRecoveryRequestMessage.textContent = usePhone ? 'Requesting an SMS code...' : 'Requesting a secure email link...';
    emailRecoveryRequestMessage.dataset.kind = 'info';
    try {
        if (usePhone) {
            await requestSupabasePhoneCode(forgotPhoneInput.value, 'recovery', false);
            forgotPhoneCodeStep.hidden = false;
            forgotPhoneCode.disabled = false;
            verifyForgotPhoneCode.disabled = false;
            forgotPhoneCode.focus();
            startSmsResendCooldown(sendEmailRecoveryLink, 'Resend SMS code');
            emailRecoveryRequestMessage.textContent = 'If this number has recovery enabled, an SMS code has been sent. Enter it here to verify your phone.';
        } else {
            await requestSupabaseEmailLink(forgotEmailInput.value, 'recovery', false);
            emailRecoveryRequestMessage.textContent = 'If this email has recovery enabled, a sign-in link has been sent. Open it in this browser, then choose a new master password.';
        }
        emailRecoveryRequestMessage.dataset.kind = 'info';
    } catch (error) {
        console.error('Unable to request an account recovery code:', error);
        emailRecoveryRequestMessage.textContent = errorMessage(error);
        emailRecoveryRequestMessage.dataset.kind = 'error';
        sendEmailRecoveryLink.disabled = false;
    } finally {
        if (!usePhone || !pendingSmsPhone) {
            sendEmailRecoveryLink.disabled = false;
        }
    }
});

verifyForgotPhoneCode.addEventListener('click', async function () {
    verifyForgotPhoneCode.disabled = true;
    emailRecoveryRequestMessage.textContent = 'Verifying your SMS code...';
    emailRecoveryRequestMessage.dataset.kind = 'info';
    try {
        await verifySupabasePhoneCode(forgotPhoneInput.value, forgotPhoneCode.value, 'recovery');
        stopSmsResendCooldown(sendEmailRecoveryLink, 'Resend SMS code');
        if (vaultRecord) {
            await prepareEmailPasswordReset();
        } else {
            await prepareEmailRecoveryForBackup();
        }
    } catch (error) {
        console.error('Unable to verify the phone recovery code:', error);
        emailRecoveryRequestMessage.textContent = errorMessage(error);
        emailRecoveryRequestMessage.dataset.kind = 'error';
        verifyForgotPhoneCode.disabled = false;
    }
});

forgotPhoneCode.addEventListener('keydown', function (event) {
    if (event.key === 'Enter') {
        event.preventDefault();
        if (!verifyForgotPhoneCode.disabled) {
            verifyForgotPhoneCode.click();
        }
    }
});

emailPasswordResetForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (!pendingRecoveredVaultKeyBytes) {
        emailPasswordResetMessage.textContent = 'The verified recovery session expired. Verify your recovery method again.';
        emailPasswordResetMessage.dataset.kind = 'error';
        return;
    }
    if (emailResetNewPassword.value.length < 12) {
        emailPasswordResetMessage.textContent = 'Choose a new master password with at least 12 characters.';
        emailPasswordResetMessage.dataset.kind = 'error';
        return;
    }
    if (emailResetNewPassword.value !== emailResetConfirmPassword.value) {
        emailPasswordResetMessage.textContent = 'The new passwords do not match.';
        emailPasswordResetMessage.dataset.kind = 'error';
        return;
    }

    confirmEmailPasswordReset.disabled = true;
    emailPasswordResetMessage.textContent = 'Updating the password for your existing encrypted vault...';
    emailPasswordResetMessage.dataset.kind = 'info';
    try {
        const keyBytes = pendingRecoveredVaultKeyBytes;
        const key = await resetPasswordWithVaultKeyBytes(keyBytes, emailResetNewPassword.value, vaultRecord);
        keyBytes.fill(0);
        pendingRecoveredVaultKeyBytes = undefined;
        clearSupabaseSession();
        await unlockLibrary(key);
        setStatus('Master password reset by verified account recovery. Your photos and videos are unchanged.');
    } catch (error) {
        console.error('Unable to reset the master password by email:', error);
        emailPasswordResetMessage.textContent = errorMessage(error);
        emailPasswordResetMessage.dataset.kind = 'error';
    } finally {
        emailResetNewPassword.value = '';
        emailResetConfirmPassword.value = '';
        confirmEmailPasswordReset.disabled = false;
    }
});

forgotPasswordForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    if (recoveryNewPassword.value.length < 12) {
        forgotPasswordMessage.textContent = 'Choose a new master password with at least 12 characters.';
        forgotPasswordMessage.dataset.kind = 'error';
        return;
    }
    if (recoveryNewPassword.value !== recoveryConfirmPassword.value) {
        forgotPasswordMessage.textContent = 'The new passwords do not match.';
        forgotPasswordMessage.dataset.kind = 'error';
        return;
    }

    forgotPasswordSubmit.disabled = true;
    forgotPasswordMessage.textContent = 'Verifying your offline recovery key...';
    forgotPasswordMessage.dataset.kind = 'info';
    try {
        const key = await resetPasswordWithRecoveryKey(recoveryCodeInput.value, recoveryNewPassword.value);
        forgotPasswordHelp.open = false;
        forgotPasswordForm.reset();
        await unlockLibrary(key);
        setStatus('Master password reset. Your photos and videos are unchanged.');
    } catch (error) {
        console.error('Unable to reset the master password with the recovery key:', error);
        forgotPasswordMessage.textContent = errorMessage(error);
        forgotPasswordMessage.dataset.kind = 'error';
    } finally {
        recoveryCodeInput.value = '';
        recoveryNewPassword.value = '';
        recoveryConfirmPassword.value = '';
        forgotPasswordSubmit.disabled = false;
    }
});

changePasswordButton.addEventListener('click', function () {
    settingsMenu.open = false;
    passwordChangeForm.reset();
    setPasswordChangeMessage('', 'info');
    passwordChangeDialog.showModal();
    currentMasterPassword.focus();
});

enableEmailRecoveryButton.addEventListener('click', function () {
    settingsMenu.open = false;
    if (!encryptionKey) {
        setStatus('Unlock the vault before enabling account recovery.', 'error');
        return;
    }
    enableEmailRecoveryForm.reset();
    updateEnableRecoveryMethod(true);
    enableEmailRecoveryMessage.textContent = '';
    enableEmailRecoveryDialog.showModal();
    enableEmailRecoveryAddress.focus();
});

cancelEnableEmailRecovery.addEventListener('click', function () {
    enableEmailRecoveryDialog.close();
});

enableEmailRecoveryDialog.addEventListener('close', function () {
    clearPendingSmsVerification(sendEnableEmailRecovery, 'Send verification link');
    enableEmailRecoveryForm.reset();
    updateEnableRecoveryMethod(true);
    enableEmailRecoveryMessage.textContent = '';
    cancelEnableEmailRecovery.disabled = false;
});

enableEmailRecoveryForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    sendEnableEmailRecovery.disabled = true;
    cancelEnableEmailRecovery.disabled = true;
    const usePhone = enableRecoveryMethod.value === 'phone';
    enableEmailRecoveryMessage.textContent = usePhone ? 'Requesting an SMS verification code...' : 'Sending a verification link...';
    enableEmailRecoveryMessage.dataset.kind = 'info';
    try {
        if (usePhone) {
            await requestSupabasePhoneCode(enableRecoveryPhone.value, 'enroll', true);
            enableRecoveryCodeField.hidden = false;
            enableRecoveryCode.disabled = false;
            verifyEnableRecoveryCode.hidden = false;
            verifyEnableRecoveryCode.disabled = false;
            enableRecoveryCode.focus();
            startSmsResendCooldown(sendEnableEmailRecovery, 'Resend SMS code');
            enableEmailRecoveryMessage.textContent = 'If this number can be verified, an SMS code has been sent. Enter it to continue.';
        } else {
            await requestSupabaseEmailLink(enableEmailRecoveryAddress.value, 'enroll', true);
            enableEmailRecoveryMessage.textContent = 'Verification link sent. Open it in this browser, then unlock the vault with your current master password to finish enabling recovery.';
        }
        enableEmailRecoveryMessage.dataset.kind = 'info';
    } catch (error) {
        console.error('Unable to request account recovery enrollment:', error);
        enableEmailRecoveryMessage.textContent = errorMessage(error);
        enableEmailRecoveryMessage.dataset.kind = 'error';
        sendEnableEmailRecovery.disabled = false;
    } finally {
        cancelEnableEmailRecovery.disabled = false;
        if (enableEmailRecoveryDialog.open && (!usePhone || !pendingSmsPhone)) {
            sendEnableEmailRecovery.disabled = false;
        }
    }
});

verifyEnableRecoveryCode.addEventListener('click', async function () {
    verifyEnableRecoveryCode.disabled = true;
    enableEmailRecoveryMessage.textContent = 'Verifying your SMS code...';
    enableEmailRecoveryMessage.dataset.kind = 'info';
    try {
        await verifySupabasePhoneCode(enableRecoveryPhone.value, enableRecoveryCode.value, 'enroll');
        stopSmsResendCooldown(sendEnableEmailRecovery, 'Resend SMS code');
        enableRecoveryCodeField.hidden = true;
        enableRecoveryCode.disabled = true;
        verifyEnableRecoveryCode.hidden = true;
        enableRecoveryPasswordField.hidden = false;
        enableRecoveryPassword.disabled = false;
        finishEnableRecovery.hidden = false;
        finishEnableRecovery.disabled = false;
        sendEnableEmailRecovery.hidden = true;
        enableRecoveryPassword.focus();
        enableRecoveryMethod.disabled = true;
        enableEmailRecoveryMessage.textContent = 'Phone verified. Enter your current master password to finish enrolling recovery.';
        enableEmailRecoveryMessage.dataset.kind = 'info';
    } catch (error) {
        console.error('Unable to verify the recovery phone number:', error);
        enableEmailRecoveryMessage.textContent = errorMessage(error);
        enableEmailRecoveryMessage.dataset.kind = 'error';
        verifyEnableRecoveryCode.disabled = false;
    }
});

enableRecoveryCode.addEventListener('keydown', function (event) {
    if (event.key === 'Enter') {
        event.preventDefault();
        if (!verifyEnableRecoveryCode.disabled) {
            verifyEnableRecoveryCode.click();
        }
    }
});

finishEnableRecovery.addEventListener('click', async function () {
    if (!enableRecoveryPassword.value) {
        enableEmailRecoveryMessage.textContent = 'Enter your current master password to enable account recovery.';
        enableEmailRecoveryMessage.dataset.kind = 'error';
        enableRecoveryPassword.focus();
        return;
    }
    finishEnableRecovery.disabled = true;
    cancelEnableEmailRecovery.disabled = true;
    enableEmailRecoveryMessage.textContent = 'Securing the vault key for your verified phone account...';
    enableEmailRecoveryMessage.dataset.kind = 'info';
    try {
        const contact = await finishPendingEmailEnrollment(enableRecoveryPassword.value);
        setStatus(`Account recovery enabled for ${contact}.`);
        enableEmailRecoveryDialog.close();
    } catch (error) {
        console.error('Unable to finish phone recovery enrollment:', error);
        enableEmailRecoveryMessage.textContent = errorMessage(error);
        enableEmailRecoveryMessage.dataset.kind = 'error';
        finishEnableRecovery.disabled = false;
        cancelEnableEmailRecovery.disabled = false;
    } finally {
        enableRecoveryPassword.value = '';
    }
});

forgotRecoveryMethod.addEventListener('change', function () {
    updateForgotRecoveryMethod(true);
});

enableRecoveryMethod.addEventListener('change', function () {
    updateEnableRecoveryMethod(true);
});

recoveryKeyButton.addEventListener('click', function () {
    settingsMenu.open = false;
    if (!encryptionKey) {
        setStatus('Unlock the vault before replacing its recovery key.', 'error');
        return;
    }
    replaceRecoveryKeyForm.reset();
    replaceRecoveryKeyMessage.textContent = '';
    replaceRecoveryKeyDialog.showModal();
    recoveryKeyCurrentPassword.focus();
});

cancelReplaceRecoveryKey.addEventListener('click', function () {
    replaceRecoveryKeyDialog.close();
});

replaceRecoveryKeyDialog.addEventListener('close', function () {
    replaceRecoveryKeyForm.reset();
    replaceRecoveryKeyMessage.textContent = '';
    confirmReplaceRecoveryKey.disabled = false;
});

replaceRecoveryKeyDialog.addEventListener('cancel', function (event) {
    if (replacingRecoveryKey) {
        event.preventDefault();
    }
});

replaceRecoveryKeyForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    const session = vaultSession;
    const activeKey = encryptionKey;
    if (!activeKey) {
        replaceRecoveryKeyMessage.textContent = 'Unlock the vault before replacing its recovery key.';
        replaceRecoveryKeyMessage.dataset.kind = 'error';
        return;
    }

    confirmReplaceRecoveryKey.disabled = true;
    cancelReplaceRecoveryKey.disabled = true;
    replacingRecoveryKey = true;
    replaceRecoveryKeyMessage.textContent = 'Verifying your password and replacing the recovery key...';
    replaceRecoveryKeyMessage.dataset.kind = 'info';
    try {
        const code = await rotateRecoveryKey(recoveryKeyCurrentPassword.value);
        replaceRecoveryKeyDialog.close();
        await showRecoveryKey(code);
        if (session === vaultSession && encryptionKey === activeKey) {
            setStatus('Recovery key replaced. The previous recovery key no longer works.');
        }
    } catch (error) {
        console.error('Unable to replace the recovery key:', error);
        replaceRecoveryKeyMessage.textContent = errorMessage(error);
        replaceRecoveryKeyMessage.dataset.kind = 'error';
    } finally {
        replacingRecoveryKey = false;
        cancelReplaceRecoveryKey.disabled = false;
        if (replaceRecoveryKeyDialog.open) {
            confirmReplaceRecoveryKey.disabled = false;
        }
    }
});

recoveryKeySaved.addEventListener('change', function () {
    confirmRecoveryKey.disabled = !recoveryKeySaved.checked;
});

recoveryKeyForm.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!recoveryKeySaved.checked) {
        recoveryKeyMessage.textContent = 'Save your recovery key before continuing.';
        recoveryKeyMessage.dataset.kind = 'error';
        return;
    }
    recoveryKeyDialog.close();
});

recoveryKeyDialog.addEventListener('cancel', function (event) {
    event.preventDefault();
    recoveryKeyMessage.textContent = 'Save your recovery key and confirm below before continuing.';
    recoveryKeyMessage.dataset.kind = 'error';
});

copyRecoveryKey.addEventListener('click', async function () {
    try {
        if (!navigator.clipboard || !navigator.clipboard.writeText) {
            throw new Error('Clipboard access is unavailable in this browser. Download the key or copy it manually.');
        }
        await navigator.clipboard.writeText(recoveryKeyValue.textContent);
        recoveryKeyMessage.textContent = 'Recovery key copied to the clipboard.';
        recoveryKeyMessage.dataset.kind = 'info';
    } catch (error) {
        recoveryKeyMessage.textContent = errorMessage(error);
        recoveryKeyMessage.dataset.kind = 'error';
    }
});

downloadRecoveryKey.addEventListener('click', function () {
    downloadTextFile(recoveryKeyValue.textContent, 'photovault-recovery-key.txt');
    recoveryKeyMessage.textContent = 'Recovery key downloaded. Store it separately from this device.';
    recoveryKeyMessage.dataset.kind = 'info';
});

exportBackupButton.addEventListener('click', async function () {
    settingsMenu.open = false;
    const activeKey = encryptionKey;
    if (!activeKey) {
        setStatus('Unlock the vault before downloading a backup.', 'error');
        return;
    }

    exportBackupButton.disabled = true;
    setStatus('Preparing your encrypted backup...');
    try {
        const count = await exportEncryptedBackup();
        if (encryptionKey === activeKey) {
            setStatus(`Encrypted backup downloaded with ${count} ${count === 1 ? 'file' : 'files'}. Store it somewhere safe.`);
        }
    } catch (error) {
        console.error('Unable to download the encrypted backup:', error);
        setStatus(errorMessage(error), 'error');
    } finally {
        exportBackupButton.disabled = false;
    }
});

restoreBackupButton.addEventListener('click', function () {
    settingsMenu.open = false;
    if (!encryptionKey) {
        setStatus('Unlock the vault before restoring a backup.', 'error');
        return;
    }
    backupFilePicker.click();
});

chooseEmailRecoveryBackup.addEventListener('click', function () {
    backupFilePicker.click();
});

backupFilePicker.addEventListener('change', async function () {
    const file = backupFilePicker.files && backupFilePicker.files[0];
    backupFilePicker.value = '';
    if (!file) {
        return;
    }

    try {
        pendingBackup = parseEncryptedBackup(await file.text());
        restoreBackupForm.reset();
        const usingEmailRecovery = !vaultRecord &&
            Boolean(pendingRecoveredVaultKeyBytes) &&
            getSupabaseAuthFlow() === 'recovery';
        restoreBackupCredentials.hidden = usingEmailRecovery;
        restoreEmailPasswordFields.hidden = !usingEmailRecovery;
        restoreEmailNewPassword.required = usingEmailRecovery;
        restoreEmailConfirmPassword.required = usingEmailRecovery;
        restoreBackupHint.textContent = usingEmailRecovery
            ? 'The verified recovery account must belong to this backup. The new password will replace its old master password.'
            : 'Enter either the backup’s master password or recovery key. At least one is required.';
        restoreBackupMessage.textContent = `${pendingBackup.media.length} encrypted ${pendingBackup.media.length === 1 ? 'file' : 'files'} found. Verify access to this backup to replace the current vault.`;
        if (usingEmailRecovery) {
            restoreBackupMessage.textContent = `${pendingBackup.media.length} encrypted ${pendingBackup.media.length === 1 ? 'file' : 'files'} found. Your verified recovery method will recover its key and set a new master password.`;
        }
        restoreBackupMessage.dataset.kind = 'info';
        restoreBackupDialog.showModal();
    } catch (error) {
        console.error('Unable to read the selected encrypted backup:', error);
        setStatus(errorMessage(error), 'error');
    }
});

cancelRestoreBackup.addEventListener('click', function () {
    restoreBackupDialog.close();
});

restoreBackupDialog.addEventListener('close', function () {
    restoreBackupForm.reset();
    restoreBackupCredentials.hidden = false;
    restoreEmailPasswordFields.hidden = true;
    restoreEmailNewPassword.required = false;
    restoreEmailConfirmPassword.required = false;
    restoreBackupHint.textContent = 'Enter either the backup’s master password or recovery key. At least one is required.';
    restoreBackupMessage.textContent = '';
    pendingBackup = null;
    confirmRestoreBackup.disabled = false;
    cancelRestoreBackup.disabled = false;
});

restoreBackupDialog.addEventListener('cancel', function (event) {
    if (restoringBackup) {
        event.preventDefault();
    }
});

restoreBackupForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (!pendingBackup) {
        restoreBackupMessage.textContent = 'Select a valid PhotoVault backup first.';
        restoreBackupMessage.dataset.kind = 'error';
        return;
    }
    const usingEmailRecovery = !vaultRecord &&
        Boolean(pendingRecoveredVaultKeyBytes) &&
        getSupabaseAuthFlow() === 'recovery';
    if (!usingEmailRecovery && !restoreBackupPassword.value && !restoreBackupRecoveryKey.value) {
        restoreBackupMessage.textContent = 'Enter the backup master password or recovery key.';
        restoreBackupMessage.dataset.kind = 'error';
        return;
    }
    if (usingEmailRecovery && restoreEmailNewPassword.value.length < 12) {
        restoreBackupMessage.textContent = 'Choose a new master password with at least 12 characters.';
        restoreBackupMessage.dataset.kind = 'error';
        return;
    }
    if (usingEmailRecovery && restoreEmailNewPassword.value !== restoreEmailConfirmPassword.value) {
        restoreBackupMessage.textContent = 'The new passwords do not match.';
        restoreBackupMessage.dataset.kind = 'error';
        return;
    }

    const backup = pendingBackup;
    const session = vaultSession;
    const activeKey = encryptionKey;
    const expectedSalt = vaultRecord ? vaultRecord.salt : null;
    restoringBackup = true;
    window.clearTimeout(autoLockTimer);
    confirmRestoreBackup.disabled = true;
    cancelRestoreBackup.disabled = true;
    restoreBackupMessage.textContent = 'Verifying the backup and checking each encrypted file...';
    restoreBackupMessage.dataset.kind = 'info';

    try {
        let backupKey;
        let credentialError;
        if (usingEmailRecovery) {
            backupKey = await importVaultKey(pendingRecoveredVaultKeyBytes);
            await verifyVaultKey(backupKey, backup.vault);
        } else if (restoreBackupPassword.value) {
            try {
                backupKey = await verifyPasswordForRecord(restoreBackupPassword.value, backup.vault);
            } catch (error) {
                credentialError = error;
            }
        }
        if (!backupKey && restoreBackupRecoveryKey.value) {
            try {
                backupKey = await verifyRecoveryCode(restoreBackupRecoveryKey.value, backup.vault);
            } catch (error) {
                credentialError = error;
            }
        }
        if (!backupKey) {
            throw credentialError || new Error('The backup password or recovery key is incorrect.');
        }

        for (const mediaRecord of backup.media) {
            const item = await decryptMediaRecord(mediaRecord, backupKey);
            if (typeof item.name !== 'string' || item.name.length === 0 ||
                typeof item.type !== 'string' || !Number.isSafeInteger(item.size) ||
                item.size < 0 || item.file.size !== item.size ||
                !Number.isFinite(item.addedAt)) {
                throw new Error('The backup contains invalid media metadata and was not restored.');
            }
        }
        await decryptRecoveryContacts(backupKey, backup.vault);

        if (session !== vaultSession || encryptionKey !== activeKey) {
            throw new Error('The current vault was locked. The backup was not restored.');
        }

        if (usingEmailRecovery) {
            backup.vault.recoveryUserId = pendingRecoveredVaultUserId;
            backup.vault = await createPasswordWrappedRecord(
                backup.vault,
                pendingRecoveredVaultKeyBytes,
                restoreEmailNewPassword.value
            );
        }
        await replaceVaultState(backup.vault, backup.media, expectedSalt);
        vaultRecord = backup.vault;
        pendingBackup = null;
        if (usingEmailRecovery) {
            pendingRecoveredVaultKeyBytes.fill(0);
            pendingRecoveredVaultKeyBytes = undefined;
            pendingRecoveredVaultUserId = '';
            clearSupabaseSession();
        }
        restoreBackupDialog.close();
        await unlockLibrary(backupKey);
        setStatus(`Backup restored. ${backup.media.length} encrypted ${backup.media.length === 1 ? 'file is' : 'files are'} now in this vault.`);
    } catch (error) {
        console.error('Unable to restore the encrypted backup:', error);
        if (restoreBackupDialog.open) {
            restoreBackupMessage.textContent = errorMessage(error);
            restoreBackupMessage.dataset.kind = 'error';
        }
    } finally {
        restoringBackup = false;
        if (restoreBackupDialog.open) {
            confirmRestoreBackup.disabled = false;
            cancelRestoreBackup.disabled = false;
        }
        if (encryptionKey) {
            resetAutoLockTimer();
        }
    }
});

recoveryEmailButton.addEventListener('click', function () {
    openRecoveryContact('email');
});

recoveryPhoneButton.addEventListener('click', function () {
    openRecoveryContact('phone');
});

cancelRecoveryContact.addEventListener('click', function () {
    recoveryContactDialog.close();
});

recoveryContactDialog.addEventListener('close', function () {
    recoveryContactForm.reset();
    recoveryContactInput.disabled = false;
    saveRecoveryContact.disabled = false;
    activeRecoveryContact = undefined;
    setRecoveryContactMessage('', 'info');
});

recoveryContactForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    const field = activeRecoveryContact;
    const key = encryptionKey;
    const session = vaultSession;
    if (!field || !key) {
        setRecoveryContactMessage('Unlock the vault before saving contact settings.', 'error');
        return;
    }

    const value = recoveryContactInput.value.trim();
    saveRecoveryContact.disabled = true;
    setRecoveryContactMessage('Encrypting and saving on this device...', 'info');

    try {
        const contacts = await decryptRecoveryContacts(key, vaultRecord);
        contacts[field] = value;
        vaultRecord = await saveRecoveryContacts(key, session, contacts);
        const contactName = field === 'email' ? 'Email address' : 'Phone number';
        setStatus(value
            ? `${contactName} saved encrypted on this device only. It will not be sent or used for recovery.`
            : `${contactName} removed from this device.`);
        recoveryContactDialog.close();
    } catch (error) {
        console.error('Unable to save contact settings:', error);
        setRecoveryContactMessage(errorMessage(error), 'error');
    } finally {
        if (recoveryContactDialog.open) {
            saveRecoveryContact.disabled = false;
        }
    }
});

cancelPasswordChange.addEventListener('click', function () {
    if (!changingPassword) {
        passwordChangeDialog.close();
    }
});

passwordChangeDialog.addEventListener('cancel', function (event) {
    if (changingPassword) {
        event.preventDefault();
    }
});

passwordChangeDialog.addEventListener('close', function () {
    passwordChangeForm.reset();
    setPasswordChangeMessage('', 'info');
});

passwordChangeForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    const oldPassword = currentMasterPassword.value;
    const newPassword = newMasterPassword.value;

    if (oldPassword === newPassword) {
        setPasswordChangeMessage('Choose a new password that is different from the current one.', 'error');
        return;
    }

    if (newPassword !== confirmNewMasterPassword.value) {
        setPasswordChangeMessage('The new passwords do not match.', 'error');
        return;
    }

    if (!encryptionKey) {
        setPasswordChangeMessage('Unlock the vault before changing its password.', 'error');
        return;
    }

    const session = vaultSession;
    const activeKey = encryptionKey;
    changingPassword = true;
    window.clearTimeout(autoLockTimer);
    lockButton.disabled = true;
    changePasswordButton.disabled = true;
    cancelPasswordChange.disabled = true;
    passwordChangeSubmit.disabled = true;
    setPasswordChangeMessage('Checking your current password...', 'info');

    let changeCommitted = false;
    let changedVault;

    try {
        changedVault = await reencryptVault(oldPassword, newPassword, session, activeKey);
        changeCommitted = true;
        vaultRecord = changedVault.vaultRecord;

        if (session !== vaultSession || encryptionKey !== activeKey) {
            encryptionKey = null;
            vaultScreen.hidden = false;
            libraryApp.hidden = true;
            lockButton.hidden = true;
            settingsMenu.hidden = true;
            settingsMenu.open = false;
            changePasswordButton.hidden = true;
            setVaultMode('unlock', 0);
            setVaultMessage('Password changed. Unlock the vault with your new password.', 'info');
            if (passwordChangeDialog.open) {
                passwordChangeDialog.close();
            }
            return;
        }

        encryptionKey = changedVault.key;
        if (passwordChangeDialog.open) {
            passwordChangeDialog.close();
        }
        setStatus('Password changed. Your encrypted media and recovery key are unchanged.');
    } catch (error) {
        if (changeCommitted) {
            console.error('Password changed, but the library could not finish updating:', error);
            vaultRecord = changedVault.vaultRecord;
            if (session === vaultSession) {
                encryptionKey = changedVault.key;
            }
            if (passwordChangeDialog.open) {
                passwordChangeDialog.close();
            }
            setStatus('Password changed. Lock and unlock the vault with the new password.', 'error');
        } else {
            if (!error.message || !error.message.startsWith('Incorrect password')) {
                console.error('Unable to change the vault password:', error);
            }
            setPasswordChangeMessage(errorMessage(error), 'error');
        }
    } finally {
        changingPassword = false;
        currentMasterPassword.value = '';
        newMasterPassword.value = '';
        confirmNewMasterPassword.value = '';
        lockButton.disabled = false;
        changePasswordButton.disabled = false;
        cancelPasswordChange.disabled = false;
        passwordChangeSubmit.disabled = false;
        if (encryptionKey) {
            resetAutoLockTimer();
        }
    }
});

lockButton.addEventListener('click', function () {
    lockVault('Vault locked.');
});

['pointerdown', 'keydown', 'touchstart'].forEach(function (eventName) {
    document.addEventListener(eventName, resetAutoLockTimer, { passive: true });
});

window.addEventListener('pagehide', function () {
    if (encryptionKey) {
        lockVault('Vault locked.');
    }
    if (pendingRecoveredVaultKeyBytes) {
        pendingRecoveredVaultKeyBytes.fill(0);
        pendingRecoveredVaultKeyBytes = undefined;
        pendingRecoveredVaultUserId = '';
    }
});

async function releaseNativeImport(asset) {
    try {
        await vaultMediaPlugin.releaseImport({ sourceId: asset.sourceId });
    } catch (error) {
        console.error(`Unable to release temporary media ${asset.name}:`, error);
    }
}

async function saveFilesToVault(files, sourceAssets) {
    if (files.length === 0) {
        return;
    }

    const session = vaultSession;
    const activeKey = encryptionKey;
    if (!activeKey) {
        for (const asset of sourceAssets) {
            await releaseNativeImport(asset);
        }
        return;
    }

    setStatus(`Encrypting and saving ${files.length} ${files.length === 1 ? 'file' : 'files'}...`);
    let savedCount = 0;
    const failures = [];
    const savedSourceAssets = [];

    for (let index = 0; index < files.length; index += 1) {
        const file = files[index];
        const sourceAsset = sourceAssets[index];
        if (session !== vaultSession || !encryptionKey) {
            for (let remaining = index; remaining < sourceAssets.length; remaining += 1) {
                await releaseNativeImport(sourceAssets[remaining]);
            }
            break;
        }

        if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
            failures.push(`${file.name}: this is not a supported photo or video.`);
            if (sourceAsset) {
                await releaseNativeImport(sourceAsset);
            }
            continue;
        }

        const id = createRandomId();
        const metadata = {
            name: file.name,
            type: file.type,
            size: file.size,
            addedAt: Date.now()
        };

        try {
            const encryptedRecord = await encryptMediaRecord(id, metadata, file, activeKey);
            if (session !== vaultSession) {
                failures.push(`${file.name}: vault was locked before saving finished.`);
                if (sourceAsset) {
                    await releaseNativeImport(sourceAsset);
                }
                continue;
            }
            await addEncryptedMedia(encryptedRecord);
            savedCount += 1;
            if (sourceAsset) {
                savedSourceAssets.push(sourceAsset);
            }
        } catch (error) {
            console.error(`Unable to encrypt ${file.name}:`, error);
            failures.push(`${file.name}: ${errorMessage(error)}`);
            if (sourceAsset) {
                await releaseNativeImport(sourceAsset);
            }
            continue;
        }
    }

    if (savedSourceAssets.length > 0) {
        setStatus('Encrypted vault copies are saved. Waiting for Android permission to remove the originals from Gallery...');
        try {
            const result = await vaultMediaPlugin.deleteOriginals({
                sourceIds: savedSourceAssets.map(function (asset) {
                    return asset.sourceId;
                })
            });
            if (!result.deleted) {
                failures.push('Encrypted copies are saved, but the selected originals remain in Gallery because Android deletion was cancelled or unsupported.');
            } else if (result.unsupportedCount > 0) {
                failures.push(`${result.unsupportedCount} original item(s) could not be removed from Gallery; their encrypted vault copies are saved.`);
            }
        } catch (error) {
            console.error('Unable to request removal of saved originals:', error);
            failures.push(`Encrypted copies are saved, but Android could not remove the originals: ${errorMessage(error)}`);
            for (const asset of savedSourceAssets) {
                await releaseNativeImport(asset);
            }
        }
    }

    if (session !== vaultSession || !encryptionKey) {
        return;
    }

    try {
        const failedCount = await refreshGallery();
        if (failures.length > 0) {
            const summary = savedCount > 0 ? `Saved ${savedCount}. ` : '';
            setStatus(`${summary}${failures.join(' ')}${failedCount > 0 ? ` ${failedCount} existing item(s) could not be decrypted.` : ''}`, 'error');
        } else if (failedCount === 0) {
            const galleryMessage = savedSourceAssets.length > 0
                ? ' Original media removed from Gallery.'
                : '';
            setStatus(`Encrypted and saved ${savedCount} ${savedCount === 1 ? 'file' : 'files'} on this device.${galleryMessage}`);
        }
    } catch (error) {
        console.error('Unable to refresh the encrypted media library:', error);
        setStatus(`Files may have been saved, but the library could not refresh: ${errorMessage(error)}`, 'error');
    }
}

chooseFilesButton.addEventListener('click', async function () {
    if (!vaultMediaPlugin) {
        filePicker.click();
        return;
    }

    try {
        const selection = await vaultMediaPlugin.pickMedia();
        const files = [];
        const sourceAssets = [];
        for (const asset of selection.files || []) {
            try {
                const localUrl = capacitor.convertFileSrc(asset.path);
                const response = await fetch(localUrl);
                if (!response.ok) {
                    throw new Error('The selected media could not be loaded from temporary storage.');
                }
                const blob = await response.blob();
                files.push(new File([blob], asset.name, { type: asset.type || blob.type }));
                sourceAssets.push(asset);
            } catch (error) {
                console.error(`Unable to prepare selected media ${asset.name}:`, error);
                await releaseNativeImport(asset);
                setStatus(`${asset.name} could not be imported: ${errorMessage(error)}`, 'error');
            }
        }
        await saveFilesToVault(files, sourceAssets);
    } catch (error) {
        console.error('Unable to select media from Android Gallery:', error);
        setStatus(`Could not select media: ${errorMessage(error)}`, 'error');
    }
});

filePicker.addEventListener('change', async function () {
    const files = Array.from(filePicker.files || []);
    filePicker.value = '';
    await saveFilesToVault(files, []);
});

async function initializeLibrary() {
    try {
        getCryptoSubtle();
        database = await openDatabase();
        vaultRecord = await getVaultRecord();

        if (vaultRecord) {
            setVaultMode('unlock', 0);
            const currentState = getLockoutState(vaultRecord);
            if (currentState.lockoutUntil > Date.now()) {
                showLockoutCountdown(currentState.lockoutUntil);
            }
            if (getSupabaseAuthFlow() === 'recovery') {
                try {
                    await prepareEmailPasswordReset();
                } catch (error) {
                    console.error('Unable to prepare email password recovery:', error);
                    setVaultMessage(errorMessage(error), 'error');
                }
            } else if (getSupabaseAuthFlow() === 'enroll') {
                setVaultMessage('Recovery contact verified. Unlock this vault with its current master password to finish enabling recovery.', 'info');
            }
        } else {
            const existingRecords = await getAllMediaRecords();
            setVaultMode('setup', existingRecords.length);
            if (getSupabaseAuthFlow() === 'recovery') {
                try {
                    await prepareEmailRecoveryForBackup();
                    legacyNotice.hidden = true;
                } catch (error) {
                    console.error('Unable to prepare account recovery for backup restore:', error);
                    setVaultMessage(errorMessage(error), 'error');
                }
            } else if (getSupabaseAuthFlow() === 'enroll') {
                setVaultMessage('Recovery contact verified. Create your vault to finish enabling account recovery.', 'info');
            }
        }

        chooseFilesButton.disabled = true;
        filePicker.disabled = true;
        if (supabaseCallbackError) {
            setVaultMessage(supabaseCallbackError, 'error');
        }
    } catch (error) {
        console.error('Unable to initialize the encrypted media library:', error);
        setVaultMessage(errorMessage(error), 'error');
        vaultSubmit.disabled = true;
    }
}

initializeSupabaseAuthFromUrl();
initializeLibrary();
