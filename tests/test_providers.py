"""Opt-in integration check. Only synthetic course material and synthetic sessions."""
import os
import pytest
from server import core
from tests.test_app import user

@pytest.mark.skipif(os.getenv("BEYZA_LIVE_TEST")!="yes",reason="Requires authorized provider access")
def test_live(tmp_path,monkeypatch):
    monkeypatch.setattr(core,'DATA',tmp_path)
    core.init()
    a=user()
    for model in ["openai","anthropic"]:
        t=dict(id="check-"+model,mode="STUDY",source="RK01",text="Rafta kaç kitap kaldı? Nasıl buldun?",model=model)
        result=a.post("/api/chat/turns",json=t).json()
        assert result["state"]=="done"
        assert result["answer"].get("refs")
    result=a.post("/api/workspace",json=dict(id="workspace-1",uploads=[],resources=["RK01"],format="Bilgi kartları",topic="Kalan kitap sayısı",model="openai"))
    assert result.status_code==200
    assert result.json()[0].get("refs")
