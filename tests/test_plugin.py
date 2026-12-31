"""The plugin as Hermes loads it: its declarations, tools, speech provider and dashboard routes.

Runs offline. It needs Hermes 1.1 or later to import, but neither Rust nor npm; the rendering
tests are skipped without Node.js.
"""
import importlib.util
import json
import shutil
import sys
from pathlib import Path

import pytest
from hermes_sdk.testing import FakeServices, TestHost

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import plugin as voice_lab  # noqa: E402

TOOLS = ["voice_lab_get", "voice_lab_set_voice", "voice_lab_perform", "voice_lab_jam", "voice_lab_render"]


@pytest.fixture
def host():
    with TestHost(voice_lab.plugin, services=FakeServices(session_id="chat1")) as host:
        yield host


@pytest.fixture
def no_node(monkeypatch):
    monkeypatch.setattr(voice_lab.vb.shutil, "which", lambda name: None)


def call(host, tool, /, **arguments):
    answer, _, media = host.call_tool(tool, arguments).partition("\n")
    return json.loads(answer), media


def test_declarations():
    plugin = voice_lab.plugin
    assert [t.name for t in plugin.tools] == TOOLS
    assert {(t.toolset, t.emoji) for t in plugin.tools} == {("voice_lab", "🎙️")}
    assert all(t.schema["parameters"]["additionalProperties"] is False for t in plugin.tools)
    # `tts.provider: voice-lab` in saved settings, and a refusal must not stop the tools.
    assert [p.name for p in plugin.providers] == ["voice-lab"]
    assert plugin.optional_providers == plugin.providers


def test_an_edit_is_stored_and_announced(host):
    answer, _ = call(host, "voice_lab_set_voice", patch={"breath": 0.4}, name="Mine")
    assert answer["ok"] and answer["session_id"] == "chat1"
    saved = host.services.data_dir / "sessions/chat1/projects/main.json"
    assert json.loads(saved.read_text())["voice"]["breath"] == 0.4
    [(event, payload)] = host.services.events.emitted
    assert (event, payload["session_id"], payload["origin"]) == ("project.updated", "chat1", "agent")


def test_a_jam_answer_is_only_announced(host):
    answer, _ = call(host, "voice_lab_jam", melody="E4:0.5 G4:0.5", turn_id="t1")
    assert answer["ok"]
    [(event, payload)] = host.services.events.emitted
    assert (event, payload["turn_id"], len(payload["notes"])) == ("jam", "t1", 2)
    assert not list(host.services.data_dir.rglob("*.json"))


def test_only_the_active_conversation(host):
    assert call(host, "voice_lab_get", session_id="chat1")[0]["ok"]
    assert "does not match" in call(host, "voice_lab_get", session_id="chat2")[0]["error"]
    with TestHost(voice_lab.plugin) as nowhere:
        assert "No active conversation" in call(nowhere, "voice_lab_get")[0]["error"]
        assert call(nowhere, "voice_lab_get", session_id="chat2")[0]["ok"]


def test_a_nullable_argument_sent_as_text(host):
    clip, _ = call(host, "voice_lab_perform", mode="ensemble", render=False, excerpt='{"start": 1, "end": 2}')
    assert clip["project"]["ensemble"]["excerpt"] == {"start": 1, "end": 2}
    whole, _ = call(host, "voice_lab_perform", mode="ensemble", render=False, excerpt="null")
    assert "excerpt" not in whole["project"]["ensemble"]


def test_without_node(host, no_node, tmp_path):
    [speech] = voice_lab.plugin.providers
    assert not any(host.is_tool_available(name) for name in TOOLS)
    assert not speech.is_available()
    assert "Node.js 20+ is required" in call(host, "voice_lab_perform", mode="speak", text="Hi")[0]["error"]
    with pytest.raises(RuntimeError, match="Node.js 20"):
        speech.synthesize("Hi", str(tmp_path / "hi.wav"))


@pytest.mark.skipif(not shutil.which("node"), reason="needs Node.js")
def test_rendering(host, tmp_path):
    answer, media = call(host, "voice_lab_perform", mode="speak", text="Hi")
    assert media == f"MEDIA:{answer['render']['path']}"
    assert Path(answer["render"]["path"]).is_relative_to(host.services.data_dir)
    [speech] = voice_lab.plugin.providers
    assert Path(speech.synthesize("Hi", str(tmp_path / "hi.mp3"))).read_bytes()[:4] == b"RIFF"
    assert b"".join(speech.stream("Hi"))


