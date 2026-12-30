package hu.gplovarda.tycoon;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.graphics.Rect;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import androidx.activity.result.ActivityResult;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.Arrays;
import java.util.Collections;

/** A játék androidos kiegészítője: mentés fájlba, kép a galériába, megosztás, másolás és a képernyőszélek. A www/js/android.js hívja. */
@CapacitorPlugin(name = "Lovarda")
public class Lovarda extends Plugin {

    // a képernyő két alsó szélén ekkora sávban (dp) nem indít Vissza-mozdulatot az Android, amíg egy jelenet fut; magasabbat nem enged
    private static final int SZEL = 48, MAGAS = 200;
    private boolean jelenet = false;

    @Override
    public void load() {
        getBridge().getWebView().addOnLayoutChangeListener((v, l, t, r, b, ol, ot, or, ob) -> savok());
    }

    @PluginMethod
    public void szelek(PluginCall call) {
        jelenet = Boolean.TRUE.equals(call.getBoolean("be", false));
        getBridge().executeOnMainThread(this::savok);
        call.resolve();
    }

    private void savok() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return;
        View v = getBridge().getWebView();
        float d = v.getResources().getDisplayMetrics().density;
        int w = v.getWidth(), h = v.getHeight(), s = Math.round(SZEL * d), m = Math.round(MAGAS * d);
        v.setSystemGestureExclusionRects(
            jelenet && w > 0 ? Arrays.asList(new Rect(0, h - m, s, h), new Rect(w - s, h - m, w, h)) : Collections.emptyList()
        );
    }

    /** Mentés fájlba: a telefon saját mentő ablaka nyílik meg, a játékos választja ki, hová kerüljön. */
    @PluginMethod
    public void mentes(PluginCall call) {
        try {
            ir(ideiglenes(), call.getString("adat", ""));
            // amíg az ablak nyitva van, az Android elrakhatja a hívás adatait, és abba egy nagy mentés nem férne bele
            call.getData().remove("adat");
            Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE)
                .setType(call.getString("tipus", "application/json"))
                .putExtra(Intent.EXTRA_TITLE, call.getString("nev", "lovarda.json"));
            startActivityForResult(call, i, "mentve");
        } catch (IOException | ActivityNotFoundException e) {
            call.reject("A mentés nem sikerült: " + e.getMessage());
        }
    }

    @ActivityCallback
    private void mentve(PluginCall call, ActivityResult r) {
        File f = ideiglenes();
        Uri hova = r.getResultCode() == Activity.RESULT_OK && r.getData() != null ? r.getData().getData() : null;
        try {
            if (hova != null) masolat(f, hova);
            if (call != null) call.resolve(new JSObject().put("ok", hova != null));
        } catch (IOException | RuntimeException e) {
            if (call != null) call.reject("A mentés nem sikerült: " + e.getMessage());
        } finally {
            f.delete();
        }
    }

    /** Fénykép a galériába. Android 10 előtt ehhez külön engedély kellene, ott inkább megosztási ablak nyílik. */
    @PluginMethod
    public void kep(PluginCall call) {
        String nev = call.getString("nev", "lovarda.png"), tipus = call.getString("tipus", "image/png");
        try {
            File f = kuldeni(nev, call.getString("adat", ""));
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
                Uri u = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", f);
                Intent i = new Intent(Intent.ACTION_SEND).setType(tipus).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                i.setClipData(ClipData.newRawUri("", u));
                getActivity().startActivity(Intent.createChooser(i, null));
                call.resolve(new JSObject().put("ok", false));
                return;
            }
            ContentResolver c = getContext().getContentResolver();
            ContentValues q = new ContentValues();
            q.put(MediaStore.MediaColumns.DISPLAY_NAME, nev);
            q.put(MediaStore.MediaColumns.MIME_TYPE, tipus);
            q.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/Lovarda Tycoon");
            q.put(MediaStore.MediaColumns.IS_PENDING, 1);
            Uri u = c.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, q);
            if (u == null) throw new IOException("nincs galéria");
            try {
                masolat(f, u);
            } catch (IOException e) {
                c.delete(u, null, null);
                throw e;
            }
            q.clear();
            q.put(MediaStore.MediaColumns.IS_PENDING, 0);
            c.update(u, q, null, null);
            call.resolve(new JSObject().put("ok", true));
        } catch (IOException | RuntimeException e) {
            call.reject("A kép mentése nem sikerült: " + e.getMessage());
        }
    }

    /** Szöveg megosztása (a heti kihívás kódja). */
    @PluginMethod
    public void kuld(PluginCall call) {
        try {
            Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, call.getString("szoveg", ""));
            getActivity().startActivity(Intent.createChooser(i, null));
            call.resolve();
        } catch (RuntimeException e) {
            call.reject("A megosztás nem sikerült: " + e.getMessage());
        }
    }

    @PluginMethod
    public void masol(PluginCall call) {
        try {
            ClipboardManager c = (ClipboardManager) getContext().getSystemService(Context.CLIPBOARD_SERVICE);
            c.setPrimaryClip(ClipData.newPlainText("Lovarda Tycoon", call.getString("szoveg", "")));
            call.resolve();
        } catch (RuntimeException e) {
            call.reject("A másolás nem sikerült: " + e.getMessage());
        }
    }

    private File ideiglenes() {
        return new File(getContext().getCacheDir(), "mentes.tmp");
    }

    private File kuldeni(String nev, String adat) throws IOException {
        File d = new File(getContext().getCacheDir(), "kuldes");
        if (!d.isDirectory() && !d.mkdirs()) throw new IOException("nincs hely");
        File[] regi = d.listFiles();
        if (regi != null) for (File x : regi) x.delete();
        File f = new File(d, new File(nev).getName());
        ir(f, adat);
        return f;
    }

    private static void ir(File f, String base64) throws IOException {
        try (OutputStream o = new FileOutputStream(f)) {
            o.write(Base64.decode(base64, Base64.DEFAULT));
        }
    }

    private void masolat(File honnan, Uri hova) throws IOException {
        try (InputStream be = new FileInputStream(honnan); OutputStream ki = getContext().getContentResolver().openOutputStream(hova)) {
            if (ki == null) throw new IOException("nem írható");
            byte[] b = new byte[16384];
            for (int n; (n = be.read(b)) > 0; ) ki.write(b, 0, n);
        }
    }
}
