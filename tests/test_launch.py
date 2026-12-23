import json
import tempfile
from pathlib import Path
from unittest import TestCase
from unittest.mock import patch
from launch import parse_snapshot, snapshot


class SnapshotTests(TestCase):
    def test_minimal_payload(self):
        agent = {"paneKey": "pane-1", "state": "working", "agent": "codex",
                 "title": "[look:111120] A", "lastReply": "private", "lastPrompt": "private",
                 "stateStartedAt": 1768888099684, "task": {"title": "Task", "text": "private"}}
        row = {"worktreeId": "W", "displayName": "example", "agents": [agent]}
        data = parse_snapshot({"result": {"worktrees": [row], "truncated": True}})
        self.assertIn("warning", data)
        self.assertNotIn("private", str(data))
        self.assertEqual(data["rooms"][0]["agents"][0]["sessionId"], "pane-1")
        self.assertEqual(data["rooms"][0]["agents"][0]["stateStartedAt"], 1768888099684)
        self.assertEqual(data["rooms"][0]["agents"][0]["task"], {"title": "Task"})
        self.assertEqual(data["rooms"][0]["name"], "example")

    def test_project_keeps_its_key(self):
        # Another checkout may become the main one, the project and its settings stay.
        def room(main):
            rows = [{"worktreeId": "W" + str(i), "repoId": "R", "repo": "alpha", "branch": "refs/heads/b" + str(i),
                     "isMainWorktree": i == main, "agents": []} for i in range(2)]
            rows.append({"worktreeId": "F", "repoId": "R", "workspaceKind": "folder", "displayName": "notes"})
            rows.append({"worktreeId": "S", "repoId": "R", "hostId": "ssh:box", "repo": "alpha"})
            return [r["id"] for r in parse_snapshot({"worktrees": rows})["rooms"]], rows
        first, rows = room(0)
        self.assertEqual(first, ["repo:local:R", "F", "repo:ssh:box:R"])
        self.assertEqual(room(1)[0], first)
        self.assertEqual(parse_snapshot({"worktrees": rows})["rooms"][0]["members"], ["W0", "W1"])

    def test_error(self):
        self.assertIn("error", parse_snapshot({"ok": False, "error": {"code": "offline"}}))
        with self.assertRaises(ValueError):
            parse_snapshot({"ok": True, "result": {}})
        self.assertEqual(parse_snapshot({"result": {"rows": []}}), {"rooms": []})

    @patch("launch.subprocess.run")
    def test_cli(self, run):
        run.return_value.stdout = '{"ok":true,"result":{"rows":[]}}'
        self.assertEqual(snapshot(), {"rooms": []})
        self.assertEqual(run.call_args.args[0][1:], ["worktree","ps","--limit","500","--json"])
        run.assert_called_once()

    
    def test_new_cli_parent_and_status(self):
        from launch import Signals
        src = Signals()
        row = {"worktreeId": "w", "agents": [
            {"paneKey": "lead", "orcaSessionId": "root", "agentType": "codex", "state": "working",
             "conversationName": "Ship", "prompt": "not-for-ui", "lastAssistantMessage": "private"},
            {"paneKey": "a", "parentPaneKey": "lead", "orcaSessionId": "A", "state": "working",
             "agentType": "claude", "programStatus": {"message": "Testing"}, "toolName": "Bash",
             "taskTitle": "Render", "mainAgent": {"outcome": "failure", "stateStartedAt": 10}},
            {"paneKey": "b", "parentPaneKey": "lead", "orcaSessionId": "B", "state": "done"}]}
        raw = {"worktrees": [row]}
        data = parse_snapshot(raw, src)
        self.assertNotIn("private", str(data))
        self.assertNotIn("not-for-ui", str(data))
        lead, aide, _ = data["rooms"][0]["agents"]
        self.assertEqual(lead["role"], "lead")
        self.assertEqual(aide["parentId"], "root")
        self.assertNotIn("parentId", lead)
        self.assertEqual(lead["title"], "Ship")
        self.assertEqual(aide["role"], "aide")
        self.assertEqual(aide["title"], "Render")
        self.assertEqual(aide["note"], "Testing")
        self.assertEqual(aide["tool"], "Bash")
        self.assertTrue(aide["failure"])
        row["agents"].reverse()
        src.quotes = True
        src.room = "wrong-room"
        self.assertNotIn("private", str(parse_snapshot(raw, src)))
        src.room = "w"
        _, aide, lead = parse_snapshot(raw, src)["rooms"][0]["agents"]
        self.assertEqual(aide["role"], "aide")
        self.assertEqual(lead["note"], "private")
        row["agents"][-1]["lastAssistantMessage"] = "Bearer something"
        self.assertFalse(parse_snapshot(raw, src)["rooms"][0]["agents"][-1]["note"])

    def test_model_mapping_and_bounded_terminal_signals(self):
        from launch import Signals, screen_signals
        self.assertEqual(screen_signals(["red", "exit code 0", "exit code: 0"]), {})
        self.assertEqual(screen_signals(["exit code: 1"] + [""]*60), {})
        src=Signals(terminals=True)
        src.room="w"
        data={"worktrees":[{"worktreeId":"w","agents":[{"address":"term_t","hasLivePty":True}]},
                           {"worktreeId":"other","agents":[{"address":"term_u","hasLivePty":True}]}]}
        providers={"workers":[{"agentTerminalHandle":"term_t","projection":{"provider":{"model":"worker-model"}}}]}
        screen={"terminal":{"source":"screen","tail":["effort: high","Process exited with code 3","private"]}}
        with patch.object(src,"query",side_effect=[providers,screen]) as query:
            result=parse_snapshot(data,src)
            self.assertEqual(query.call_count,2)
            self.assertNotIn("term_u",str(query.mock_calls))
        self.assertNotIn("private",str(result))
        actual=result["rooms"][0]["agents"][0]
        self.assertEqual((actual["model"],actual["effort"],actual["failure"]),("worker-model","high","exit-3"))
        self.assertEqual(result["rooms"][1]["agents"][0]["effort"],"")

    def test_branches_of_one_repository_share_a_room(self):
        def row(i, host, branch, main, agents, repo="R", **more):
            return dict({"worktreeId": i, "repoId": repo, "repo": "alpha", "hostId": host, "displayName": i, "path": "/w/" + i,
                         "branch": "refs/heads/" + branch, "isMainWorktree": main, "agents": agents}, **more)
        one, two = ({"paneKey": k, "address": "term_" + k, "hasLivePty": True, "state": "working"} for k in "ab")
        rows = [row("w1", "local", "fix", False, [one]), row("w0", "local", "trunk", True, [two, dict(one)]),
                row("far", "ssh:box", "main", True, [dict(one, paneKey="c", address="term_c")]),
                row("notes", "local", "", False, [], repo="", workspaceKind="folder")]
        home, far, notes = parse_snapshot({"result": {"worktrees": rows}})["rooms"]
        self.assertEqual((home["id"], home["name"], home["members"]), ("repo:local:R", "alpha", ["w1", "w0"]))
        self.assertEqual([(a["handle"], a["branch"]) for a in home["agents"]], [("term_a", "fix"), ("term_b", "trunk")])
        # A terminal on another host cannot be read from here, so the window does not offer it.
        self.assertEqual([a["handle"] for a in far["agents"]], [None])
        self.assertEqual(notes["agents"], [])

    def test_viewer_names_the_reason_and_drops_drafts(self):
        from launch import read_screen
        calls = []

        def query(*args):
            calls.append(args)
            return {"terminal": reply}
        reply = {"source": "screen", "tail": ["x" * 2000] * 90, "draft": "unsent"}
        result = read_screen("term_a", query)
        self.assertEqual((list(result), len(result["lines"]), len(result["lines"][0])), (["lines"], 60, 1400))
        self.assertEqual(calls, [("terminal", "read", "--terminal", "term_a", "--limit", "60", "--screen")])
        reply = {"source": "screen-unavailable", "tail": ["older text"]}
        self.assertEqual(read_screen("term_a", query), {"reason": "screen"})
        self.assertEqual(read_screen("term_a", lambda *_: {}), {"reason": "error"})


