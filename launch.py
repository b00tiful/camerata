#!/usr/bin/python3
"""Linux desktop window. No HTTP listener, no API token, no agent input."""
import argparse
import json
import os
from pathlib import Path
import subprocess
import threading
import time
import re

ROOT = Path(__file__).resolve().parent
CLI = os.getenv("ORCA_CLI_COMMAND") or ("orca-dev" if os.getenv("ORCA_DEV_REPO_ROOT") else "orca-ide")


def field(row, *keys):
    for key in keys:
        val = row.get(key)
        if isinstance(val, str) and val:
            return val
    return ""


def mapping(value):
    return value if isinstance(value, dict) else {}


def brief(text):
    """One short, plain progress line, excluding apparent credentials and code."""
    text = ' '.join(text.split())
    if re.search(r'(?i)(?:password|secret|token|ключ доступа|пароль|bearer |api[_-]?key|sk-|https?://|[A-Za-z0-9_/-]{36,})', text):
        return ""
    return text[:95] + ("…" if len(text) > 95 else "")


def choose_roles(agents, previous):
    """Keep the same pair when the backend merely reorders panes."""
    children = {}
    for a in agents:
        if a["parent"]:
            children.setdefault(a["parent"], []).append(a)
    candidates = [a for a in agents if a["pane"] in children and not a["parent"]]
    if not candidates:
        return ()
    lead = max(candidates, key=lambda a: (bool(previous and previous[0] == a["sessionId"]),
                                          len(children[a["pane"]]), a["sessionId"]))
    aide = max(children[lead["pane"]], key=lambda a: (len(previous) > 1 and previous[1] == a["sessionId"],
                                                       a["state"] == "working", a["sessionId"]))
    lead["role"], aide["role"] = "lead", "aide"
    return lead["sessionId"], aide["sessionId"]


def screen_signals(lines):
    """Read explicit terminal labels only. A red line alone is not an error."""
    text = "\n".join(s[:320] for s in lines[-55:] if isinstance(s, str))
    info = {}
    for key, expr in {
        "model": r"(?im)^\s*[│┃›>\s]*model\s*[:=]\s*([a-z0-9._-]+(?:\s+\d+\.\d+)?)",
        "effort": r"(?i)\b(?:reasoning(?: effort)?|effort)\s*[:=]\s*(low|medium|high|xhigh|max|ultra)\b",
        "failure": r"(?i)\b(?:exited with (?:code|status)|exit(?:ed)?(?:_code| code| status)|process exited with code)\s*[:=]?\s*([1-9]\d{0,3})\b",
    }.items():
        found = re.findall(expr, text)
        if found:
            info[key] = found[-1]
    return info


def last_record(path, mark, read, block=256 * 1024, reach=24 * 1024 * 1024):
    """Newest JSON line that `read` accepts. Goes from the end of the file and stops there."""
    with open(path, "rb") as log:
        at, rest = log.seek(0, os.SEEK_END), b""
        stop = max(0, at - reach)
        while at > stop:
            size = min(block, at - stop)
            at -= size
            log.seek(at)
            text = log.read(size) + rest
            cut = text.find(b"\n") if at > stop else -1
            if at > stop and cut < 0:
                rest = text
                continue
            rest, rows = text[:cut + 1], text[cut + 1:].split(b"\n")
            for row in reversed(rows):
                if mark in row:
                    try:
                        facts = read(json.loads(row))
                    except (ValueError, AttributeError):
                        continue
                    if facts:
                        return facts
    return None


def labels(model, effort):
    """Two short labels or nothing. No other part of a record leaves this function."""
    model, effort = (v if isinstance(v, str) and re.fullmatch(r"[\w.:\-\[\] /]{1,55}", v) else "" for v in (model, effort))
    return (model, effort[:20]) if model else None


def claude_facts(row):
    # Error notices are signed "<synthetic>" and helpers have their own model.
    if row.get("type") == "assistant" and not row.get("isSidechain"):
        return labels(mapping(row.get("message")).get("model"), row.get("effort"))


