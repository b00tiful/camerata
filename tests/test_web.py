import http.client
import json
import threading
import unittest
from unittest.mock import Mock
from urllib.parse import parse_qs, urlsplit

import camerata_web


class LocalWeb(unittest.TestCase):
    def setUp(self):
        self.snapshot = Mock(return_value={"rooms": [{"agents": [
            {"handle": "private", "note": "private", "state": "working"}]}]})
        self.server, url = camerata_web.make_server(b'demo', self.snapshot, 10)
        self.auth = 'Bearer ' + parse_qs(urlsplit(url).fragment)['hall'][0]
        threading.Thread(target=self.server.serve_forever, daemon=True).start()
        self.addCleanup(self.server.server_close)
        self.addCleanup(self.server.shutdown)

    def get(self, path, **headers):
        conn = http.client.HTTPConnection(*self.server.server_address, timeout=3)
        try:
            conn.request("GET", path, headers=headers)
            res = conn.getresponse()
            self.assertEqual(res.getheader('Cache-Control'), 'no-store')
            return res.status, res.read()
        finally:
            conn.close()

    def test_only_local_team_with_session_link(self):
        self.assertEqual(self.get('/'), (200, b'demo'))
        self.assertEqual(self.get('/launch.py')[0], 404)
        self.assertEqual(self.get('/team')[0], 403)
        self.assertEqual(self.get('/team', Authorization='Bearer fake')[0], 403)
        self.assertEqual(self.get('/team', Authorization=self.auth, Host='other.example')[0], 403)
        self.snapshot.assert_not_called()
        for _ in range(2):
            code, body = self.get('/team', Authorization=self.auth)
            self.assertEqual(code, 200)
            self.assertEqual(json.loads(body)['rooms'][0]['agents'], [{'state': 'working'}])
        self.snapshot.assert_called_once()
