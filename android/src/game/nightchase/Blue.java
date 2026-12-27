package game.nightchase;
import android.Manifest; import android.app.Activity; import android.bluetooth.*; import android.content.*; import android.content.pm.PackageManager; import android.location.LocationManager; import android.os.Build; import java.io.*; import java.util.*; import org.json.*;
/** The race over Bluetooth: no Wi-Fi, no internet, no pairing. The host is visible for five minutes, the others pick its name from a list. */
@SuppressWarnings("MissingPermission") final class Blue {
  static final int HOST = 1, FIND = 2, ASK = 71; private static final String ID = "6d1f2c80-4e63-4a7b-9b0e-5d2f4c51a7e";
  private final Activity a; private final Link link; private final Link.Out out; private final BluetoothAdapter ad; private final Map<String, BluetoothDevice> seen = new LinkedHashMap<>(); private BroadcastReceiver rec; private int want; private boolean asking;
  Blue(Activity a, Link link, Link.Out out) { this.a = a; this.link = link; this.out = out; BluetoothManager m = (BluetoothManager) a.getSystemService(Context.BLUETOOTH_SERVICE); ad = m == null ? null : m.getAdapter(); }
  private static UUID uuid(int slot) { return UUID.fromString(ID + slot); }
  private void tell(String s) { out.on("blue", 0, s); }
  private String[] needs() { return Build.VERSION.SDK_INT < 31 ? want == HOST ? new String[0] : new String[] { Manifest.permission.ACCESS_COARSE_LOCATION, Manifest.permission.ACCESS_FINE_LOCATION } : want == HOST ? new String[] { Manifest.permission.BLUETOOTH_CONNECT, Manifest.permission.BLUETOOTH_ADVERTISE } : new String[] { Manifest.permission.BLUETOOTH_CONNECT, Manifest.permission.BLUETOOTH_SCAN }; }
  void start(int w) {
    quiet(); link.stop(); want = w; if (ad == null) { tell("none"); return; }
    List<String> l = new ArrayList<>(); for (String p : needs()) if (a.checkSelfPermission(p) != PackageManager.PERMISSION_GRANTED) l.add(p); if (!l.isEmpty()) { asking = true; a.requestPermissions(l.toArray(new String[0]), ASK); return; } ready();
  }
  void asked(int[] r) { if (!asking || want == 0) return; asking = false; boolean ok = r.length > 0; for (int v : r) ok &= v == PackageManager.PERMISSION_GRANTED; if (ok) ready(); else { want = 0; tell("denied"); } }
  private void ready() {
    try { if (want == HOST) a.startActivityForResult(new Intent(BluetoothAdapter.ACTION_REQUEST_DISCOVERABLE).putExtra(BluetoothAdapter.EXTRA_DISCOVERABLE_DURATION, 300), ASK); else if (!ad.isEnabled()) a.startActivityForResult(new Intent(BluetoothAdapter.ACTION_REQUEST_ENABLE), ASK); else find(); }
    catch (ActivityNotFoundException | SecurityException e) { want = 0; tell("denied"); }
  }
  void answered(int r) { if (want == 0) return; if (r == Activity.RESULT_CANCELED) { want = 0; tell("off"); } else if (want == HOST) { want = 0; link.host(new Doors()); tell("wait"); } else find(); }
  void quiet() { want = 0; asking = false; if (rec != null) { a.unregisterReceiver(rec); rec = null; } try { if (ad != null) ad.cancelDiscovery(); } catch (SecurityException e) { } }
  private static boolean phone(BluetoothDevice d) { if (d.getType() == BluetoothDevice.DEVICE_TYPE_LE) return false; BluetoothClass c = d.getBluetoothClass(); int m = c == null ? BluetoothClass.Device.Major.UNCATEGORIZED : c.getMajorDeviceClass(); return m == BluetoothClass.Device.Major.PHONE || m == BluetoothClass.Device.Major.COMPUTER || m == BluetoothClass.Device.Major.UNCATEGORIZED || m == BluetoothClass.Device.Major.MISC; }
  private void add(BluetoothDevice d) { if (d != null && phone(d) && d.getName() != null) seen.put(d.getAddress(), d); }
  private void list() { JSONArray l = new JSONArray(); try { for (BluetoothDevice d : seen.values()) l.put(new JSONObject().put("a", d.getAddress()).put("n", d.getName())); } catch (JSONException e) { return; } out.on("near", 0, l.toString()); }
  private void find() {
    if (Build.VERSION.SDK_INT >= 28 && Build.VERSION.SDK_INT < 31 && !((LocationManager) a.getSystemService(Context.LOCATION_SERVICE)).isLocationEnabled()) { want = 0; tell("place"); return; } // older Android finds nothing while location is off
    seen.clear(); rec = new BroadcastReceiver() { @Override public void onReceive(Context c, Intent i) { if (rec != this) return; try { if (BluetoothAdapter.ACTION_DISCOVERY_FINISHED.equals(i.getAction())) { tell("done"); return; } BluetoothDevice d = i.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE); int n = seen.size(); add(d); if (seen.size() != n) list(); } catch (SecurityException e) { tell("denied"); } } };
    IntentFilter f = new IntentFilter(BluetoothDevice.ACTION_FOUND); f.addAction(BluetoothDevice.ACTION_NAME_CHANGED); f.addAction(BluetoothAdapter.ACTION_DISCOVERY_FINISHED); if (Build.VERSION.SDK_INT >= 33) a.registerReceiver(rec, f, Context.RECEIVER_EXPORTED); else a.registerReceiver(rec, f);
    try { for (BluetoothDevice d : ad.getBondedDevices()) add(d); if (!ad.startDiscovery()) { quiet(); tell("off"); return; } tell("find"); list(); } catch (SecurityException e) { quiet(); tell("denied"); }
  }
  void pick(String address) { BluetoothDevice d = seen.get(address); if (d == null) return; quiet(); link.join(new Call(d)); }
  private static final class Line implements Link.Pipe { final BluetoothSocket s; Line(BluetoothSocket s) { this.s = s; } public InputStream in() throws IOException { return s.getInputStream(); } public OutputStream out() throws IOException { return s.getOutputStream(); } public void close() throws IOException { s.close(); } }
  /** the host: a separate service for each guest, open only while that place is free */
  private final class Doors implements Link.Gate {
    private final Set<Closeable> open = new HashSet<>(); private boolean shut;
    public Link.Pipe take(int slot) throws IOException { BluetoothServerSocket ss = ad.listenUsingInsecureRfcommWithServiceRecord("Night Chase " + slot, uuid(slot)); synchronized (this) { if (shut) { ss.close(); throw new IOException(); } open.add(ss); } try { return new Line(ss.accept()); } finally { synchronized (this) { open.remove(ss); } ss.close(); } }
    public synchronized void close() throws IOException { shut = true; for (Closeable c : open) c.close(); open.clear(); }
  }
  /** a guest: tries the places one after the other, twice, because a first call over Bluetooth sometimes fails */
  private static final class Call implements Link.Gate {
    private final BluetoothDevice d; private BluetoothSocket s; private boolean shut; Call(BluetoothDevice d) { this.d = d; }
    public Link.Pipe take(int none) throws IOException {
      for (int i = 0; i < 6; i++) { BluetoothSocket t = d.createInsecureRfcommSocketToServiceRecord(uuid(i % 3 + 1)); synchronized (this) { if (shut) { t.close(); throw new IOException(); } s = t; } try { t.connect(); return new Line(t); } catch (IOException e) { t.close(); } } throw new IOException();
    }
    public synchronized void close() throws IOException { shut = true; if (s != null) s.close(); }
  }
}