def codex_facts(row):
    if row.get("type") == "turn_context":
        return labels(mapping(row.get("payload")).get("model"), mapping(row.get("payload")).get("effort"))


def own_session(proc):
    """Session log of one agent process, and the labels it was started with."""
    argv = (proc / "cmdline").read_bytes().decode("utf-8", "ignore").split("\0")
    kind = next((n for n in map(os.path.basename, argv[:2]) if n in ("claude", "codex")), "")
    if not kind:
        return None
    given = {k: argv[i + 1] for i, k in enumerate(argv[:-1]) if k in ("--model", "-m", "--effort")}
    started = labels(given.get("--model") or given.get("-m"), given.get("--effort"))
    path = None
    if kind == "claude":
        base = Path(os.getenv("CLAUDE_CONFIG_DIR") or Path.home() / ".claude")
        try:
            session = str(json.loads((base / "sessions" / (proc.name + ".json")).read_text()).get("sessionId"))
        except (OSError, ValueError, AttributeError):
            session = ""
        if re.fullmatch(r"[\w-]{8,80}", session):
            path = next(base.glob("projects/*/" + session + ".jsonl"), None)
        return path, b'"type":"assistant"', claude_facts, started
    # Codex keeps its logs open. Those of its helpers name a parent in the first line.
    logs = {os.path.realpath(f) for f in (proc / "fd").iterdir()}
    for log in sorted((f for f in logs if re.search(r"/rollout-[^/]+\.jsonl$", f)), key=os.path.getmtime, reverse=True):
        with open(log, "rb") as f:
            if b'"parent_thread_id"' not in f.readline(4096):
                path = log
                break
    return path, b'"turn_context"', codex_facts, started


def session_models(handles, seen):
    """Model and effort by terminal, from the logs of agents that run on this computer."""
    result = {}
    for proc in Path("/proc").iterdir():
        if not proc.name.isdigit():
            continue
        try:
            found = own_session(proc)
            if not found:
                continue
            # One variable of the environment names the terminal. The rest is not kept.
            handle = next((v[21:].decode() for v in (proc / "environ").read_bytes().split(b"\0")
                           if v.startswith(b"ORCA_TERMINAL_HANDLE=")), "")
            if handle not in handles:
                continue
            path, mark, read, started = found
            facts = None
            if path:
                stamp = os.stat(path)
                key = (str(path), stamp.st_size, stamp.st_mtime_ns)
                facts = seen[handle][1] if seen.get(handle, ("",))[0] == key else last_record(path, mark, read)
                seen[handle] = (key, facts)
            if facts or started:
                result[handle] = facts or started
        except (OSError, ValueError, UnicodeError):
            continue
    return result


class Signals:
    """Refresh metadata at most once a minute. Sample only the selected room."""
    def __init__(self, terminals=False):
        self.terminals = terminals
        self.room = ""
        self.quotes = False
        self.roles, self.models, self.screen = {}, {}, {}
        self.sessions, self.logs = {}, {}
        self.next_models = self.index = 0

    @staticmethod
    def query(*args):
        try:
            res = subprocess.run([CLI, *args, "--environment", "local", "--json"], timeout=3,
                                 stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                                 text=True, check=False, cwd=ROOT)
            return mapping(json.loads(res.stdout).get("result"))
        except (OSError, subprocess.TimeoutExpired, ValueError, AttributeError):
            return {}

    def enrich(self, rows):
        addresses = {field(a, "address") for w in rows if isinstance(w, dict)
                     for a in (w.get("agents") or []) if isinstance(a, dict)}
        if any(addresses) and time.monotonic() >= self.next_models:
            self.next_models = time.monotonic() + 60
            data = self.query("orchestration", "worker-list", "--limit", "100", "--full")
            if "workers" in data:
                self.models = {}
                for w in data["workers"]:
                    handle = field(w, "agentTerminalHandle")
                    if handle and handle in addresses:
                        provider = mapping(mapping(w.get("projection")).get("provider"))
                        self.models[handle] = (field(provider, "model"), field(provider, "effort"))
        self.sessions = session_models(addresses - {""}, self.logs) if any(addresses) else {}
        if self.terminals and self.room:
            handles = [field(a, "address") for w in rows if isinstance(w, dict) and
                       field(w, "worktreeId", "workspaceId", "id") == self.room
                       for a in (w.get("agents") or []) if isinstance(a, dict)
                       and a.get("hasLivePty") and re.fullmatch(r"term_[\w-]+", field(a, "address"))]
            if handles:
                handle = handles[self.index % len(handles)]
                self.index += 1
                terminal = mapping(self.query("terminal", "read", "--terminal", handle,
                                              "--limit", "55", "--screen").get("terminal"))
                if terminal.get("source") == "screen":
                    lines = terminal.get("tail", [])
                    self.screen[handle] = screen_signals(lines.splitlines() if isinstance(lines, str) else lines)
            self.screen = {k:v for k,v in self.screen.items() if k in handles}


