import json
import shutil
import subprocess
import sys
from pathlib import Path

import pytest

REPOSITORY_ROOT = Path(__file__).resolve().parents[1]
HOOK_SOURCE = REPOSITORY_ROOT / ".claude" / "hooks" / "tests_only.py"
TESTER_AGENT = REPOSITORY_ROOT / ".claude" / "agents" / "tester.md"


@pytest.fixture
def project(tmp_path: Path) -> Path:
    """A throwaway project with its own copy of the hook, which takes its root from there."""
    root = tmp_path / "Asesoría Muñoz"
    for folder in (
        ".claude/hooks",
        "backend/tests",
        "tests",
        "tests_old",
        "frontend/src",
        "frontend/tests",
    ):
        (root / folder).mkdir(parents=True)
    shutil.copy(HOOK_SOURCE, root / ".claude" / "hooks")
    return root


def run_hook(project: Path, stdin: bytes) -> str:
    result = subprocess.run(
        [sys.executable, "-I", str(project / ".claude" / "hooks" / "tests_only.py")],
        input=stdin,
        capture_output=True,
        cwd=project.parent,
        timeout=30,
    )
    assert result.returncode == 0, result.stderr
    assert result.stderr == b""
    return result.stdout.decode("utf-8")


def run_edit(project: Path, file_path: str, cwd: Path | None = None) -> str:
    payload = {
        "hook_event_name": "PreToolUse",
        "tool_name": "Edit",
        "tool_input": {"file_path": file_path},
        "cwd": str(cwd or project),
    }
    return run_hook(project, json.dumps(payload, ensure_ascii=False).encode("utf-8"))


def assert_blocked(output: str) -> str:
    decision = json.loads(output)
    assert decision["continue"] is False
    specific = decision["hookSpecificOutput"]
    assert specific["hookEventName"] == "PreToolUse"
    assert specific["permissionDecision"] == "deny"
    message = decision["stopReason"]
    assert isinstance(message, str)
    assert decision["systemMessage"] == message
    assert specific["permissionDecisionReason"] == message
    assert "Se ha detenido al agente tester" in message
    assert "tests/ y frontend/tests/" in message
    return message


def link_directory(link: Path, target: Path) -> None:
    # Junctions, unlike symbolic links, need no special permission on Windows.
    if sys.platform == "win32":
        import _winapi

        _winapi.CreateJunction(str(target), str(link))
    else:
        link.symlink_to(target, target_is_directory=True)


@pytest.mark.parametrize(
    "file_path",
    [
        "tests/test_new.py",
        "tests/new_folder/test_new.py",
        "tests/test_año.py",
        "frontend/tests/new.test.ts",
        "backend/../tests/test_new.py",
    ],
)
def test_allowed_path_gets_no_decision(project: Path, file_path: str) -> None:
    assert run_edit(project, str(project / file_path)) == ""


@pytest.mark.parametrize(
    ("file_path", "shown"),
    [
        ("backend/main.py", "backend/main.py"),
        ("frontend/src/page.tsx", "frontend/src/page.tsx"),
        ("pyproject.toml", "pyproject.toml"),
        (".claude/hooks/tests_only.py", ".claude/hooks/tests_only.py"),
        ("tests/../backend/main.py", "backend/main.py"),
        ("tests_old/test_api.py", "tests_old/test_api.py"),
        ("backend/tests/test_api.py", "backend/tests/test_api.py"),
        ("../tests/test_api.py", "/tests/test_api.py"),
        ("backend/señal_número.py", "backend/señal_número.py"),
    ],
)
def test_other_path_is_blocked_and_named(
    project: Path, file_path: str, shown: str
) -> None:
    message = assert_blocked(run_edit(project, str(project) + "/" + file_path))
    assert shown in message


def test_relative_path_starts_at_the_agent_working_directory(project: Path) -> None:
    assert run_edit(project, "tests/test_new.py") == ""
    assert run_edit(project, "../tests/test_new.py", cwd=project / "backend") == ""
    message = assert_blocked(
        run_edit(project, "tests/test_new.py", cwd=project / "backend")
    )
    assert "backend/tests/test_new.py" in message


def test_link_that_leaves_the_folder_is_blocked(project: Path) -> None:
    link_directory(project / "tests" / "link", project / "backend")
    message = assert_blocked(run_edit(project, str(project / "tests/link/main.py")))
    assert "backend/main.py" in message


def test_allowed_folder_that_is_a_link_is_blocked(project: Path) -> None:
    (project / "tests").rmdir()
    link_directory(project / "tests", project / "backend")
    assert_blocked(run_edit(project, str(project / "tests/main.py")))


@pytest.mark.skipif(sys.platform != "win32", reason="Windows path rules")
def test_windows_case_and_slashes_do_not_matter(project: Path) -> None:
    allowed = str(project / "tests" / "test_new.py")
    assert run_edit(project, allowed.upper()) == ""
    assert run_edit(project, allowed.lower().replace("\\", "/")) == ""
    assert_blocked(run_edit(project, str(project / "BACKEND" / "MAIN.PY")))
    assert_blocked(run_edit(project, str(project) + "\\tests\\..\\backend\\main.py"))


@pytest.mark.parametrize(
    "stdin",
    [
        b"",
        b"not json",
        b"\xff\xfe\xfa",
        b"[]",
        b"{}",
        b'{"tool_input": null}',
        b'{"tool_input": {}}',
        b'{"tool_input": {"file_path": null}}',
        b'{"tool_input": {"file_path": ""}}',
        b'{"tool_input": {"file_path": "tests/test_new.py"}}',
        b'{"tool_input": {"file_path": "tests/test_new.py"}, "cwd": "."}',
    ],
)
def test_unclear_input_is_blocked(project: Path, stdin: bytes) -> None:
    message = assert_blocked(run_hook(project, stdin))
    assert "no se ha podido comprobar qué archivo" in message


@pytest.mark.parametrize("file_path", ["~/notes.py", " /outside.py"])
def test_path_the_tool_could_rewrite_is_blocked(project: Path, file_path: str) -> None:
    assert_blocked(run_edit(project, file_path, cwd=project / "tests"))


def test_tester_agent_blocks_when_the_hook_cannot_start() -> None:
    header = TESTER_AGENT.read_text(encoding="utf-8").split("---")[1]
    assert 'matcher: "Edit|Write"' in header
    assert "${CLAUDE_PROJECT_DIR}/.claude/hooks/tests_only.py" in header
    assert "onFailure: block" in header
