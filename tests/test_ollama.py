import unittest, io, sys, pathlib, json
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]/"relay"))
import server
class Local(unittest.TestCase):
 def test_roles(self):
  def reply(req,timeout):
   self.assertEqual(req.full_url,"http://127.0.0.1:11434/api/generate")
   self.assertFalse(req.has_header("Authorization"))
   return io.BytesIO(json.dumps({"done":True,"response":"example"}).encode())
  for role in ("alpha","shadow","hunter"):
   events=[]
   server.generate(role,{"prompt":"example"},"model","local:ollama",lambda *x:events.append(x),reply)
   self.assertEqual(events[-1][0],"done")
   self.assertEqual(''.join(x[1] for x in events),"example")
