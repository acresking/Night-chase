package game.nightchase;
import android.app.Activity; import android.content.Context; import android.content.pm.ActivityInfo; import android.graphics.Color; import android.net.*; import android.net.wifi.WifiManager; import android.os.*; import android.view.*; import android.webkit.*; import java.io.*; import java.net.*; import org.json.JSONObject;
public final class Main extends Activity {
  private static final String HOST = "nightchase.game"; private WebView web; private Link link; private Blue blue; private WifiManager.MulticastLock wl;
  @Override protected void onCreate(Bundle b) {
    super.onCreate(b); getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); if (Build.VERSION.SDK_INT >= 28) { WindowManager.LayoutParams p = getWindow().getAttributes(); p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES; getWindow().setAttributes(p); }
    WifiManager wm = (WifiManager) getApplicationContext().getSystemService(Context.WIFI_SERVICE); wl = wm.createMulticastLock("nightchase"); wl.setReferenceCounted(false);
    link = new Link((t, id, d) -> runOnUiThread(() -> { if (web != null) web.evaluateJavascript("window.onLink&&onLink(" + JSONObject.quote(t) + "," + id + "," + JSONObject.quote(d) + ")", null); }), new Link.Bind() { public void tcp(Socket s) throws IOException { Network n = wifi(); if (n != null) n.bindSocket(s); } });
    blue = new Blue(this, link, (t, id, d) -> runOnUiThread(() -> { if (web != null) web.evaluateJavascript("window.onLink&&onLink(" + JSONObject.quote(t) + "," + id + "," + JSONObject.quote(d) + ")", null); }));
    web = new WebView(this); web.setBackgroundColor(Color.rgb(12, 11, 8)); web.setOverScrollMode(View.OVER_SCROLL_NEVER); web.setHapticFeedbackEnabled(false); web.setOnLongClickListener(v -> true); WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setTextZoom(100);
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { Uri u = r.getUrl(); String p = u.getPath(); try { if (!HOST.equals(u.getHost()) || p == null || p.contains("..")) throw new IOException(); p = p.equals("/") ? "index.html" : p.substring(1); return new WebResourceResponse(p.endsWith(".js") ? "text/javascript" : p.endsWith(".woff2") ? "font/woff2" : p.endsWith(".png") ? "image/png" : p.endsWith(".svg") ? "image/svg+xml" : "text/html", p.endsWith(".woff2") || p.endsWith(".png") ? null : "utf-8", getAssets().open("www/" + p)); } catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0])); } }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !HOST.equals(r.getUrl().getHost()); }
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
    });
    web.setWebChromeClient(new WebChromeClient()); web.addJavascriptInterface(new Bridge(), "Link"); web.addJavascriptInterface(new Screen(), "Phone"); try { Class.forName("game.nightchase.Games").getMethod("attach", Activity.class, WebView.class).invoke(null, this, web); } catch (ReflectiveOperationException | LinkageError e) { /* built without Google Play Games */ } setContentView(web); web.loadUrl("https://" + HOST + "/"); full();
  }
  private Network wifi() { ConnectivityManager c = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE); for (Network n : c.getAllNetworks()) { NetworkCapabilities k = c.getNetworkCapabilities(n); if (k != null && k.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)) return n; } return null; }
  public final class Bridge { // reachable from the game page only: nothing else is ever loaded
    @JavascriptInterface public void host() { wl.acquire(); link.host(); } @JavascriptInterface public void join() { wl.acquire(); link.join(); } @JavascriptInterface public void send(String s) { link.send(s); } @JavascriptInterface public void stop() { blue.quiet(); link.stop(); if (wl.isHeld()) wl.release(); }
    @JavascriptInterface public void blueHost() { runOnUiThread(() -> blue.start(Blue.HOST)); } @JavascriptInterface public void blueFind() { runOnUiThread(() -> blue.start(Blue.FIND)); } @JavascriptInterface public void bluePick(String a) { runOnUiThread(() -> blue.pick(a)); }
  }
  public final class Screen { @JavascriptInterface public void lock(boolean on) { runOnUiThread(() -> setRequestedOrientation(on ? ActivityInfo.SCREEN_ORIENTATION_LOCKED : ActivityInfo.SCREEN_ORIENTATION_FULL_USER)); } } // tilting to steer must not turn the picture
  @SuppressWarnings("deprecation") private void full() { getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION); }
  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) full(); }
  @Override public void onRequestPermissionsResult(int c, String[] p, int[] r) { if (c == Blue.ASK) blue.asked(r); }
  @Override protected void onActivityResult(int c, int r, android.content.Intent d) { if (c == Blue.ASK) blue.answered(r); else super.onActivityResult(c, r, d); }
  @Override protected void onPause() { web.evaluateJavascript("window.onHide&&onHide()", null); super.onPause(); web.onPause(); } @Override protected void onResume() { super.onResume(); web.onResume(); full(); }
  @Override protected void onDestroy() { blue.quiet(); link.stop(); if (wl.isHeld()) wl.release(); WebView w = web; web = null; w.destroy(); super.onDestroy(); }
  @SuppressWarnings("deprecation") @Override public void onBackPressed() { web.evaluateJavascript("!!(window.onBack&&onBack())", r -> { if (!"true".equals(r)) finish(); }); }
}