def grouped_worktrees(rows):
    groups = {}
    for index, row in enumerate(rows):
        if not isinstance(row, dict):
            continue
        repo = field(row, 'repoId', 'projectId')
        key = (field(row, 'hostId') or 'local', repo) if repo and row.get('workspaceKind') != 'folder' else ('row', index)
        groups.setdefault(key, []).append(row)
    for members in groups.values():
        def priority(w):
            branch = field(w, 'branch').removeprefix('refs/heads/')
            return (bool(w.get('isMainWorktree')), bool(w.get('defaultBranch')), branch in ('main','master'))
        root = dict(max(members, key=priority))
        root['preferred'] = any(w.get('path') == str(ROOT) for w in members)
        root.setdefault('repoName', field(root,'repo'))
        agents, seen = [], set()
        for w in members:
            for a in w.get('agents') or []:
                if not isinstance(a,dict):
                    continue
                uid = field(a, 'address','paneKey','orcaSessionId','sessionId')
                if uid and uid in seen:
                    continue
                seen.add(uid)
                branch = field(w,'branch').removeprefix('refs/heads/')
                agents.append(dict(a, branch=branch, localHost=w.get('hostId') in ('local',None)))
        root['agents'] = agents
        root['members'] = [i for i in (field(w, 'worktreeId', 'workspaceId', 'id', 'path') for w in members) if i]
        root['grouped'] = len(members) > 1
        yield root


