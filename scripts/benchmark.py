#!/usr/bin/python3
"""Offline, software-rendered WebKitGTK sample. Counts only this process tree."""
import gi
import json
import time
import sys
from pathlib import Path

import psutil

gi.require_version('Gtk', '3.0')
try:
    gi.require_version('WebKit2', '4.1')
except ValueError:
    gi.require_version('WebKit2', '4.0')
from gi.repository import GLib, Gtk, WebKit2

window = Gtk.OffscreenWindow()
window.set_default_size(1440, 960)
view = WebKit2.WebView.new()
window.add(view)
view.get_settings().set_enable_html5_local_storage(False)
view.get_settings().set_hardware_acceleration_policy(WebKit2.HardwareAccelerationPolicy.NEVER)
proc = psutil.Process()
cases = (case for case in [('caravel', 12), ('caravel', 24), ('caravel', 48), ('vault', 24), ('vault', 6), ('vault', 0)] if not sys.argv[1:] or case[0] in sys.argv[1:])
failed = True


def metrics():
    cpu, ram = 0, 0
    for p in [proc] + proc.children(recursive=True):
        try:
            t = p.cpu_times()
            cpu += t.user + t.system
            ram += p.memory_full_info().pss
        except psutil.Error:
            continue
    return time.monotonic(), cpu, ram


def evaluate(code, then):
    def done(v, task, _):
        try:
            then(v.evaluate_javascript_finish(task).to_string())
        except Exception as err:
            print(err)
            Gtk.main_quit()
    view.evaluate_javascript(code, -1, None, None, None, done, None)


def run_case():
    global failed
    case = next(cases, None)
    if case is None:
        failed = False
        Gtk.main_quit()
        return
    room, speed = case

    def start(_):
        before, cpu, _ = metrics()

        def result(measured):
            end, used, ram = metrics()
            count, size = json.loads(measured)
            if not size or (speed and not count) or (not speed and count):
                raise ValueError('Unexpected render count: '+measured)
            print(f"{size} agents   target {speed:2}   measured {count/(end-before):4.1f} FPS   "
                  f"{100*(used-cpu)/(end-before):5.1f}% one core   {ram/1048576:5.1f} MiB PSS", flush=True)
            run_case()

        def stop():
            evaluate("JSON.stringify([window.samples, Number(document.getElementById('size').textContent)])", result)

        GLib.timeout_add(3500, stop)

    def warm_up():
        evaluate("window.samples=0", start)

    code = """(()=>{
    const $=id=>document.getElementById(id);
    const ctx=$('frame').getContext('2d');
    if(!ctx.original){
      ctx.original=ctx.clearRect;
      ctx.clearRect=function(...args){window.samples++;return ctx.original(...args)};
    }
    $('rooms').value='%s';$('rooms').onchange({target:$('rooms')});
    if('%s'==='vault')$('zoom').click();
    $('speed').value='%s';$('speed').onchange();
    })()""" % (room, room, speed)
    # The panorama unfolds and bakes its strips for a few seconds, that is not its steady cost.
    evaluate(code, lambda _: GLib.timeout_add(5000 if room == 'vault' else 500, warm_up))


def ready(v, event):
    if event == WebKit2.LoadEvent.FINISHED:
        GLib.timeout_add(400, run_case)


view.connect('load-changed', ready)
view.load_uri(Path(__file__).resolve().parents[1].joinpath('camerata.html').as_uri())
window.show_all()
GLib.timeout_add(75000, Gtk.main_quit)
Gtk.main()
raise SystemExit(int(failed))
