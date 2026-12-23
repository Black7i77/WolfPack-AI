"""In-memory upstream fixtures and real loopback HTTP tests. No paid requests."""
import http.client
import io
import json
import pathlib
import sys
import threading
import unittest
from unittest import mock

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / "relay"))
import server

TOKEN = "example_pairing_token_for_tests_only"
DATA = {"prompt": "make a star chart"}


class RelayTest(unittest.TestCase):
    def test_stream(self):
        def fixture(req, timeout):
            payload = json.loads(req.data)
            self.assertEqual(req.full_url, "https://api.openai.com/v1/responses")
            self.assertFalse(payload["store"])
            self.assertTrue(payload["stream"])
            return io.BytesIO(b'data: {"type":"response.output_text.delta","delta":"hello"}\n\n'
                              b'data: {"type":"response.output_text.delta","delta":" world"}\n\n'
                              b'data: {"type":"response.completed","response":{"status":"completed"}}\n\n')
        for role in ("alpha", "shadow", "hunter"):
            output = []
            server.generate(role, DATA, "fixture", "fake", lambda *e: output.append(e), fixture)
            self.assertEqual(output[-1][0], "done")
            self.assertEqual("".join(t for k, t in output), "hello world")
            self.assertEqual(output[0][0] == "chunk", role == "shadow")

    def test_partial_never_committed(self):
        def partial(req, timeout):
            return io.BytesIO(b'data: {"type":"response.output_text.delta","delta":"hi"}\n\n'
                              b'data: {"type":"response.incomplete"}\n\n')
        with self.assertRaises(server.RelayError):
            server.generate("alpha", DATA, "fixture", "fake", lambda *e: None, partial)

    def test_server_config(self):
        for token in ("", "sk-" + "x" * 50, "short"):
            with self.assertRaises(ValueError):
                server.make_server(0, token, "test", "mock", 3)

    def test_endpoints(self):
        with server.make_server(0, TOKEN, "fixture", "fake", 1) as svc:
            thread = threading.Thread(target=svc.serve_forever, daemon=True)
            thread.start()

            def call(token, data, role="alpha"):
                conn = http.client.HTTPConnection("127.0.0.1", svc.server_port, timeout=3)
                conn.request("POST", "/v1/pack", json.dumps({"role": role, "data": data}),
                             {"Authorization": "Bearer " + token, "Content-Type": "application/json"})
                res = conn.getresponse()
                status, reply = res.status, res.read()
                conn.close()
                return status, reply

            def stub(role, data, model, key, emit):
                emit("done", "Star map")

            try:
                with mock.patch.object(server, "generate", side_effect=stub) as generation:
                    self.assertEqual(call("incorrect", DATA)[0], 401)
                    self.assertEqual(call(TOKEN, DATA, "unknown")[0], 400)
                    self.assertEqual(call(TOKEN, DATA, "hunter")[0], 400)
                    self.assertEqual(call(TOKEN, {"prompt": "x" * 801})[0], 400)
                    code, reply = call(TOKEN, DATA)
                    self.assertEqual(code, 200)
                    self.assertEqual(json.loads(reply), {"type": "done", "text": "Star map"})
                    self.assertEqual(call(TOKEN, DATA)[0], 429)
                    self.assertEqual(generation.call_count, 1)
            finally:
                svc.shutdown()
                thread.join()


if __name__ == "__main__":
    unittest.main()