def parse_snapshot(payload, signals=None):
    """Only return workspace labels and agent metadata. Never forward previews."""
    if payload.get("ok") is False or payload.get("error"):
        code = (payload.get("error") or {}).get("code", "error")
        return {"error": "Orca недоступна (" + str(code) + "). Открой Orca или включи демо."}
    result = payload.get("result", payload)
    if isinstance(result, list):
        result = {"rows": result}
    if not isinstance(result, dict):
        raise ValueError("expected result")
    rows = next((result.get(k) for k in ("worktrees", "rows", "workspaces", "items")
                 if isinstance(result.get(k), list)), None)
    if rows is None:
        raise ValueError("expected workspace rows")
    rows = list(grouped_worktrees(rows))
    if signals:
        signals.enrich(rows)
    rooms = []
    for i, row in enumerate(rows):
        if not isinstance(row, dict):
            continue
        project = row.get("project")
        project_name = field(project, "name", "displayName") if isinstance(project, dict) else field(row, "projectName", "project", "repoName")
        label = field(row, "displayName", "name", "workspaceName", "branch") or project_name or ("Orca " + str(i+1))
        identity = field(row, "worktreeId", "workspaceId", "id", "path") or label
        if project_name and row['grouped']:
            label = project_name
        elif project_name and project_name != label:
            label = project_name + " / " + label
        agents = []
        for j, a in enumerate(row.get("agents") or []):
            if not isinstance(a, dict):
                continue
            task = a.get("task")
            handle = field(a, "address")
            model, effort = (signals.sessions.get(handle) or signals.models.get(handle, ("", ""))) if signals else ("", "")
            screen = signals.screen.get(handle, {}) if signals and signals.room == identity else {}
            status, main = mapping(a.get("programStatus")), mapping(a.get("mainAgent"))
            message = field(status, "message")
            if signals and signals.room == identity and signals.quotes:
                message = field(a, "lastAssistantMessage") or message
            error = ""
            if main.get("outcome") == "failure":
                error = "failed-" + str(main.get("stateStartedAt") or a.get("stateStartedAt"))
            code = a.get("exitCode")
            if type(code) is int and code != 0:
                error = "exit-" + str(code) + "-" + str(a.get("updatedAt"))
            elif screen.get("failure"):
                error = "exit-" + screen["failure"]
            agents.append({
                "pane": field(a, "paneKey"), "parent": field(a, "parentPaneKey"),
                "model": field(a, "model", "modelId") or model or screen.get("model", ""),
                "effort": field(a, "reasoningEffort", "effort") or effort or screen.get("effort", ""),
                "tool": field(a, "toolName")[:30], "note": brief(message), "failure": error,
                "source": "Orca CLI", "branch": field(a,"branch"),
                "handle": handle if a.get("localHost") and a.get("hasLivePty") and re.fullmatch(r"term_[\w-]+",handle) else None,
                "sessionId": field(a, "sessionId", "orcaSessionId", "agentSessionId", "paneKey", "terminalId") or "slot-" + str(j),
                "agent": field(a, "agent", "agentType", "type", "provider") or "Агент",
                "title": field(a, "taskTitle", "title", "conversationName", "displayName", "paneTitle", "terminalTitle")[:220],
                "task": {"title": field(task, "title")[:160]} if isinstance(task, dict) else None,
                "stateStartedAt": a.get("stateStartedAt") if isinstance(a.get("stateStartedAt"), (int,float)) else None,
                "state": field(a, "state", "status")
            })
        pair = choose_roles(agents, signals.roles.get(identity, ()) if signals else ())
        if signals:
            signals.roles[identity] = pair
        by_pane = {a["pane"]: a["sessionId"] for a in agents if a["pane"]}
        for a in agents:
            if a["parent"] in by_pane:
                a["parentId"] = by_pane[a["parent"]]
            del a["pane"], a["parent"]
        rooms.append({"id": identity, "name": label, "agents": agents, "preferred": row["preferred"],
                      "members": row["members"]})
    data = {"rooms": rooms}
    if result.get("truncated"):
        data["warning"] = "Orca вернула только часть рабочих пространств."
    return data


def read_screen(handle, query=Signals.query):
    """The last lines of one screen, or the reason there are none. Nothing is stored."""
    terminal = mapping(query("terminal", "read", "--terminal", handle, "--limit", "60", "--screen").get("terminal"))
    if not terminal:
        return {"reason": "error"}
    if terminal.get("source") == "screen-unavailable":
        return {"reason": "screen"}
    tail = terminal.get("tail")
    if isinstance(tail, str):
        tail = tail.splitlines()
    if not isinstance(tail, list):
        return {"reason": "error"}
    return {"lines": [line[-1400:] for line in tail[-60:] if isinstance(line, str)]}


def snapshot(signals=None):
    try:
        result = subprocess.run([CLI, "worktree", "ps", "--limit", "500", "--json"],
                                timeout=6, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                                text=True, check=False, cwd=ROOT)
        if not result.stdout.strip():
            return {"error": "Orca не ответила. Проверь, запущена ли IDE."}
        return parse_snapshot(json.loads(result.stdout), signals)
    except subprocess.TimeoutExpired:
        return {"error": "Orca занята. Повторю запрос позже."}
    except OSError:
        return {"error": "Не удалось запустить Orca CLI. Проверь ORCA_CLI_COMMAND."}
    except (TypeError, AttributeError, ValueError):
        return {"error": "Незнакомый формат ответа Orca. Можно открыть демо."}