@pytest.mark.skipif(not shutil.which("node"), reason="needs Node.js")
def test_agent_keeps_a_matched_turn_once_edits_its_reply_and_renders_the_saved_take(host, monkeypatch):
    v = voice_lab.vb
    notes = [{"start": start, "length": 1, "midi": 69} for start in range(4)]
    part = {"notes": notes, "lyrics": "stay stay - home", "bpm": 90, "style": "natural",
            "voice": v.catalog()["defaultProject"]["voice"]}
    take = {"id": "turn", "call": part, "reply": part}
    events = []

    def desktop(event, payload):
        events.append(event)
        if event == "jam.keep":
            project = v.current_or_new("chat1")
            project.update(takes=[take], activeTake=take["id"], mode="sing")
            v.save_project("chat1", "main", project)

    monkeypatch.setattr(v, "_emit", desktop)
    answer, _ = call(host, "voice_lab_jam", turn_id=take["id"], melody="A4:1 r:1 B4:2", lyrics="stay stay")
    assert answer["ok"] and answer["turn_id"] == take["id"]
    edit, _ = call(host, "voice_lab_perform", mode="sing", keep_turn=take["id"],
                   directions=[{"word": "stay", "occurrence": 2, "vibratoAt": 0.5}])
    assert edit["ok"] and edit["render"]["peak"] > 0 and Path(edit["render"]["path"]).is_file(), edit
    result = call(host, "voice_lab_get")[0]["project"]
    assert result["takes"][0]["reply"]["directions"][0]["occurrence"] == 2 and len(result["takes"]) == 1
    assert v.current_or_new("chat1")["takes"][0]["call"] == take["call"]
    assert call(host, "voice_lab_perform", mode="sing", keep_turn=take["id"], render=False)[0]["ok"]
    assert events.count("jam.keep") == 1
    bad, _ = call(host, "voice_lab_perform", mode="sing", directions=[{"word": "missing", "slide": True}])
    assert not bad["ok"]
    assert call(host, "voice_lab_render", mode="sing", variation={"breath": 0.35})[0]["ok"]
    assert call(host, "voice_lab_perform", mode="sing", directions=[{"word": "stay", "occurrence": 2}], render=False)[0]["ok"]
    assert not v.current_or_new("chat1")["takes"][0]["reply"].get("directions")


class Dashboard:
    """What Hermes hands ``build_router``: the services of the profile a request is for."""

    def __init__(self, profile):
        self.profile = profile

    @property
    def services(self):
        if self.profile is None:
            raise RuntimeError("Plugin 'hermes-voice-lab' is not active in this profile")
        return self.profile.to_services()


def test_dashboard_routes():
    from fastapi import FastAPI
    from fastapi.testclient import TestClient

    # The dashboard imports this file on its own, without the package and its setup.
    spec = importlib.util.spec_from_file_location("voice_lab_dashboard", ROOT / "plugin/dashboard/plugin_api.py")
    backend = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(backend)
    first, second = FakeServices(), FakeServices()
    dashboard = Dashboard(first)
    app = FastAPI()
    app.include_router(backend.dashboard_backend.build_router(dashboard))
    client = TestClient(app)

    project = client.get("/meta").json()["catalog"]["defaultProject"]
    saved = {"params": {"session_id": "chat1"}}
    assert client.get("/projects/main", **saved).json() == {"project": None}
    body = {"session_id": "chat1", "project": {**project, "name": "Mine"}, "client": "window"}
    assert client.put("/projects/main", json=body).json()["project"]["name"] == "Mine"
    assert (first.data_dir / "sessions/chat1/projects/main.json").is_file()
    [(event, payload)] = first.events.emitted
    assert (event, payload["client"]) == ("project.updated", "window")

    # The next request is for another profile, and the last one for a profile without the plugin.
    dashboard.profile = second
    assert client.get("/projects/main", **saved).json() == {"project": None}
    dashboard.profile = None
    refused = client.put("/projects/main", json=body)
    assert (refused.status_code, refused.json()["detail"]) == (404, "Plugin 'hermes-voice-lab' is not active in this profile")
    assert len(first.events.emitted) == 1 and not second.events.emitted
    first.dispose()
    second.dispose()
