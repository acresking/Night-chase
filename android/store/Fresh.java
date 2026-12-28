package game.nightchase;
import android.app.Activity; import android.content.Intent;
/** The version for Google Play: the shop updates the game, so this one never downloads or installs anything. */
final class Fresh { interface Say { void to(String k, String d); } Fresh(Activity a, Say say) { } boolean can() { return false; } void run(boolean get) { } void heard(Intent t) { } }
