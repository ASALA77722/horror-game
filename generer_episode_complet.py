#!/usr/bin/env python3
"""Génère les 40 voix MP3 de CINQ et assemble episode_complet.mp3.

Exemples :
    python -m pip install -r requirements-audio.txt
    python generer_episode_complet.py
    python generer_episode_complet.py --dry-run
    python generer_episode_complet.py --backend edge
    python generer_episode_complet.py --backend piper --models-dir audio_output/models

Le mode automatique préfère Piper (voix françaises locales, sans service en
ligne). Les modèles sont téléchargés une seule fois depuis le miroir GitHub
indiqué ci-dessous. Le mode Edge utilise les voix Microsoft du jeu et nécessite
Internet. Les fichiers individuels vont dans public/audio ; l’épisode est
également copié dans audio_output, comme dans le script fourni.
"""

import argparse
import asyncio
import hashlib
import importlib
import io
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import urllib.request
import warnings
import wave

from generer_audio import DIALOGUES, OUTPUT_DIR, VOICE_PARAMS, VOICES, lines_for

ROOT = Path(__file__).resolve().parent
AUDIO_OUTPUT = ROOT / "audio_output"
EPISODE_NAME = "episode_complet.mp3"
MIRROR = "https://api.github.com/repos/arkdevuk/Webpiper/contents/voices/"
SAMPLE_RATE = 44100
BITRATE = "128k"

# Les cinq chiffres restent cinq fichiers indépendants pour le jeu. Ils sont
# regroupés dans le seul passage « décompte » de l’épisode (36 passages, 40 voix).
COUNT = ("un", "deux", "trois", "quatre", "cinq")
EPISODE_ORDER = (
    "intro", "driver", "bus-observation", "observed", "count", COUNT,
    "forgotten", "bus-exit", "wake-where", "wake-elise", "children", "question",
    "tape", "cassette-code", "recognition", "imitation", "next", "open", "why",
    "hiding", "breath", "place", "beside", "behind", "exit", "gone", "remember",
    "play", "old-building", "key", "again", "found", "wait", "eyes", "rescue",
    "thanks",
)

# Nom, identifiant du locuteur, vitesse Piper (plus grand = plus lent), hauteur
# en demi-tons et intensité des variations. Siwis est féminine ; Jessica et
# Pierre sont les deux locuteurs identifiés du corpus UPMC. MLS 1840 et 10065
# sont des locuteurs masculins distincts, utilisés pour le conducteur/cassette.
LOCAL_VOICES = {
    "MADAME_VEYRE": ("siwis-medium", None, 1.13, -2.0, .55, .65),
    "PERE_THOMAS": ("upmc-medium", 1, 1.00, 0.0, .50, .40),
    "FILLE_ELISE": ("upmc-medium", 0, 1.04, 1.5, .50, .40),
    "CONDUCTEUR_BUS": ("mls-medium", 0, .65, 0.0, .55, .60),
    "NARRATEUR": ("mls-medium", 13, .82, -.5, .55, .60),
    "ENFANTS_VOIX": ("upmc-medium", 0, 1.03, 3.0, .50, .40),
}

# Git blob SHA-1 et taille des modèles du miroir public. Cela permet de valider
# le téléchargement et de réutiliser un cache existant sans le télécharger à neuf.
MODELS = {
    "siwis-medium": {
        ".onnx": (63201294, "55c9ba57ce3f3c58a61887d54f390403623205d8"),
        ".onnx.json": (4875, "ecb3b00cc2fc9e72ba9c5dcc5edeb717a05fa9aa"),
    },
    "upmc-medium": {
        ".onnx": (76733615, "5b96ab2c451220c8589902486d0fc92f3320245a"),
        ".onnx.json": (4996, "ad64e0d4727318ffc0ab4caad0d02f944686ee24"),
    },
    "mls-medium": {
        ".onnx": (76733750, "438463bf8420a4d20a411d15ae834c30d64d1bdd"),
        ".onnx.json": (7036, "1d116b39932174613709e8ed25dd98879d6fb61b"),
    },
}


