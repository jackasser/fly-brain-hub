"""Exercise the CLI only in disposable project directories."""

import os
import shutil
import stat
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


class HarnessTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name) / "sample project"
        self.source = self.root / ".agents" / "skills"
        self.source.mkdir(parents=True)
        self.link = self.root / ".claude" / "skills"
        self.script = self.root / "tools" / "ai_harness.py"
        self.script.parent.mkdir()
        shutil.copyfile(Path(__file__).with_name("ai_harness.py"), self.script)
        (self.root / "AGENTS.md").write_text("Instructions\n")
        (self.root / "CLAUDE.md").write_text("@AGENTS.md\n")

    def cli(self, option, expected=0):
        result = subprocess.run(
            [sys.executable, self.script, option],
            cwd=self.root.parent,
            capture_output=True,
        )
        self.assertEqual(result.returncode, expected, result.stderr)
        self.assertNotIn(b"Traceback", result.stderr)

    def test_check_does_not_create_and_setup_is_idempotent(self):
        self.cli("--check", 1)
        self.assertFalse(self.link.parent.exists())
        self.cli("--setup")
        before = self.link.lstat()
        if os.name == "nt":
            self.assertTrue(before.st_file_attributes & stat.FILE_ATTRIBUTE_REPARSE_POINT)
            self.assertEqual(before.st_reparse_tag, stat.IO_REPARSE_TAG_MOUNT_POINT)
        else:
            self.assertEqual(os.readlink(self.link), "../.agents/skills")
        self.assertTrue(self.link.samefile(self.source))
        self.cli("--setup")
        self.cli("--check")
        self.assertTrue(os.path.samestat(before, self.link.lstat()))

    def test_preserve_directory_and_file(self):
        self.link.mkdir(parents=True)
        marker = self.link / "keep"
        marker.write_bytes(b"original")
        for option in ("--setup", "--check"):
            self.cli(option, 1)
            self.assertEqual(marker.read_bytes(), b"original")
        marker.unlink()
        self.cli("--setup", 1)
        self.link.rmdir()
        self.link.write_bytes(b"original")
        for option in ("--setup", "--check"):
            self.cli(option, 1)
            self.assertEqual(self.link.read_bytes(), b"original")

    def test_preserve_wrong_and_dangling_links(self):
        other = self.root / "other"
        other.mkdir()
        if os.name == "nt":
            subprocess.run(
                ["cmd.exe", "/d", "/c", "mklink", "/J", ".claude", "other"],
                cwd=self.root, check=True, capture_output=True,
            )
        else:
            self.link.parent.symlink_to(other, target_is_directory=True)
        self.cli("--setup", 1)
        self.assertFalse((other / "skills").exists())
        moved = self.root / "moved"
        self.link.parent.rename(moved)
        self.link.parent.mkdir()
        moved.rename(self.link)
        target = os.readlink(self.link)
        for option in ("--setup", "--check"):
            self.cli(option, 1)
            self.assertEqual(os.readlink(self.link), target)
        other.rmdir()
        for option in ("--setup", "--check"):
            self.cli(option, 1)
            self.assertEqual(os.readlink(self.link), target)

    def test_require_instructions_and_source(self):
        self.cli("--setup")
        for path in (self.source, self.root / "AGENTS.md", self.root / "CLAUDE.md"):
            with self.subTest(path=path):
                saved = path.rename(path.with_suffix(".old"))
                self.cli("--check", 1)
                self.cli("--setup", 1)
                saved.rename(path)
        (self.root / "CLAUDE.md").write_text("@AGENTS.md\nextra\n")
        self.cli("--check", 1)


if __name__ == "__main__":
    unittest.main()
