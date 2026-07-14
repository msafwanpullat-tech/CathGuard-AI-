import http.server
import socketserver
import os
import sys

PORT = 8080
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

# Allow port reuse
socketserver.TCPServer.allow_reuse_address = True

try:
    with socketserver.TCPServer(("", PORT), Handler) as httpd:
        print(f"Serving CathGuard AI+ Portal at http://localhost:{PORT}", flush=True)
        httpd.serve_forever()
except KeyboardInterrupt:
    print("\nServer stopped.", flush=True)
    sys.exit(0)
except Exception as e:
    print(f"Error: {e}", flush=True)
    sys.exit(1)
