package game.nightchase;
import android.app.*; import android.content.Context; import android.os.Build;
/** Talks to the phone's game mode (Android 12 and up; older phones need nothing). */
final class Play {
  private static GameManager gm(Context c) { return (GameManager) c.getSystemService(Context.GAME_SERVICE); }
  static boolean saver(Context c) { if (Build.VERSION.SDK_INT < 31) return false; GameManager g = gm(c); return g != null && g.getGameMode() == GameManager.GAME_MODE_BATTERY; }
  /** 0 loading (the phone may raise its speed for it), 1 menu, 2 driving */
  static void state(Context c, int s) { if (Build.VERSION.SDK_INT < 33) return; GameManager g = gm(c); if (g != null) try { g.setGameState(new GameState(s == 0, s == 0 ? GameState.MODE_NONE : s == 1 ? GameState.MODE_CONTENT : GameState.MODE_GAMEPLAY_UNINTERRUPTIBLE)); } catch (RuntimeException e) { /* only a hint */ } }
}
