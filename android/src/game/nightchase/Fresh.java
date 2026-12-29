package game.nightchase;
import android.app.*; import android.content.*; import android.content.pm.*; import android.net.Uri; import android.os.*; import android.provider.Settings; import java.io.*; import java.net.*; import java.security.MessageDigest; import org.json.JSONObject;
/** A new version from the game's own page on GitHub. Android itself checks the signature and asks before it installs. */
final class Fresh {
  static final String FROM = "https://raw.githubusercontent.com/acresking/Night-chase/main/"; interface Say { void to(String k, String d); }
  private final Activity a; private final Say say; private volatile boolean busy; private JSONObject is;
  Fresh(Activity a, Say say) { this.a = a; this.say = say; }
  boolean can() { try { String p = a.getPackageManager().getInstallerPackageName(a.getPackageName()); return !"com.android.vending".equals(p); } catch (RuntimeException e) { return true; } } // from the shop: the shop updates it
  private static HttpURLConnection open(String f) throws IOException { HttpURLConnection c = (HttpURLConnection) new URL(FROM + f).openConnection(); c.setConnectTimeout(9000); c.setReadTimeout(15000); c.setUseCaches(false); if (c.getResponseCode() != 200) { c.disconnect(); throw new IOException(); } return c; }
  void run(boolean get) { if (busy || !can()) return; if (get && !a.getPackageManager().canRequestPackageInstalls()) { say.to("ask", ""); try { a.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + a.getPackageName()))); } catch (ActivityNotFoundException e) { say.to("fail", ""); } return; } busy = true; new Thread(() -> { try { if (get) install(); else look(); } catch (Exception e) { say.to("fail", ""); } finally { busy = false; } }, "fresh").start(); }
  private void look() throws Exception {
    HttpURLConnection c = open("version.json"); ByteArrayOutputStream o = new ByteArrayOutputStream(); try (InputStream i = c.getInputStream()) { byte[] b = new byte[4096]; for (int n; (n = i.read(b)) > 0 && o.size() < 65536; ) o.write(b, 0, n); } finally { c.disconnect(); }
    JSONObject j = new JSONObject(o.toString("UTF-8")), m = j.getJSONObject("android"); int mine = a.getPackageManager().getPackageInfo(a.getPackageName(), 0).versionCode; if (m.getInt("code") > mine && Build.VERSION.SDK_INT >= m.optInt("min", 26)) { is = m; say.to("new", new JSONObject().put("v", j.getString("v")).toString()); } else say.to("none", "");
  }
  private void install() throws Exception {
    if (is == null) look(); if (is == null) return; String file = is.getString("file"); if (!file.matches("[\\w.-]+\\.apk")) throw new IOException(); HttpURLConnection c = open(file); int all = Math.max(1, is.getInt("size")), got = 0, was = -1; MessageDigest d = MessageDigest.getInstance("SHA-256");
    PackageInstaller pi = a.getPackageManager().getPackageInstaller(); PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL); p.setAppPackageName(a.getPackageName()); int id = pi.createSession(p);
    try (PackageInstaller.Session s = pi.openSession(id)) {
      try (InputStream i = c.getInputStream(); OutputStream o = s.openWrite("game", 0, all)) { byte[] b = new byte[16384]; for (int n; (n = i.read(b)) > 0; ) { o.write(b, 0, n); d.update(b, 0, n); got += n; if (got > all) throw new IOException(); int k = got * 100 / all; if (k / 5 != was) { was = k / 5; say.to("load", "" + k); } } s.fsync(o); } finally { c.disconnect(); }
      StringBuilder h = new StringBuilder(); for (byte x : d.digest()) h.append(String.format("%02x", x)); if (got != all || !h.toString().equals(is.getString("sha256"))) throw new IOException();
      String k = java.util.UUID.randomUUID().toString(); a.getSharedPreferences("fresh", 0).edit().putString("k", k).commit(); Intent t = new Intent(a, Main.class).setAction("fresh").putExtra("k", k); s.commit(PendingIntent.getActivity(a, 7, t, PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0)).getIntentSender());
    } catch (Exception e) { try { pi.abandonSession(id); } catch (RuntimeException q) { } throw e; }
  }
  @SuppressWarnings("deprecation") void heard(Intent t) { // the installer answers: first it wants the player to agree
    if (t == null || !"fresh".equals(t.getAction())) return; String w = a.getSharedPreferences("fresh", 0).getString("k", ""); if (w.isEmpty() || !w.equals(t.getStringExtra("k"))) return; /* another app may call this screen too: only the installer knows the word */ int k = t.getIntExtra(PackageInstaller.EXTRA_STATUS, 99); if (k == PackageInstaller.STATUS_PENDING_USER_ACTION) { Intent q = t.getParcelableExtra(Intent.EXTRA_INTENT); if (q != null) try { q.setFlags(q.getFlags() & ~(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION | Intent.FLAG_GRANT_PREFIX_URI_PERMISSION)); a.startActivity(q); } catch (RuntimeException e) { say.to("fail", ""); } } else if (k == PackageInstaller.STATUS_FAILURE_ABORTED) say.to("stop", ""); else if (k != PackageInstaller.STATUS_SUCCESS && k != 99) say.to("fail", "");
  }
}
