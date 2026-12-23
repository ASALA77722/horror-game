import asyncio
import contextlib
import csv
import importlib.util
import io
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("generer_episode_complet", ROOT / "generer_episode_complet.py")
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


class FakeSegment:
    def __init__(self, data=b""):
        self.data = data
        self.max_dBFS = -3

    def __add__(self, other):
        return FakeSegment(self.data + other.data)

    def __len__(self):
        return len(self.data)

    @classmethod
    def empty(cls):
        return cls()

    @classmethod
    def silent(cls, duration):
        return cls(b"_" * duration)

    @classmethod
    def from_file(cls, path, **kwargs):
        return cls(path.read() if hasattr(path, "read") else Path(path).read_bytes())

    def export(self, path, **kwargs):
        Path(path).write_bytes(self.data)


class FakeBackend:
    def __init__(self, *args):
        self.calls = []

    async def generate(self, character, file_id, text):
        self.calls.append((character, file_id, text))
        return FakeSegment(("<" + file_id + ">").encode() + b"x" * 120)


class EpisodeGeneratorTests(unittest.TestCase):
    def test_order_has_36_passages_and_all_40_unique_game_lines(self):
        with (ROOT / "AUDIO_MANIFEST.csv").open(encoding="utf-8", newline="") as source:
            manifest = {row["fichier"]: row["description_ou_texte"] for row in csv.DictReader(source, delimiter=";") if row["categorie"] == "Voix"}
        self.assertEqual(len(MODULE.EPISODE_ORDER), 36)
        self.assertEqual(len(MODULE.flatten_episode()), 40)
        self.assertEqual(len(set(MODULE.flatten_episode())), 40)
        self.assertEqual({f"{file_id}.wav" for file_id in MODULE.flatten_episode()}, set(manifest))
        entries = MODULE.episode_entries()
        self.assertEqual(entries[5], ("MADAME_VEYRE", ("un", "deux", "trois", "quatre", "cinq"), "Un… Deux… Trois… Quatre… Cinq…"))
        for character, item, text in entries:
            if isinstance(item, tuple):
                self.assertEqual(text, " ".join(manifest[f"{file_id}.wav"] for file_id in item))
            else:
                self.assertEqual(text, manifest[f"{item}.wav"])
            self.assertIn(character, MODULE.VOICES)

    def test_dry_run_is_dependency_free_and_writes_nothing(self):
        with tempfile.TemporaryDirectory() as directory:
            result = subprocess.run([sys.executable, str(ROOT / "generer_episode_complet.py"), "--dry-run", "--output-dir", directory, "--audio-output", directory], capture_output=True, text=True, check=True)
            self.assertIn("40 réplique(s) ; 36 passages", result.stdout)
            self.assertIn("episode_complet.mp3", result.stdout)
            self.assertIn("driver.mp3", result.stdout)
            self.assertEqual(list(Path(directory).iterdir()), [])

    def test_generation_creates_individual_files_and_one_ordered_episode(self):
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory) / "public"
            audio = Path(directory) / "audio_output"
            with patch.object(MODULE, "PiperBackend", FakeBackend), contextlib.redirect_stdout(io.StringIO()):
                result = asyncio.run(MODULE.generate_all(output, audio, backend="piper", pause_ms=10, tools=(FakeSegment, None, "fake")))
            self.assertEqual(result, 0)
            self.assertEqual(len(list(output.glob("*.mp3"))), 41)
            episode = (output / MODULE.EPISODE_NAME).read_bytes()
            self.assertEqual(episode, (audio / MODULE.EPISODE_NAME).read_bytes())
            for file_id in MODULE.flatten_episode():
                self.assertTrue((output / f"{file_id}.mp3").is_file())
            offsets = [episode.index(("<" + file_id + ">").encode()) for file_id in MODULE.flatten_episode()]
            self.assertEqual(offsets, sorted(offsets))
            self.assertFalse(list(output.glob("*.part")))

    def test_git_blob_integrity_hash(self):
        with tempfile.TemporaryDirectory() as directory:
            target = Path(directory) / "test"
            target.write_bytes(b"hello\n")
            self.assertEqual(MODULE.git_blob_sha(target), "ce013625030ba8dba906f756967f9e9ca394464a")


if __name__ == "__main__":
    unittest.main()