def run(demo, interval, terminals=False):
    signals = Signals(terminals)
    import gi
    gi.require_version("Gtk", "3.0")
    gi.require_version("Gdk", "3.0")
    try:
        gi.require_version("WebKit2", "4.1")
    except ValueError:
        gi.require_version("WebKit2", "4.0")
    from gi.repository import Gdk, GLib, Gtk, WebKit2
    if not Gtk.init_check()[0]:
        raise SystemExit("Нет доступа к графическому сеансу. Для демо открой hearth.html в браузере.")
    window = Gtk.Window(title="Очаг · Мастерская агентов")
    window.set_default_size(1280, 900)
    window.set_size_request(320, 270)
    window.connect("destroy", Gtk.main_quit)
    manager = WebKit2.UserContentManager()
    view = WebKit2.WebView.new_with_user_content_manager(manager)
    view.get_settings().set_enable_html5_local_storage(True)
    url = (ROOT / "plugin/panel/index.html").as_uri()
    active = False
    busy = False
    minimized = False

    allowed = {}
    reading = False

    def finish(data):
        nonlocal busy
        busy = False
        allowed.clear()
        allowed.update({r['id']:{a['handle'] for a in r['agents'] if a.get('handle')} for r in data.get('rooms',[])})
        if active and not minimized and view.get_uri() == url:
            view.evaluate_javascript("window.hearthData?.(" + json.dumps(data) + ")", -1, None, None, None)
        return False

    def refresh():
        nonlocal busy
        if active and not busy and not minimized and view.get_uri() == url:
            busy = True
            threading.Thread(target=lambda: GLib.idle_add(finish, snapshot(signals)), daemon=True).start()
        return True

    def message(_, result):
        nonlocal active, reading
        value = result.get_js_value().to_string()
        if value.startswith("tail:") and active and not minimized and not reading and view.get_uri() == url:
            try:
                req = json.loads(value[5:])
                n, handle, room = req['n'], req['handle'], signals.room
                if type(n) is not int or not isinstance(handle, str):
                    return
            except (ValueError, TypeError, KeyError):
                return
            def answer(data):
                view.evaluate_javascript("window.hearthLines?.(" + str(n) + "," + json.dumps(data) + ")",
                                         -1, None, None, None)
            # Only agents of the open room, exactly as the last snapshot listed them.
            if handle not in allowed.get(room, set()):
                answer({"reason": "gone"})
                return
            reading = True
            def deliver(data):
                nonlocal reading
                reading = False
                if active and not minimized and view.get_uri() == url:
                    answer(data if room == signals.room else {"reason": "moved"})
                return False
            threading.Thread(target=lambda: GLib.idle_add(deliver, read_screen(handle)), daemon=True).start()
        elif value.startswith("room:"):
            try:
                opts = json.loads(value[5:])
                signals.room = str(opts["id"])
                signals.quotes = opts.get("quotes") is True
            except (ValueError, KeyError, TypeError):
                pass
        elif value in ("pause", "refresh"):
            active = value == "refresh"
            if active:
                refresh()

    def on_state(_, event):
        nonlocal minimized
        now = bool(event.new_window_state & Gdk.WindowState.ICONIFIED)
        if now != minimized:
            minimized = now
            view.evaluate_javascript("window.hearthHidden?.(" + json.dumps(now) + ")", -1, None, None, None)
            if not minimized:
                refresh()
        return False

    def decide(_, decision, kind):
        if kind == WebKit2.PolicyDecisionType.NAVIGATION_ACTION:
            if decision.get_request().get_uri() != url:
                decision.ignore()
                return True
        return False

    if not demo:
        manager.register_script_message_handler("hearth")
        manager.connect("script-message-received::hearth", message)
        GLib.timeout_add_seconds(interval, refresh)
    window.connect("window-state-event", on_state)
    view.connect("decide-policy", decide)
    # The page title follows the RU/EN switch.
    view.connect("notify::title", lambda v, _: v.get_title() and window.set_title(v.get_title()))
    window.add(view)
    view.load_uri(url)
    window.show_all()
    Gtk.main()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Очаг — окно с персонажами Orca")
    parser.add_argument("--demo", action="store_true", help="Демо без вызова Orca")
    parser.add_argument("--interval", type=int, default=10, help="Интервал обновления Orca в секундах (от 5)")
    parser.add_argument("--terminal-signals", action="store_true", help="Читать метки модели и явные коды выхода с экранов терминалов выбранного проекта")
    args = parser.parse_args()
    run(args.demo, max(5, args.interval), args.terminal_signals)
