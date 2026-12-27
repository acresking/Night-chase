package game.nightchase;
import android.app.Activity; import android.webkit.*; import com.google.android.gms.games.*; import java.io.InputStream; import java.util.*;
/** Google Play Games: signs in by itself when the game opens and passes the achievements on. Built in only when play-games.properties holds an app id. */
public final class Games {
  private final Activity a; private final Properties ids = new Properties(); private final Set<String> wait = new LinkedHashSet<>(); private boolean in;
  private Games(Activity a) { this.a = a; try (InputStream s = a.getAssets().open("play-games.properties")) { ids.load(s); } catch (Exception ignored) { } }
  /** called by Main through reflection */
  public static void attach(Activity a, WebView w) { PlayGamesSdk.initialize(a.getApplicationContext()); Games g = new Games(a); w.addJavascriptInterface(g, "Games"); g.check(false); }
  private void check(boolean show) { PlayGames.getGamesSignInClient(a).isAuthenticated().addOnCompleteListener(a, t -> { in = t.isSuccessful() && t.getResult().isAuthenticated(); if (in) flush(); if (show) { if (in) open(); else PlayGames.getGamesSignInClient(a).signIn().addOnCompleteListener(a, r -> { in = r.isSuccessful() && r.getResult().isAuthenticated(); if (in) { flush(); open(); } }); } }); }
  private void flush() { AchievementsClient c = PlayGames.getAchievementsClient(a); for (String k : wait) { String id = ids.getProperty(k, "").trim(); if (!id.isEmpty()) c.unlock(id); } wait.clear(); }
  private void open() { PlayGames.getAchievementsClient(a).getAchievementsIntent().addOnSuccessListener(a, i -> a.startActivityForResult(i, 9003)); }
  /** one or more keys from tasks.js, with commas between them; repeating one that is already unlocked does no harm */
  @JavascriptInterface public void unlock(String keys) { a.runOnUiThread(() -> { wait.addAll(Arrays.asList(keys.split(","))); if (in) flush(); }); }
  @JavascriptInterface public void show() { a.runOnUiThread(() -> check(true)); }
}
