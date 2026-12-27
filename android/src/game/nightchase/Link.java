package game.nightchase;
import java.io.*; import java.net.*; import java.nio.charset.StandardCharsets; import java.util.*; import java.util.concurrent.*;
/** Two to four phones on one Wi-Fi or hotspot: the host calls out over UDP, the others answer with TCP. Lines of text, nothing leaves the local network. */
public final class Link {
  public interface Out { void on(String type, int id, String data); }
  public interface Bind { void tcp(Socket s) throws IOException; }
  static final int PORT = 47653, MAX = 4096, GUESTS = 3; static final String HELLO = "NIGHTCHASE1 ";
  private interface Job { void go() throws Exception; }
  private static final class Peer { Socket s; BlockingQueue<String> q = new LinkedBlockingQueue<>(64); }
  private final Out out; private final Bind bind; private int gen; private final List<Closeable> open = new ArrayList<>(); private final Map<Integer, Peer> peers = new HashMap<>();
  public Link(Out out, Bind bind) { this.out = out; this.bind = bind; }
  private synchronized boolean live(int g) { return g == gen; }
  private synchronized boolean keep(int g, Closeable c) { if (g != gen) { shut(c); return false; } open.add(c); return true; }
  private static void shut(Closeable c) { try { c.close(); } catch (IOException e) { } }
  public synchronized void stop() { gen++; for (Closeable c : open) shut(c); open.clear(); for (Peer p : peers.values()) shut(p.s); peers.clear(); }
  private synchronized int begin() { stop(); return gen; }
  public synchronized void send(String s) { if (s.length() < MAX && s.indexOf('\n') < 0) for (Peer p : peers.values()) p.q.offer(s); } // a full queue drops old news, never blocks the game
  private static void run(Job j, Runnable end) { Thread t = new Thread(() -> { try { j.go(); } catch (Exception e) { } finally { end.run(); } }, "link"); t.setDaemon(true); t.start(); }
  private void fail(int g) { synchronized (this) { if (g != gen) return; stop(); } out.on("close", 0, ""); }
  static List<InetAddress> targets() throws SocketException { List<InetAddress> l = new ArrayList<>(); for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces())) { try { if (!n.isUp() || n.isLoopback()) continue; } catch (SocketException e) { continue; } for (InterfaceAddress a : n.getInterfaceAddresses()) if (a.getBroadcast() != null) l.add(a.getBroadcast()); } return l; }
  static boolean near(InetAddress a) { return a.isSiteLocalAddress() || a.isLinkLocalAddress() || a.isLoopbackAddress(); }
  public void host() {
    final int g = begin();
    run(() -> {
      ServerSocket ss = new ServerSocket(0, 4); if (!keep(g, ss)) return; DatagramSocket u = new DatagramSocket(); u.setBroadcast(true); if (!keep(g, u)) return; byte[] m = (HELLO + ss.getLocalPort()).getBytes(StandardCharsets.US_ASCII);
      run(() -> { while (live(g)) { boolean room; synchronized (this) { room = peers.size() < GUESTS; } if (room) { List<InetAddress> t = targets(); t.add(InetAddress.getByName("255.255.255.255")); t.add(InetAddress.getLoopbackAddress()); for (InetAddress a : t) try { u.send(new DatagramPacket(m, m.length, a, PORT)); } catch (IOException e) { if (u.isClosed()) return; } } Thread.sleep(400); } }, () -> { });
      while (live(g)) { Socket s = ss.accept(); int id = 0; Peer p = new Peer(); p.s = s; synchronized (this) { if (g == gen && near(s.getInetAddress())) for (int i = GUESTS; i > 0; i--) if (!peers.containsKey(i)) id = i; if (id > 0) { p.q.offer("{\"id\":" + id + "}"); peers.put(id, p); } } if (id == 0) { shut(s); continue; } final int me = id; run(() -> talk(g, me, p), () -> { boolean was; synchronized (this) { was = g == gen && peers.remove(me, p); } shut(s); if (was) out.on("close", me, ""); }); }
    }, () -> fail(g));
  }
  public void join() {
    final int g = begin();
    run(() -> {
      DatagramSocket u = new DatagramSocket(null); u.setReuseAddress(true); u.bind(new InetSocketAddress(PORT)); if (!keep(g, u)) return; u.setSoTimeout(20000); byte[] b = new byte[64];
      while (live(g)) { DatagramPacket d = new DatagramPacket(b, b.length); u.receive(d); String t = new String(b, 0, d.getLength(), StandardCharsets.US_ASCII); if (!t.startsWith(HELLO) || !near(d.getAddress())) continue; int port; try { port = Integer.parseInt(t.substring(HELLO.length())); } catch (NumberFormatException e) { continue; } if (port < 1024 || port > 65535) continue;
        InetSocketAddress to = new InetSocketAddress(d.getAddress(), port); Socket s = new Socket(); try { if (!d.getAddress().isLoopbackAddress()) bind.tcp(s); s.connect(to, 2500); } catch (IOException e) { shut(s); s = new Socket(); try { s.connect(to, 2500); } catch (IOException e2) { shut(s); continue; } }
        shut(u); Peer p = new Peer(); p.s = s; synchronized (this) { if (g != gen) { shut(s); return; } peers.put(0, p); } talk(g, 0, p); return; }
    }, () -> fail(g));
  }
  private void talk(int g, int id, Peer p) throws Exception {
    Socket s = p.s; s.setTcpNoDelay(true); s.setSoTimeout(6000);
    run(() -> { Writer w = new OutputStreamWriter(new BufferedOutputStream(s.getOutputStream()), StandardCharsets.UTF_8); while (live(g) && !s.isClosed()) { String m = p.q.poll(1, TimeUnit.SECONDS); w.write(m == null ? "" : m); w.write('\n'); w.flush(); } }, () -> shut(s)); // an empty line says "still here"
    if (live(g)) out.on("open", id, ""); Reader r = new BufferedReader(new InputStreamReader(s.getInputStream(), StandardCharsets.UTF_8)); StringBuilder b = new StringBuilder(); int c; while ((c = r.read()) >= 0) { if (c != '\n') { if (b.length() >= MAX) return; b.append((char) c); continue; } if (b.length() > 0 && live(g)) out.on("data", id, b.toString()); b.setLength(0); }
  }
}