class SessionLogTests(TestCase):
    def log(self, *rows):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        path = Path(folder.name) / "log.jsonl"
        path.write_text("".join(json.dumps(r) + "\n" for r in rows))
        return path

    def test_newest_reply_of_the_agent_itself(self):
        from launch import claude_facts, last_record
        path = self.log({"type": "assistant", "effort": "xhigh", "message": {"model": "claude-opus-5-6", "content": "private"}},
                        {"type": "user", "message": "x" * 5000},
                        {"type": "assistant", "isSidechain": True, "message": {"model": "claude-haiku-5-5"}},
                        {"type": "assistant", "message": {"model": "<synthetic>"}})
        for block in (64, 700, 1 << 18):
            self.assertEqual(last_record(path, b'"type": "assistant"', claude_facts, block), ("claude-opus-5-6", "xhigh"))

    def test_codex_turn(self):
        from launch import codex_facts, last_record
        path = self.log({"type": "turn_context", "payload": {"model": "gpt-6.3-astra", "effort": "high"}}, {"type": "event_msg"})
        self.assertEqual(last_record(path, b'"turn_context"', codex_facts), ("gpt-6.3-astra", "high"))
        self.assertIsNone(last_record(self.log({"type": "event_msg"}), b'"turn_context"', codex_facts))

    def test_labels_are_short_and_plain(self):
        from launch import labels
        self.assertIsNone(labels("<b>x</b>", "high"))
        self.assertIsNone(labels(None, "high"))
        self.assertEqual(labels("gpt-6", "a" * 40), ("gpt-6", "a" * 20))

    def test_rooms_prefer_the_own_log(self):
        from launch import Signals
        source = Signals()
        source.query = lambda *args: {}
        row = {"worktreeId": "w", "agents": [{"paneKey": "p", "address": "T", "state": "working"}]}
        with patch("launch.session_models", return_value={"T": ("claude-opus-5-6", "max")}) as logs:
            agent = parse_snapshot({"result": {"worktrees": [row]}}, source)["rooms"][0]["agents"][0]
        self.assertEqual(logs.call_args.args[0], {"T"})
        self.assertEqual((agent["model"], agent["effort"]), ("claude-opus-5-6", "max"))

