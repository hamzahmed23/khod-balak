package app.khodbalak;
import android.app.Activity;
import android.content.Intent;
import android.graphics.Bitmap;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
public class MainActivity extends Activity {
  static final String HOST = "your-app.example";
  static final String ROOT = "https://" + HOST + "/";
  static final String ACCESS = ROOT;   // capability value injected at build time, never logged
  static final String LOCAL = "file:///android_asset/www/index.html";
  WebView w;
  boolean inApp = false, fellBack = false;
  static boolean isHost(Uri u) { return "https".equals(u.getScheme()) && HOST.equals(u.getHost()) && u.getPort() == -1; }
  static boolean isLocal(Uri u) { return u.toString().startsWith("file:///android_asset/www/"); }
  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    WebView.setWebContentsDebuggingEnabled(false);
    w = new WebView(this);
    WebSettings s = w.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(false);
    s.setAllowFileAccess(false);
    s.setAllowFileAccessFromFileURLs(false);
    s.setAllowUniversalAccessFromFileURLs(false);
    s.setAllowContentAccess(false);
    s.setGeolocationEnabled(false);
    s.setSavePassword(false);
    s.setSaveFormData(false);
    s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
    CookieManager cm = CookieManager.getInstance();
    cm.setAcceptCookie(true);
    cm.setAcceptThirdPartyCookies(w, false);
    w.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        if (isHost(u) || isLocal(u)) return false;
        if ("https".equals(u.getScheme())) { try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) {} }
        return true;
      }
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        if (isHost(u) || isLocal(u) || "data".equals(u.getScheme())) return null;
        return new WebResourceResponse("text/plain", "utf-8", 403, "Blocked", null, new java.io.ByteArrayInputStream(new byte[0]));
      }
      @Override public void onPageFinished(WebView v, String url) {
        Uri u = Uri.parse(url);
        if (isHost(u) && !inApp && u.getPath() != null && u.getPath().startsWith("/site")) {
          inApp = true; v.loadUrl(ROOT);
        } else if (isHost(u) && "/".equals(u.getPath())) {
          v.clearHistory();
        }
      }
      @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
        if (r.isForMainFrame() && !fellBack && !isLocal(r.getUrl())) { fellBack = true; v.loadUrl(LOCAL); }
      }
      @Override public void onReceivedHttpError(WebView v, WebResourceRequest r, WebResourceResponse e) {
        if (r.isForMainFrame() && !fellBack && isHost(r.getUrl()) && e.getStatusCode() >= 400) { fellBack = true; v.loadUrl(LOCAL); }
      }
    });
    setContentView(w);
    w.loadUrl(ACCESS);
  }
  @Override public void onBackPressed() { if (w.canGoBack()) w.goBack(); else super.onBackPressed(); }
}