def flatten_episode():
    return [file_id for item in EPISODE_ORDER for file_id in (item if isinstance(item, tuple) else (item,))]


def episode_entries():
    lookup = {file_id: (character, text) for character, file_id, text in lines_for()}
    return [(lookup[item[0]][0] if isinstance(item, tuple) else lookup[item][0], item,
             " ".join(lookup[file_id][1] for file_id in item) if isinstance(item, tuple) else lookup[item][1])
            for item in EPISODE_ORDER]


def available(module):
    try:
        return importlib.import_module(module)
    except ImportError:
        return None


def choose_backend(name):
    if name == "auto":
        if available("piper_tts") or available("piper"):
            return "piper"
        if available("edge_tts"):
            return "edge"
        raise RuntimeError("Installez les dépendances : python -m pip install -r requirements-audio.txt")
    return name


def find_ffmpeg():
    binary = shutil.which("ffmpeg")
    if binary:
        return binary
    imageio = available("imageio_ffmpeg")
    if imageio:
        return imageio.get_ffmpeg_exe()
    raise RuntimeError("FFmpeg est introuvable. Installez les dépendances : python -m pip install -r requirements-audio.txt")


def audio_tools():
    ffmpeg = find_ffmpeg()
    with warnings.catch_warnings():
        warnings.filterwarnings("ignore", message="Couldn't find ffmpeg or avconv")
        try:
            from pydub import AudioSegment
            from pydub.silence import detect_leading_silence
        except ImportError as error:
            raise RuntimeError("pydub est absent. Installez : python -m pip install -r requirements-audio.txt") from error
    AudioSegment.converter = ffmpeg
    return AudioSegment, detect_leading_silence, ffmpeg


def git_blob_sha(path):
    digest = hashlib.sha1(f"blob {path.stat().st_size}\0".encode("ascii"))
    with path.open("rb") as source:
        for block in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def download_model(name, models_dir, offline=False):
    models_dir = Path(models_dir)
    models_dir.mkdir(parents=True, exist_ok=True)
    for suffix, (size, digest) in MODELS[name].items():
        target = models_dir / f"fr_FR-{name}{suffix}"
        if target.is_file() and target.stat().st_size == size and git_blob_sha(target) == digest:
            continue
        if offline:
            raise RuntimeError(f"Modèle absent du cache hors ligne : {target}")
        temporary = target.with_suffix(target.suffix + ".part")
        url = MIRROR + target.name
        request = urllib.request.Request(url, headers={
            "Accept": "application/vnd.github.raw+json", "User-Agent": "CINQ-audio-generator/1.0",
        })
        try:
            print(f"Téléchargement du modèle : {target.name}", flush=True)
            with urllib.request.urlopen(request, timeout=90) as response, temporary.open("wb") as destination:
                if response.status != 200:
                    raise RuntimeError(f"HTTP {response.status}")
                shutil.copyfileobj(response, destination, 1024 * 1024)
            if temporary.stat().st_size != size or git_blob_sha(temporary) != digest:
                raise RuntimeError(f"intégrité du modèle invalide : {target.name}")
            os.replace(temporary, target)
        finally:
            temporary.unlink(missing_ok=True)
    return models_dir / f"fr_FR-{name}.onnx"


def pitch_shift(segment, semitones, ffmpeg, tempo=1.0):
    if not semitones and tempo == 1:
        return segment
    factor = 2 ** (semitones / 12)
    filters = f"asetrate={segment.frame_rate * factor:.6f},aresample={segment.frame_rate},atempo={tempo / factor:.8f}"
    command = [ffmpeg, "-v", "error", "-f", "s16le", "-ar", str(segment.frame_rate), "-ac", "1", "-i", "pipe:0",
               "-af", filters, "-f", "wav", "-acodec", "pcm_s16le", "pipe:1"]
    process = subprocess.run(command, input=segment.raw_data, capture_output=True, check=True)
    from pydub import AudioSegment
    return AudioSegment.from_file(io.BytesIO(process.stdout), format="wav")


