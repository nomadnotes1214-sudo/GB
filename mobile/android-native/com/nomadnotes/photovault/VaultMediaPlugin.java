package com.nomadnotes.photovault;

import android.app.Activity;
import android.content.ContentValues;
import android.content.ContentUris;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.DocumentsContract;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.util.Base64;
import android.util.Log;
import android.webkit.MimeTypeMap;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@CapacitorPlugin(name = "VaultMedia")
public class VaultMediaPlugin extends Plugin {
    private final ConcurrentHashMap<String, PendingMedia> pendingMedia = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, File> pendingDownloads = new ConcurrentHashMap<>();
    private final ExecutorService ioExecutor = Executors.newSingleThreadExecutor(runnable -> {
        Thread thread = new Thread(runnable, "vault-media-io");
        thread.setDaemon(true);
        return thread;
    });

    @Override
    public void load() {
        removeTemporaryFiles(new File(getContext().getCacheDir(), "vault-imports"), "import-");
        removeTemporaryFiles(new File(getContext().getCacheDir(), "vault-exports"), "export-");
    }

    @PluginMethod
    public void pickMedia(PluginCall call) {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        intent.setType("*/*");
        intent.putExtra(Intent.EXTRA_MIME_TYPES, new String[] { "image/*", "video/*" });
        intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        startActivityForResult(call, intent, "handlePickerResult");
    }

    @ActivityCallback
    private void handlePickerResult(PluginCall call, ActivityResult result) {
        if (call == null) {
            return;
        }
        if (result.getResultCode() != Activity.RESULT_OK || result.getData() == null) {
            call.resolve(new JSObject().put("files", new JSArray()));
            return;
        }

        List<Uri> uris = new ArrayList<>();
        if (result.getData().getClipData() != null) {
            for (int index = 0; index < result.getData().getClipData().getItemCount(); index++) {
                Uri uri = result.getData().getClipData().getItemAt(index).getUri();
                if (uri != null) {
                    uris.add(uri);
                }
            }
        } else if (result.getData().getData() != null) {
            uris.add(result.getData().getData());
        }

        ioExecutor.execute(() -> {
            JSArray files = new JSArray();
            List<PendingMedia> copiedMedia = new ArrayList<>();
            try {
                for (Uri uri : uris) {
                    PendingMedia media = copySelectedMedia(uri);
                    copiedMedia.add(media);
                    pendingMedia.put(media.sourceId, media);

                    JSObject entry = new JSObject();
                    entry.put("sourceId", media.sourceId);
                    entry.put("name", media.name);
                    entry.put("type", media.type);
                    entry.put("size", media.file.length());
                    entry.put("path", media.file.getAbsolutePath());
                    files.put(entry);
                }
                call.resolve(new JSObject().put("files", files));
            } catch (Exception error) {
                for (PendingMedia media : copiedMedia) {
                    pendingMedia.remove(media.sourceId);
                    media.file.delete();
                }
                call.reject("Selected media could not be read: " + error.getMessage(), error);
            }
        });
    }

    @PluginMethod
    public void releaseImport(PluginCall call) {
        String sourceId = call.getString("sourceId");
        PendingMedia media = sourceId == null ? null : pendingMedia.get(sourceId);
        if (media == null) {
            call.resolve();
            return;
        }

        releaseMedia(media);
        call.resolve();
    }

    @PluginMethod
    public void deleteOriginals(PluginCall call) {
        JSArray sourceIds = call.getArray("sourceIds");
        if (sourceIds == null || sourceIds.length() == 0) {
            call.reject("No saved media was provided for Gallery removal.");
            return;
        }

        List<Uri> mediaUris = new ArrayList<>();
        int unsupportedCount = 0;
        for (int index = 0; index < sourceIds.length(); index += 1) {
            Object value = sourceIds.opt(index);
            if (!(value instanceof String)) {
                unsupportedCount += 1;
                continue;
            }

            PendingMedia media = pendingMedia.get((String) value);
            if (media == null) {
                unsupportedCount += 1;
                continue;
            }
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) {
                releaseMedia(media);
                unsupportedCount += 1;
                continue;
            }

            Uri mediaUri = resolveMediaStoreUri(media.uri);
            if (mediaUri == null) {
                releaseMedia(media);
                unsupportedCount += 1;
            } else {
                mediaUris.add(mediaUri);
            }
        }

        call.getData().put("unsupportedCount", unsupportedCount);
        if (mediaUris.isEmpty()) {
            call.resolve(new JSObject().put("deleted", false).put("unsupportedCount", unsupportedCount));
            return;
        }

