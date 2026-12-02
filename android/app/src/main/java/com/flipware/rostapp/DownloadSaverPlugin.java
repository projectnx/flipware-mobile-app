package com.flipware.rostapp;

import android.Manifest;
import android.content.ActivityNotFoundException;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.util.Base64;
import android.webkit.MimeTypeMap;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;

@CapacitorPlugin(
    name = "DownloadSaver",
    permissions = {
        @Permission(
            strings = { Manifest.permission.WRITE_EXTERNAL_STORAGE },
            alias = "storage"
        )
    }
)
public class DownloadSaverPlugin extends Plugin {

    @PluginMethod
    public void saveToDownloads(PluginCall call) {
        String fileName = call.getString("fileName");
        String base64Data = call.getString("base64Data");
        String mimeType = call.getString("mimeType");

        if (fileName == null || fileName.trim().isEmpty()) {
            call.reject("Missing fileName");
            return;
        }
        if (base64Data == null || base64Data.isEmpty()) {
            call.reject("Missing base64Data");
            return;
        }

        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q &&
            getPermissionState("storage") != PermissionState.GRANTED) {
            requestPermissionForAlias("storage", call, "storagePermsCallback");
            return;
        }

        writeDownload(call, fileName.trim(), base64Data, mimeType);
    }

    @PermissionCallback
    private void storagePermsCallback(PluginCall call) {
        if (getPermissionState("storage") == PermissionState.GRANTED) {
            String fileName = call.getString("fileName", "download");
            String base64Data = call.getString("base64Data", "");
            String mimeType = call.getString("mimeType");
            writeDownload(call, fileName.trim(), base64Data, mimeType);
        } else {
            call.reject("Storage permission denied");
        }
    }

    private void writeDownload(PluginCall call, String fileName, String base64Data, String mimeType) {
        try {
            int commaIdx = base64Data.indexOf(',');
            String cleanBase64 = commaIdx >= 0 ? base64Data.substring(commaIdx + 1) : base64Data;
            byte[] bytes = Base64.decode(cleanBase64, Base64.DEFAULT);

            String resolvedMime = resolveMimeType(fileName, mimeType);

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentResolver resolver = getContext().getContentResolver();
                ContentValues values = new ContentValues();
                values.put(MediaStore.MediaColumns.DISPLAY_NAME, fileName);
                values.put(MediaStore.MediaColumns.MIME_TYPE, resolvedMime);
                values.put(
                    MediaStore.MediaColumns.RELATIVE_PATH,
                    Environment.DIRECTORY_DOWNLOADS + File.separator + "Flipware"
                );
                values.put(MediaStore.MediaColumns.IS_PENDING, 1);

                Uri collection = MediaStore.Downloads.EXTERNAL_CONTENT_URI;
                Uri itemUri = resolver.insert(collection, values);
                if (itemUri == null) {
                    call.reject("Failed to create file in Downloads");
                    return;
                }

                try (OutputStream out = resolver.openOutputStream(itemUri)) {
                    if (out == null) {
                        throw new IOException("Unable to open output stream for Downloads");
                    }
                    out.write(bytes);
                    out.flush();
                } catch (Exception writeEx) {
                    resolver.delete(itemUri, null, null);
                    throw writeEx;
                }

                ContentValues doneValues = new ContentValues();
                doneValues.put(MediaStore.MediaColumns.IS_PENDING, 0);
                resolver.update(itemUri, doneValues, null, null);

                String actualName = queryDisplayName(resolver, itemUri, fileName);

                JSObject ret = new JSObject();
                ret.put("uri", itemUri.toString());
                ret.put("fileName", actualName);
                ret.put("savedPath", "Downloads/Flipware/" + actualName);
                ret.put("mimeType", resolvedMime);
                call.resolve(ret);
            } else {
                File downloadsRoot = Environment.getExternalStoragePublicDirectory(
                    Environment.DIRECTORY_DOWNLOADS
                );
                File flipwareDir = new File(downloadsRoot, "Flipware");
                if (!flipwareDir.exists() && !flipwareDir.mkdirs()) {
                    call.reject("Failed to create Downloads/Flipware directory");
                    return;
                }

                File outFile = getUniqueFile(flipwareDir, fileName);
                try (FileOutputStream fos = new FileOutputStream(outFile)) {
                    fos.write(bytes);
                    fos.flush();
                }

                MediaScannerConnection.scanFile(
                    getContext(),
                    new String[] { outFile.getAbsolutePath() },
                    new String[] { resolvedMime },
                    null
                );

                Uri contentUri = FileProvider.getUriForFile(
                    getContext(),
                    getContext().getPackageName() + ".fileprovider",
                    outFile
                );

                JSObject ret = new JSObject();
                ret.put("uri", contentUri.toString());
                ret.put("fileName", outFile.getName());
                ret.put("savedPath", "Downloads/Flipware/" + outFile.getName());
                ret.put("mimeType", resolvedMime);
                call.resolve(ret);
            }
        } catch (Exception ex) {
            call.reject("Failed to save file to Downloads: " + ex.getLocalizedMessage(), ex);
        }
    }

    @PluginMethod
    public void openFile(PluginCall call) {
        String uriStr = call.getString("uri");
        String mimeType = call.getString("mimeType", "*/*");
        String title = call.getString("title", "Open File");

        if (uriStr == null || uriStr.isEmpty()) {
            call.reject("Missing uri");
            return;
        }

        try {
            Uri uri = Uri.parse(uriStr);
            Intent intent = new Intent(Intent.ACTION_VIEW);
            intent.setDataAndType(uri, mimeType);
            intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);

            Intent chooser = Intent.createChooser(intent, title);
            chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getActivity().startActivity(chooser);
            call.resolve();
        } catch (ActivityNotFoundException anf) {
            call.reject("NO_VIEWER_APP", anf);
        } catch (Exception ex) {
            call.reject("Unable to open file: " + ex.getLocalizedMessage(), ex);
        }
    }

    private String resolveMimeType(String fileName, String providedMime) {
        if (providedMime != null && !providedMime.isEmpty() && !providedMime.equals("application/octet-stream")) {
            return providedMime.split(";")[0].trim();
        }
        String lower = fileName.toLowerCase();
        if (lower.endsWith(".pdf")) return "application/pdf";
        if (lower.endsWith(".xlsx")) return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
        if (lower.endsWith(".xls")) return "application/vnd.ms-excel";
        if (lower.endsWith(".csv")) return "text/csv";

        int dotIdx = lower.lastIndexOf('.');
        if (dotIdx >= 0 && dotIdx < lower.length() - 1) {
            String ext = lower.substring(dotIdx + 1);
            String detected = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
            if (detected != null) return detected;
        }
        return "application/octet-stream";
    }

    private String queryDisplayName(ContentResolver resolver, Uri uri, String fallback) {
        try (Cursor cursor = resolver.query(uri, new String[] { OpenableColumns.DISPLAY_NAME }, null, null, null)) {
            if (cursor != null && cursor.moveToFirst()) {
                int idx = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                if (idx >= 0) {
                    String name = cursor.getString(idx);
                    if (name != null && !name.isEmpty()) return name;
                }
            }
        } catch (Exception ignored) {}
        return fallback;
    }

    private File getUniqueFile(File dir, String fileName) {
        File candidate = new File(dir, fileName);
        if (!candidate.exists()) return candidate;

        int dotIdx = fileName.lastIndexOf('.');
        String base = dotIdx > 0 ? fileName.substring(0, dotIdx) : fileName;
        String ext = dotIdx > 0 ? fileName.substring(dotIdx) : "";
        int count = 1;
        while (candidate.exists()) {
            candidate = new File(dir, base + " (" + count + ")" + ext);
            count++;
        }
        return candidate;
    }
}