class ProgressTests(TestCase):
    def test_progress_scope_and_state(self):
        from launch import Signals
        source = Signals(terminals=True)
        source.room = "w"
        source.enrich = lambda rows: None
        source.screen["T"] = {"progress": "Running tests."}
        agent = {"address": "T", "state": "working", "programStatus": {"message": "Ready."}}
        def note():
            rows = [{"worktreeId": "w", "agents": [agent]}]
            return parse_snapshot({"worktrees": rows}, source)["rooms"][0]["agents"][0]["note"]
        self.assertEqual(note(), "Ready.")
        source.quotes = True
        self.assertEqual(note(), "Running tests.")
        agent["state"] = "done"
        self.assertEqual(note(), "Ready.")
        source.room = "elsewhere"
        self.assertEqual(note(), "Ready.")

    def test_secrets_stay_out_of_speech(self):
        from launch import brief
        for text in ("Ключ: -----BEGIN OPENSSH PRIVATE KEY-----", "glpat-abcdefghij0123456789", "Бот 123456789:AAFabcdefghijklmnopqrstuvwxyz012345", "Нашёл 0123456789abcdef0123456789abcdef", "Токен: abc123", "Clé secrète : abc", "Приватный ключ: abc", "Проверил статус:\n$ curl example"):
            self.assertEqual(brief(text), "", text)
        for text in ("Собрал архив 0.8.0: 63 файла.", "Сжимаю контекст, чтобы сэкономить токены.", "Проверяю фильтр секретов.", "Потрачено токенов: 12k", "Added a test for private key rejection."):
            self.assertEqual(brief(text), text)

    def test_only_marked_progress(self):
        from launch import progress_line
        self.assertEqual(progress_line(["$ echo", "• Запускаю последние тесты.", "> prompt"]), "Запускаю последние тесты.")
        for line in ["• I am updating a secret", "• Je vérifie le mot de passe", "• Проверяю /home/user/key", "unmarked", "• Проверяю доступ AKIA0000000000000000", "• Проверяю данные eyJtemp.header.signature"]:
            self.assertEqual(progress_line([line]), "")

    def test_wrapped_progress_and_task_boundary(self):
        from launch import progress_line
        box = ["* Thinking…", "────", "❯ Press up to edit queued messages", "────"]
        rows = ["❯ fix it", "● Нашёл причину. Кэш хранит", "  старую версию, исправляю.",
                "  Ran 2 shell commands", "  ⎿  $ secret command", "❯ one more thing"]
        self.assertEqual(progress_line(rows + ["  ⎿  Queued · ctrl+enter"] + box),
                         "Нашёл причину. Кэш хранит старую версию, исправляю.")
        self.assertEqual(progress_line(rows + ["● Bash(cat notes)", "  ⎿  Вывод команды"] + box), "")
        self.assertEqual(progress_line(["• Comparing both archives, then I run the tests.",
                                        "    ▸ 3 tool calls", "• Edited 3 files (+23 -2)", "  └ main.js",
                                        "• Working (5m 57s • esc to interrupt)", "›"]),
                         "Comparing both archives, then I run the tests.")
        self.assertEqual(progress_line(["● Je vérifie la version française.", "• Ran cat list.", "›"]),
                         "Je vérifie la version française.")
        self.assertEqual(progress_line(["● Проверяю данные", "  token: sensitive", "›"]), "")
        self.assertEqual(progress_line(["  • Вложенный текст.", "›"]), "")

    def test_only_selected_model(self):
        import sqlite3
        from launch import antigravity_facts
        session = "12345678-abcd-1234-abcd-123456789abc"
        with tempfile.TemporaryDirectory() as root:
            db = sqlite3.connect(Path(root) / (session + ".db"))
            db.execute("create table gen_metadata(idx INTEGER PRIMARY KEY, data BLOB)")
            label = b"Gemini Neon (High)"
            db.execute("insert into gen_metadata values(1,?)", (b"catalog" + bytes([170, 1, len(label)]) + label,))
            db.commit()
            db.close()
            self.assertEqual(antigravity_facts(session, Path(root)), ("Gemini Neon", "high"))
            self.assertIsNone(antigravity_facts("../" + session, Path(root)))
