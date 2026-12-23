import asyncio
import csv
import importlib.util
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("generer_audio", ROOT / "generer_audio.py")
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


class AudioGeneratorTests(unittest.TestCase):
    def test_all_lines_match_game_manifest_and_have_unique_filenames(self):
        with (ROOT / "AUDIO_MANIFEST.csv").open(encoding="utf-8", newline="") as source:
            manifest = {row["fichier"]: row["description_ou_texte"] for row in csv.DictReader(source, delimiter=";") if row["categorie"] == "Voix"}
        lines = MODULE.lines_for()
        self.assertEqual(len(lines), 40)
        self.assertEqual(len({file_id for _, file_id, _ in lines}), 40)
        self.assertEqual({f"{file_id}.wav" for _, file_id, _ in lines}, set(manifest))
        for _, file_id, text in lines:
            self.assertEqual(text, manifest[f"{file_id}.wav"])
        self.assertEqual([file_id for _, file_id, _ in MODULE.lines_for("MADAME_VEYRE")][1:6], ["un", "deux", "trois", "quatre", "cinq"])

    def test_voices_are_distinct_and_mamie_is_feminine(self):
        self.assertEqual(len(MODULE.VOICES), 6)
        self.assertEqual(len(set(MODULE.VOICES.values())), 6)
        self.assertEqual(MODULE.VOICES["MADAME_VEYRE"], "fr-FR-DeniseNeural")
        self.assertEqual(MODULE.VOICES["CONDUCTEUR_BUS"], "fr-FR-HenriNeural")
        self.assertEqual(MODULE.VOICES["NARRATEUR"], "fr-FR-ClaudeNeural")
        self.assertEqual(MODULE.VOICES["ENFANTS_VOIX"], "fr-FR-EloiseNeural")

    def test_dry_run_does_not_require_edge_tts_or_write_files(self):
        with tempfile.TemporaryDirectory() as directory:
            result = subprocess.run([sys.executable, str(ROOT / "generer_audio.py"), "--dry-run", "--output-dir", directory], capture_output=True, text=True, check=True)
            self.assertIn("40 réplique(s)", result.stdout)
            self.assertIn("driver.mp3", result.stdout)
            self.assertIn("cassette-code.mp3", result.stdout)
            self.assertEqual(list(Path(directory).iterdir()), [])

    def test_generation_skips_existing_files_and_writes_atomic_mp3(self):
        calls = []

        class FakeCommunicate:
            def __init__(self, **kwargs):
                calls.append(kwargs)

            async def save(self, path):
                Path(path).write_bytes(b"fake-mp3")

        with tempfile.TemporaryDirectory() as directory:
            result = asyncio.run(MODULE.generate_all(directory, "CONDUCTEUR_BUS", communicator=FakeCommunicate))
            self.assertEqual(result, 0)
            self.assertEqual((Path(directory) / "driver.mp3").read_bytes(), b"fake-mp3")
            self.assertEqual(len(calls), 1)
            self.assertEqual(calls[0]["voice"], "fr-FR-HenriNeural")
            result = asyncio.run(MODULE.generate_all(directory, "CONDUCTEUR_BUS", communicator=FakeCommunicate))
            self.assertEqual(result, 0)
            self.assertEqual(len(calls), 1)
            self.assertFalse((Path(directory) / "driver.mp3.part").exists())


if __name__ == "__main__":
    unittest.main()
