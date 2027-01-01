"""Set up or verify shared project instructions and skills (Python 3.11+)."""

import argparse
import os
import stat
import subprocess
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def is_link(info: os.stat_result) -> bool:
    return stat.S_ISLNK(info.st_mode) or bool(
        getattr(info, "st_file_attributes", 0) & stat.FILE_ATTRIBUTE_REPARSE_POINT
    )


def require_directory(path: Path) -> None:
    info = path.lstat()
    if is_link(info) or not stat.S_ISDIR(info.st_mode):
        raise ValueError(f"Expected a real directory at {path}")


def verify_instructions() -> None:
    for name in ("AGENTS.md", "CLAUDE.md"):
        path = ROOT / name
        info = path.lstat()
        if is_link(info) or not stat.S_ISREG(info.st_mode):
            raise ValueError(f"Expected a regular file at {name}")
        lines = path.read_text(encoding="utf-8").splitlines()
        if name == "AGENTS.md" and not any(line.strip() for line in lines):
            raise ValueError("AGENTS.md is empty")
        if name == "CLAUDE.md" and lines != ["@AGENTS.md"]:
            raise ValueError("CLAUDE.md must contain only @AGENTS.md")


def ensure_skills(setup: bool) -> None:
    source = ROOT / ".agents" / "skills"
    link = ROOT / ".claude" / "skills"
    require_directory(source.parent)
    require_directory(source)
    if setup:
        link.parent.mkdir(exist_ok=True)
    require_directory(link.parent)

    # lstat also sees dangling links. Never remove an existing entry.
    try:
        info = link.lstat()
    except FileNotFoundError:
        if not setup:
            raise ValueError("Missing .claude/skills. Run --setup first.") from None
        if os.name == "nt":
            # Only constant relative paths reach the command interpreter.
            subprocess.run(
                ["cmd.exe", "/d", "/c", "mklink", "/J", "skills", r"..\.agents\skills"],
                cwd=link.parent, check=True, capture_output=True,
            )
        else:
            link.symlink_to("../.agents/skills", target_is_directory=True)
        info = link.lstat()

    if not is_link(info):
        raise ValueError("Refusing to overwrite existing .claude/skills")
    target = link.parent / os.readlink(link)
    if not target.samefile(source):
        raise ValueError(".claude/skills must point to .agents/skills")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--setup", action="store_true", help="create the missing skills link")
    mode.add_argument("--check", action="store_true", help="verify without writing")
    args = parser.parse_args()
    try:
        verify_instructions()
        ensure_skills(args.setup)
    except (OSError, ValueError, subprocess.CalledProcessError) as error:
        print(f"AI harness: {error}", file=sys.stderr)
        return 1
    print("Shared instructions and skills OK")
    return 0


if __name__ == "__main__":
    sys.exit(main())
