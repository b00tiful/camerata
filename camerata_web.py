"""Local browser and Chromium app-window launchers. No general file or CLI access."""
import json
import os
import secrets
import shutil
import subprocess
import sys
import threading
import time
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


def browser():
    names = ['microsoft-edge', 'google-chrome', 'chromium', 'chromium-browser', 'brave-browser']
    paths = []
    if sys.platform == 'darwin':
        for root in [Path('/Applications'), Path.home() / 'Applications']:
            for name in ['Google Chrome', 'Microsoft Edge', 'Brave Browser', 'Chromium']:
                paths.append(root / (name + '.app') / 'Contents/MacOS' / name)
    elif os.name == 'nt':
        for key in ['PROGRAMFILES', 'PROGRAMFILES(X86)', 'LOCALAPPDATA']:
            if os.getenv(key):
                for exe in ['Microsoft/Edge/Application/msedge.exe', 'Google/Chrome/Application/chrome.exe']:
                    paths.append(Path(os.environ[key]) / exe)
    return next((str(p) for p in paths if p.is_file()), None) or next(
        (exe for name in names if (exe := shutil.which(name))), None)


def make_server(html, snapshot, interval, port=0):
    token = secrets.token_urlsafe(32)
    lock = threading.Lock()
    cached, expires = None, 0

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def reply(self, status, body=b'', kind='text/plain'):
            self.send_response(status)
            self.send_header('Content-Type', kind + '; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.send_header('Cache-Control', 'no-store')
            self.send_header('Referrer-Policy', 'no-referrer')
            self.send_header('X-Content-Type-Options', 'nosniff')
            self.send_header('Content-Security-Policy', "default-src 'none'; script-src 'unsafe-inline'; "
                             "style-src 'unsafe-inline'; font-src data:; img-src data: blob:; "
                             "connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
            self.end_headers()
            self.wfile.write(body)

        def do_GET(self):
            nonlocal cached, expires
            if self.headers.get('Host') != host:
                return self.reply(403)
            if self.path == '/':
                return self.reply(200, html, 'text/html')
            if self.path != '/team':
                return self.reply(404)
            auth = self.headers.get('Authorization', '').encode('latin1')
            if not secrets.compare_digest(auth, b'Bearer ' + token.encode()):
                return self.reply(403)
            with lock:
                if time.monotonic() >= expires:
                    data = snapshot()
                    for room in data.get('rooms', []):
                        for agent in room['agents']:
                            agent.pop('handle', None)
                            agent.pop('note', None)
                    cached = json.dumps(data).encode()
                    expires = time.monotonic() + interval
                body = cached
            self.reply(200, body, 'application/json')

    try:
        server = ThreadingHTTPServer(('127.0.0.1', port), Handler)
    except OSError:
        if not port:
            raise
        server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
        print('Основной порт занят. У временного адреса будет своё хранилище настроек.')
    host = '127.0.0.1:' + str(server.server_port)
    return server, f'http://{host}/#hall={token}&interval={interval}'


def launch(path, snapshot, interval, window, demo):
    server = None
    if demo:
        url = path.as_uri()
    else:
        server, url = make_server(path.read_bytes(), snapshot, interval, 47653)
    try:
        exe = browser() if window else None
        if window and not exe:
            print('Chrome, Edge или Chromium не найден. Открываю вкладку браузера.')
        if exe:
            subprocess.Popen([exe, '--app=' + url], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        elif not webbrowser.open(url):
            print('Открой локальную ссылку в браузере. Не передавай её другим людям.\n' + url)
        if server:
            print('Камерата запущена. Для остановки нажми Ctrl+C.')
            server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        if server:
            server.server_close()