def tidy(segment, file_id, tools):
    AudioSegment, detect_silence, _ = tools
    segment = segment.set_channels(1).set_frame_rate(SAMPLE_RATE).set_sample_width(2)
    if not len(segment) or segment.max_dBFS == -float("inf"):
        raise RuntimeError("la synthèse a renvoyé un fichier silencieux")
    threshold = max(-48, segment.dBFS - 22)
    leading = detect_silence(segment, silence_threshold=threshold, chunk_size=10)
    trailing = detect_silence(segment.reverse(), silence_threshold=threshold, chunk_size=10)
    if leading + trailing < len(segment):
        segment = segment[leading:len(segment) - trailing]
    segment = segment.apply_gain(-3.0 - segment.max_dBFS)
    if len(segment) < 60:
        raise RuntimeError("la synthèse a renvoyé moins de 60 ms de voix")
    segment = segment.fade_in(min(18, len(segment) // 4)).fade_out(min(60, len(segment) // 4))
    return AudioSegment.silent(duration=180) + segment + AudioSegment.silent(duration=350 if file_id in COUNT else 260)


class PiperBackend:
    def __init__(self, models_dir, offline, tools):
        self.models_dir = models_dir
        self.offline = offline
        self.tools = tools
        self.voices = {}
        self.piper = available("piper_tts") or available("piper")
        if not self.piper:
            raise RuntimeError("piper-tts est absent. Installez : python -m pip install -r requirements-audio.txt")
        try:
            import onnxruntime
        except ImportError as error:
            raise RuntimeError("onnxruntime est absent. Réinstallez piper-tts.") from error
        self.onnxruntime = onnxruntime

    def voice(self, name):
        if name not in self.voices:
            model = download_model(name, self.models_dir, self.offline)
            config = self.piper.PiperConfig.from_dict(json.loads(Path(str(model) + ".json").read_text(encoding="utf-8")))
            options = self.onnxruntime.SessionOptions()
            options.intra_op_num_threads = 2
            options.inter_op_num_threads = 1
            session = self.onnxruntime.InferenceSession(str(model), sess_options=options, providers=["CPUExecutionProvider"])
            self.voices[name] = self.piper.PiperVoice(session=session, config=config)
        return self.voices[name]

    def render(self, text, name, speaker, speed, noise, noise_w, sentence_silence=.18):
        audio = io.BytesIO()
        with wave.open(audio, "wb") as output:
            self.voice(name).synthesize_wav(text, output, self.piper.SynthesisConfig(
                speaker_id=speaker, length_scale=speed, noise_scale=noise, noise_w_scale=noise_w,
                sentence_silence=sentence_silence, volume=.9,
            ))
        audio.seek(0)
        return self.tools[0].from_file(audio, format="wav").set_channels(1).set_frame_rate(SAMPLE_RATE)

    async def generate(self, character, file_id, text):
        name, speaker, speed, pitch, noise, noise_w = LOCAL_VOICES[character]
        if file_id in COUNT:
            speed = 1.20
        sentence_silence = .4 if file_id == "intro" else .25 if file_id in ("tape", "cassette-code", "bus-exit") else .18
        tempo = .75 if file_id in ("intro", "thanks", "children") else .72 if file_id == "imitation" else .8 if character == "FILLE_ELISE" else 1.0
        segment = self.render(text, name, speaker, speed, noise, noise_w, sentence_silence)
        segment = pitch_shift(segment, pitch, self.tools[2], tempo)
        if file_id == "children":
            # Deux voix féminines distinctes, légèrement décalées, pour les enfants.
            second = self.render(text, "siwis-medium", None, 1.08, .55, .65, .25)
            second = pitch_shift(second, 2.0, self.tools[2], tempo)
            segment = segment.overlay(second - 8, position=90)
        return tidy(segment, file_id, self.tools)


class EdgeBackend:
    def __init__(self, tools):
        self.tools = tools
        self.edge = available("edge_tts")
        if not self.edge:
            raise RuntimeError("edge-tts est absent. Installez : python -m pip install -r requirements-audio.txt")

    async def generate(self, character, file_id, text):
        with tempfile.TemporaryDirectory(prefix="cinq-edge-") as directory:
            path = Path(directory) / f"{file_id}.mp3"
            speech = self.edge.Communicate(text=text, voice=VOICES[character], **VOICE_PARAMS[character])
            await speech.save(str(path))
            if not path.is_file() or not path.stat().st_size:
                raise RuntimeError("Microsoft n’a pas renvoyé de données audio")
            segment = decode_mp3(path, self.tools)
        return tidy(segment, file_id, self.tools)


def export(segment, target, title):
    target = Path(target)
    target.parent.mkdir(parents=True, exist_ok=True)
    temporary = target.with_suffix(target.suffix + ".part")
    try:
        segment.export(str(temporary), format="mp3", codec="libmp3lame", bitrate=BITRATE,
                       tags={"title": title, "artist": "CINQ", "album": "CINQ — Ne lui réponds jamais"})
        if not temporary.is_file() or temporary.stat().st_size < 100:
            raise RuntimeError("l’encodage MP3 n’a produit aucun son")
        os.replace(temporary, target)
    finally:
        temporary.unlink(missing_ok=True)


def decode_mp3(path, tools):
    path = Path(path)
    if not path.is_file() or not path.stat().st_size:
        raise RuntimeError(f"MP3 manquant : {path}")
    process = subprocess.run([tools[2], "-v", "error", "-i", str(path), "-vn", "-f", "wav",
                              "-acodec", "pcm_s16le", "pipe:1"], capture_output=True, check=True)
    return tools[0].from_file(io.BytesIO(process.stdout), format="wav")


def read_mp3(path, tools):
    return decode_mp3(path, tools)


def copy_episode(source, destination):
    source, destination = Path(source), Path(destination)
    if source.resolve() == destination.resolve():
        return
    destination.parent.mkdir(parents=True, exist_ok=True)
    temporary = destination.with_suffix(destination.suffix + ".part")
    try:
        shutil.copy2(source, temporary)
        os.replace(temporary, destination)
    finally:
        temporary.unlink(missing_ok=True)


async def generate_all(output_dir=OUTPUT_DIR, audio_output=AUDIO_OUTPUT, character=None, force=False,
                       dry_run=False, backend="auto", models_dir=None, offline=False, episode_only=False,
                       pause_ms=600, episode_output=None, tools=None):
    output_dir, audio_output = Path(output_dir), Path(audio_output)
    episode_output = Path(episode_output) if episode_output else output_dir / EPISODE_NAME
    models_dir = Path(models_dir) if models_dir else Path(os.environ.get("PIPER_MODELS_DIR", audio_output / "models"))
    lines = lines_for(character)
    if dry_run:
        for key, file_id, text in lines:
            print(f"{key:15} {file_id}.mp3  {VOICES[key]}  {text}")
        print(f"{len(lines)} réplique(s) ; {len(EPISODE_ORDER)} passages dans l’épisode ; aucun appel réseau.")
        if not character:
            print(f"Épisode : {episode_output} ; copie : {audio_output / EPISODE_NAME}")
        return 0
    if pause_ms < 0:
        raise ValueError("--pause-ms doit être positif ou nul")
    if set(flatten_episode()) != {file_id for _, file_id, _ in lines_for()} or len(flatten_episode()) != 40:
        raise RuntimeError("l’ordre de l’épisode ne correspond pas aux 40 répliques du jeu")
    tools = tools or audio_tools()
    selected = choose_backend(backend)
    engine = PiperBackend(models_dir, offline, tools) if selected == "piper" else EdgeBackend(tools)
    print(f"Moteur : {selected} ; voix : {len(lines)}", flush=True)
    segments = {}
    completed = skipped = failed = 0
    for key, file_id, text in lines:
        target = (audio_output if episode_only else output_dir) / f"{file_id}.mp3"
        try:
            if target.is_file() and target.stat().st_size and not force:
                segment = read_mp3(target, tools)
                if segment.max_dBFS == -float("inf"):
                    raise RuntimeError("MP3 existant silencieux ; utilisez --force")
                skipped += 1
                print(f"Déjà présent : {target.name}", flush=True)
            else:
                segment = await engine.generate(key, file_id, text)
                export(segment, target, f"{key} — {file_id}")
                completed += 1
                print(f"Généré : {target.name} ({key})", flush=True)
            segments[file_id] = segment
        except Exception as error:
            failed += 1
            print(f"Échec : {target.name} — {error}", file=sys.stderr, flush=True)
    if failed:
        print(f"{completed} généré(s), {skipped} déjà présent(s), {failed} échec(s).", file=sys.stderr)
        return 1
    if not character:
        episode = tools[0].empty()
        for index, item in enumerate(EPISODE_ORDER):
            if index:
                episode += tools[0].silent(duration=pause_ms)
            for digit_index, file_id in enumerate(item if isinstance(item, tuple) else (item,)):
                if digit_index:
                    episode += tools[0].silent(duration=max(pause_ms, 900))
                episode += segments[file_id]
        export(episode, episode_output, "CINQ — Épisode complet")
        copy_episode(episode_output, audio_output / EPISODE_NAME)
        print(f"Épisode : {episode_output} ({len(episode) / 1000:.1f} s)", flush=True)
    print(f"{completed} généré(s), {skipped} déjà présent(s), {failed} échec(s). Dossier : {output_dir}")
    return 0


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--output-dir", type=Path, default=OUTPUT_DIR, help="Dossier des fichiers du jeu (défaut : public/audio)")
    parser.add_argument("--audio-output", type=Path, default=AUDIO_OUTPUT, help="Dossier de travail/copie de l’épisode (défaut : audio_output)")
    parser.add_argument("--episode-output", type=Path, help="Chemin de l’épisode (défaut : dossier du jeu/episode_complet.mp3)")
    parser.add_argument("--backend", choices=("auto", "piper", "edge"), default="auto", help="Piper hors ligne par défaut, Edge sur demande")
    parser.add_argument("--models-dir", type=Path, help="Cache des modèles Piper (défaut : audio_output/models)")
    parser.add_argument("--offline", action="store_true", help="Interdit le téléchargement des modèles Piper manquants")
    parser.add_argument("--character", choices=VOICES, help="Générer seulement une voix, sans modifier l’épisode")
    parser.add_argument("--episode-only", action="store_true", help="Générer les fichiers intermédiaires seulement dans audio_output")
    parser.add_argument("--pause-ms", type=int, default=600, help="Silence entre passages de l’épisode (défaut : 600 ms)")
    parser.add_argument("--force", action="store_true", help="Remplacer les MP3 déjà présents")
    parser.add_argument("--dry-run", action="store_true", help="Afficher les répliques sans installer ni contacter de service")
    args = parser.parse_args(argv)
    try:
        return asyncio.run(generate_all(args.output_dir, args.audio_output, args.character, args.force,
                                       args.dry_run, args.backend, args.models_dir, args.offline, args.episode_only,
                                       args.pause_ms, args.episode_output))
    except (ValueError, RuntimeError, OSError, subprocess.CalledProcessError) as error:
        print(f"Erreur : {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
