"""PreToolUse hook: stops the tester agent when it edits files outside the test folders.

Registered in .claude/agents/tester.md. It only sees Edit and Write calls, not
files written through Bash.
"""

import json
import sys
from pathlib import Path

# From this file, not from the working directory, which the agent can change.
PROJECT_ROOT = Path(__file__).resolve().parents[2]
ALLOWED_FOLDERS = ("tests", "frontend/tests")


def resolve_target(payload: dict[str, object]) -> Path:
    """Return the real path of the file to edit, or raise if it is not clear."""
    tool_input = payload["tool_input"]
    if not isinstance(tool_input, dict):
        raise ValueError("tool_input is not an object")
    file_path = tool_input["file_path"]
    if not isinstance(file_path, str) or not file_path:
        raise ValueError("file_path is not a path")
    # The tool could trim or expand these and write somewhere else.
    if file_path != file_path.strip() or file_path.startswith("~"):
        raise ValueError("file_path is ambiguous")

    target = Path(file_path)
    if not target.is_absolute():
        cwd = payload["cwd"]
        if not isinstance(cwd, str) or not Path(cwd).is_absolute():
            raise ValueError("cwd is not an absolute path")
        target = Path(cwd) / target
    return target.resolve()


def is_allowed(target: Path) -> bool:
    # The folders are not resolved: if one were a link, its content is elsewhere.
    return any(target.is_relative_to(PROJECT_ROOT / name) for name in ALLOWED_FOLDERS)


def block(problem: str) -> None:
    folders = " y ".join(f"{name}/" for name in ALLOWED_FOLDERS)
    message = (
        f"Se ha detenido al agente tester: {problem} "
        f"Solo puede crear o editar archivos en {folders}."
    )
    # "deny" blocks the call and "continue" stops the agent: both are needed.
    decision = {
        "continue": False,
        "stopReason": message,
        "systemMessage": message,
        "hookSpecificOutput": {
            "hookEventName": "PreToolUse",
            "permissionDecision": "deny",
            "permissionDecisionReason": message,
        },
    }
    # json.dumps escapes non-ASCII characters, so any Windows code page is safe.
    print(json.dumps(decision))


def main() -> None:
    try:
        # Bytes, because Windows would not decode stdin as UTF-8.
        target = resolve_target(json.loads(sys.stdin.buffer.read()))
        allowed = is_allowed(target)
    except Exception as error:
        block(
            "no se ha podido comprobar qué archivo quería cambiar "
            f"({type(error).__name__})."
        )
        return

    if not allowed:
        inside_project = target.is_relative_to(PROJECT_ROOT)
        shown = target.relative_to(PROJECT_ROOT) if inside_project else target
        block(f"quería cambiar «{shown.as_posix()}».")


if __name__ == "__main__":
    main()
