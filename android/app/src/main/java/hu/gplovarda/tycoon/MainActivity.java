package hu.gplovarda.tycoon;

import android.os.Bundle;
import android.os.SystemClock;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebSettings;
import android.webkit.WebView;
import androidx.appcompat.app.AppCompatDelegate;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;

public class MainActivity extends BridgeActivity {

    static {
        // sötét rendszertéma, hogy az állapotsáv ikonjai a telefon beállításától függetlenül fehérek legyenek
        AppCompatDelegate.setDefaultNightMode(AppCompatDelegate.MODE_NIGHT_YES);
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(Lovarda.class);
        super.onCreate(savedInstanceState);
        if (getBridge() == null) return; // ezen a telefonon nincs webes megjelenítő, a Capacitor ezt kiírja
        // a rendszer nagy betűmérete csak mértékkel érvényes, különben a gombok feliratai nem férnének ki
        WebSettings s = getBridge().getWebView().getSettings();
        s.setTextZoom(Math.min(s.getTextZoom(), 115));
        // ha az Android kevés memória miatt leállítja a webes megjelenítőt, az app ne omoljon össze: újraindul, a mentés megvan
        long indult = SystemClock.elapsedRealtime();
        getBridge().addWebViewListener(new WebViewListener() {
            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                if (SystemClock.elapsedRealtime() - indult < 20000) return false; // induláskor ismétlődő hibánál ne pörögjön
                recreate();
                return true;
            }
        });
    }
}