        Intent intent = new Intent(getContext(), MediaDeleteActivity.class);
        ArrayList<String> uriStrings = new ArrayList<>();
        for (Uri mediaUri : mediaUris) {
            uriStrings.add(mediaUri.toString());
        }
        intent.putStringArrayListExtra(MediaDeleteActivity.EXTRA_MEDIA_URIS, uriStrings);
        startActivityForResult(call, intent, "handleDeleteResult");
    }

    @PluginMethod
    public void beginDownload(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
            call.reject("Android 10 or later is required to save downloads to the Downloads folder.");
            return;
        }

        File directory = new File(getContext().getCacheDir(), "vault-exports");
        if (!directory.exists() && !directory.mkdirs()) {
            call.reject("Temporary download storage could not be created.");
            return;
        }
        try {
            String token = UUID.randomUUID().toString();
            File file = File.createTempFile("export-", ".tmp", directory);
            pendingDownloads.put(token, file);
            call.resolve(new JSObject().put("token", token));
        } catch (IOException error) {
            call.reject("Temporary download file could not be created.", error);
        }
    }

    @PluginMethod
    public void appendDownloadChunk(PluginCall call) {
        String token = call.getString("token");
        String chunk = call.getString("chunk");
        File file = token == null ? null : pendingDownloads.get(token);
        if (file == null || chunk == null) {
            call.reject("The download session is no longer available.");
            return;
        }

        ioExecutor.execute(() -> {
            try (FileOutputStream output = new FileOutputStream(file, true)) {
                output.write(Base64.decode(chunk, Base64.DEFAULT));
                call.resolve();
            } catch (IOException | IllegalArgumentException error) {
                releaseDownload(token, file);
                call.reject("A download chunk could not be saved.", error);
            }
        });
    }

    @PluginMethod
    public void finishDownload(PluginCall call) {
        String token = call.getString("token");
        String name = sanitizeFilename(call.getString("name", "PhotoVault media"));
        String type = call.getString("type", "application/octet-stream");
        File file = token == null ? null : pendingDownloads.get(token);
        if (file == null) {
            call.reject("The download session is no longer available.");
            return;
        }

        ioExecutor.execute(() -> {
            Uri destination = null;
            try {
                ContentValues values = new ContentValues();
                values.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
                values.put(MediaStore.MediaColumns.MIME_TYPE, type);
                values.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/PhotoVault");
                values.put(MediaStore.MediaColumns.IS_PENDING, 1);
                destination = getContext().getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                if (destination == null) {
                    throw new IOException("The Downloads folder could not be opened.");
                }

                try (InputStream input = new java.io.FileInputStream(file);
                     OutputStream output = getContext().getContentResolver().openOutputStream(destination)) {
                    if (output == null) {
                        throw new IOException("The destination file could not be opened.");
                    }
                    byte[] buffer = new byte[64 * 1024];
                    int count;
                    while ((count = input.read(buffer)) != -1) {
                        output.write(buffer, 0, count);
                    }
                }

                ContentValues visible = new ContentValues();
                visible.put(MediaStore.MediaColumns.IS_PENDING, 0);
                if (getContext().getContentResolver().update(destination, visible, null, null) <= 0) {
                    throw new IOException("The saved file could not be made available in Downloads.");
                }
                releaseDownload(token, file);
                call.resolve(new JSObject().put("name", name));
            } catch (Exception error) {
                if (destination != null) {
                    try {
                        getContext().getContentResolver().delete(destination, null, null);
                    } catch (RuntimeException cleanupError) {
                        error.addSuppressed(cleanupError);
                    }
                }
                releaseDownload(token, file);
                call.reject("The file could not be saved to Downloads.", error);
            }
        });
    }

    @PluginMethod
    public void cancelDownload(PluginCall call) {
        String token = call.getString("token");
        File file = token == null ? null : pendingDownloads.get(token);
        if (file != null) {
            releaseDownload(token, file);
        }
        call.resolve();
    }

    @ActivityCallback
    private void handleDeleteResult(PluginCall call, ActivityResult result) {
        if (call == null) {
            return;
        }

        JSArray sourceIds = call.getArray("sourceIds");
        if (sourceIds != null) {
            for (int index = 0; index < sourceIds.length(); index += 1) {
                Object value = sourceIds.opt(index);
                if (value instanceof String) {
                    PendingMedia media = pendingMedia.get((String) value);
                    if (media != null) {
                        releaseMedia(media);
                    }
                }
            }
        }
        call.resolve(new JSObject()
            .put("deleted", result.getResultCode() == Activity.RESULT_OK)
            .put("unsupportedCount", call.getInt("unsupportedCount", 0)));
    }

    private PendingMedia copySelectedMedia(Uri uri) throws IOException {
        String type = getContext().getContentResolver().getType(uri);
        if (type == null || (!type.startsWith("image/") && !type.startsWith("video/"))) {
            throw new IOException("Only photos and videos can be added.");
        }

        String name = getDisplayName(uri);
        String extension = MimeTypeMap.getSingleton().getExtensionFromMimeType(type);
        File directory = new File(getContext().getCacheDir(), "vault-imports");
        if (!directory.exists() && !directory.mkdirs()) {
            throw new IOException("Temporary storage could not be created.");
        }
        File file = File.createTempFile("import-", extension == null ? ".bin" : "." + extension, directory);

        try (InputStream input = getContext().getContentResolver().openInputStream(uri);
             OutputStream output = new FileOutputStream(file)) {
            if (input == null) {
                throw new IOException("The selected file could not be opened.");
            }
            byte[] buffer = new byte[64 * 1024];
            int count;
            while ((count = input.read(buffer)) != -1) {
                output.write(buffer, 0, count);
            }
        } catch (IOException error) {
            file.delete();
            throw error;
        }

        return new PendingMedia(UUID.randomUUID().toString(), uri, file, name, type);
    }

    private String getDisplayName(Uri uri) {
        try (Cursor cursor = getContext().getContentResolver().query(
            uri,
            new String[] { OpenableColumns.DISPLAY_NAME },
            null,
            null,
            null
        )) {
            if (cursor != null && cursor.moveToFirst()) {
                int nameColumn = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                if (nameColumn >= 0) {
                    String name = cursor.getString(nameColumn);
                    if (name != null && !name.trim().isEmpty()) {
                        return name;
                    }
                }
            }
        }
        return "PhotoVault media";
    }

    private Uri resolveMediaStoreUri(Uri uri) {
        if ("media".equals(uri.getAuthority())) {
            List<String> path = uri.getPathSegments();
            if (path.contains("images") || path.contains("video")) {
                return uri;
            }
        }

        Uri mediaUri = MediaStore.getMediaUri(getContext(), uri);
        if (mediaUri != null && "media".equals(mediaUri.getAuthority())) {
            return mediaUri;
        }

        if (!DocumentsContract.isDocumentUri(getContext(), uri) ||
            !"com.android.providers.media.documents".equals(uri.getAuthority())) {
            return null;
        }

        String documentId = DocumentsContract.getDocumentId(uri);
        String[] parts = documentId.split(":", 2);
        if (parts.length != 2) {
            return null;
        }
        try {
            long id = Long.parseLong(parts[1]);
            if ("image".equals(parts[0])) {
                return ContentUris.withAppendedId(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, id);
            }
            if ("video".equals(parts[0])) {
                return ContentUris.withAppendedId(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, id);
            }
        } catch (NumberFormatException ignored) {
            return null;
        }
        return null;
    }

    private void releaseMedia(PendingMedia media) {
        pendingMedia.remove(media.sourceId);
        if (media.file.exists() && !media.file.delete()) {
            Log.w("VaultMediaPlugin", "Could not remove temporary imported media file.");
        }
    }

    private void releaseDownload(String token, File file) {
        pendingDownloads.remove(token);
        if (file.exists() && !file.delete()) {
            Log.w("VaultMediaPlugin", "Could not remove temporary download file.");
        }
    }

    private void removeTemporaryFiles(File directory, String prefix) {
        File[] files = directory.listFiles();
        if (files == null) {
            return;
        }
        for (File file : files) {
            if (file.isFile() && file.getName().startsWith(prefix) && !file.delete()) {
                Log.w("VaultMediaPlugin", "Could not remove a stale temporary media file.");
            }
        }
    }

    private String sanitizeFilename(String filename) {
        String sanitized = filename.replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]", "_").trim();
        return sanitized.isEmpty() ? "PhotoVault media" : sanitized;
    }

    private static final class PendingMedia {
        final String sourceId;
        final Uri uri;
        final File file;
        final String name;
        final String type;

        PendingMedia(String sourceId, Uri uri, File file, String name, String type) {
            this.sourceId = sourceId;
            this.uri = uri;
            this.file = file;
            this.name = name;
            this.type = type;
        }
    }
}
