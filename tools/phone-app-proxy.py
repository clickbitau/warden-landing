import http.server, urllib.request, os, sys
ROOT = '/home/claude/mweb'
UP = 'http://127.0.0.1:8080'
PFX = ('/api/', '/.well-known/', '/gateway-certificate', '/ws')

class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(s, *a): pass
    def _proxy(s):
        n = int(s.headers.get('Content-Length') or 0)
        body = s.rfile.read(n) if n else None
        hdr = {k: v for k, v in s.headers.items() if k.lower() not in ('host', 'content-length', 'connection')}
        req = urllib.request.Request(UP + s.path, data=body, headers=hdr, method=s.command)
        try:
            r = urllib.request.urlopen(req, timeout=20); code = r.status
        except urllib.error.HTTPError as e:
            r = e; code = e.code
        data = r.read()
        s.send_response(code)
        for k, v in r.headers.items():
            if k.lower() not in ('transfer-encoding', 'connection', 'content-length'): s.send_header(k, v)
        s.send_header('Content-Length', str(len(data))); s.end_headers(); s.wfile.write(data)
    def do_GET(s):
        if s.path.startswith(PFX): return s._proxy()
        p = s.path.split('?')[0]
        if not os.path.exists(ROOT + p) or p == '/': s.path = '/index.html'
        return super().do_GET()
    do_POST = do_PUT = do_DELETE = do_PATCH = _proxy

http.server.ThreadingHTTPServer(('127.0.0.1', 8090), H).serve_forever()
