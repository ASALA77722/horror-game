#!/usr/bin/env python3
"""Génère les 40 répliques MP3 de CINQ avec Microsoft Edge TTS.

Usage :
    python -m pip install -r requirements-audio.txt
    python generer_audio.py
    python generer_audio.py --dry-run
    python generer_audio.py --character CONDUCTEUR_BUS

Par défaut les fichiers sont écrits dans public/audio, avec les noms attendus
par le jeu. Les WAV existants ne sont jamais modifiés. Le service Microsoft
requiert une connexion Internet ; --dry-run ne contacte aucun serveur.
"""

import argparse
import asyncio
import importlib
import os
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent
OUTPUT_DIR = ROOT / "public" / "audio"

# Les voix sont françaises et distinctes ; la mamie est une voix féminine.
VOICES = {
    "MADAME_VEYRE": "fr-FR-DeniseNeural",
    "PERE_THOMAS": "fr-FR-RemyMultilingualNeural",
    "FILLE_ELISE": "fr-FR-VivienneMultilingualNeural",
    "CONDUCTEUR_BUS": "fr-FR-HenriNeural",
    "NARRATEUR": "fr-FR-ClaudeNeural",
    "ENFANTS_VOIX": "fr-FR-EloiseNeural",
}

VOICE_PARAMS = {
    "MADAME_VEYRE": {"rate": "-15%", "pitch": "-20Hz"},
    "PERE_THOMAS": {"rate": "+5%", "pitch": "+0Hz"},
    "FILLE_ELISE": {"rate": "-5%", "pitch": "+15Hz"},
    "CONDUCTEUR_BUS": {"rate": "+0%", "pitch": "+0Hz"},
    "NARRATEUR": {"rate": "-5%", "pitch": "+0Hz"},
    "ENFANTS_VOIX": {"rate": "-10%", "pitch": "+25Hz"},
}

# (nom de fichier sans extension, texte exact du jeu)
DIALOGUES = {
    "MADAME_VEYRE": [
        ("count", "Je vais compter jusqu’à cinq."),
        ("un", "Un…"),
        ("deux", "Deux…"),
        ("trois", "Trois…"),
        ("quatre", "Quatre…"),
        ("cinq", "Cinq…"),
        ("question", "Combien êtes-vous ?"),
        ("found", "Trouvé."),
        ("observed", "Tu ne retrouveras pas ta fille, Thomas."),
        ("why", "Pourquoi tu cours ?"),
        ("hiding", "Je sais que tu es là…"),
        ("again", "Tu ne l’emmèneras pas."),
        ("remember", "Tu crois qu’elle t’attend encore ?"),
        ("play", "Je voulais simplement jouer."),
        ("breath", "Tu respires trop fort."),
        ("place", "Tu te caches toujours au même endroit."),
        ("beside", "Je suis juste à côté."),
        ("behind", "Ne regarde pas derrière toi."),
        ("exit", "Tu peux sortir maintenant."),
        ("gone", "Elle est partie."),
        ("forgotten", "Tu es venu pour ta fille…"),
        ("wait", "Elle t’attend depuis longtemps."),
        ("eyes", "Tu peux ouvrir les yeux maintenant."),
        ("old-building", "Tu crois que la voix est la sienne ?"),
    ],
    "PERE_THOMAS": [
        ("recognition", "Élise… je vais te sortir de là."),
        ("bus-exit", "La maison de Madame Veyre est au-delà de l’école. Je dois retrouver Élise."),
        ("key", "La clé de la cage. Je peux maintenant libérer Élise."),
        ("bus-observation", "La vieille dame marche à la même vitesse que le bus."),
        ("wake-where", "Où… suis-je ?"),
        ("wake-elise", "Élise… je dois me lever."),
    ],
    "FILLE_ELISE": [
        ("intro", "Papa… c’est Élise. La vieille dame m’a enfermée dans une cage. Elle habite la maison au bout de la route. S’il te plaît… viens me chercher."),
        ("rescue", "Papa ! Je savais que tu viendrais."),
        ("imitation", "Papa, c’est moi."),
        ("next", "Je suis cachée dans la pièce à côté."),
        ("open", "Ouvre-moi, j’ai peur."),
        ("thanks", "Merci de ne pas m’avoir oubliée."),
    ],
    "CONDUCTEUR_BUS": [
        ("driver", "Installez-vous. On repart."),
    ],
    "NARRATEUR": [
        ("tape", "Madame Veyre a emmené Élise. Elle la garde dans une cage, dans sa maison. Il faut retrouver la clé."),
        ("cassette-code", "Quatre coups. Puis le silence. Le dernier chiffre est quatre."),
    ],
    "ENFANTS_VOIX": [
        ("children", "Elle a emmené une petite fille. La maison est au bout de la route."),
    ],
}


def lines_for(character=None):
    if character:
        return [(character, file_id, text) for file_id, text in DIALOGUES[character]]
    return [(key, file_id, text) for key, lines in DIALOGUES.items() for file_id, text in lines]


async def generate_line(character, file_id, text, output_dir, communicator, retries=2):
    target = Path(output_dir) / f"{file_id}.mp3"
    temporary = target.with_suffix(".mp3.part")
    for attempt in range(retries + 1):
        try:
            temporary.unlink(missing_ok=True)
            params = VOICE_PARAMS[character]
            speech = communicator(text=text, voice=VOICES[character], **params)
            await speech.save(str(temporary))
            if not temporary.is_file() or temporary.stat().st_size == 0:
                raise RuntimeError("le service n’a pas renvoyé de données audio")
            os.replace(temporary, target)
            return target
        except Exception:
            temporary.unlink(missing_ok=True)
            if attempt >= retries:
                raise
            await asyncio.sleep(attempt + 1)
    raise RuntimeError("génération impossible")


async def generate_all(output_dir, character=None, force=False, dry_run=False, communicator=None):
    output_dir = Path(output_dir)
    lines = lines_for(character)
    if dry_run:
        for key, file_id, text in lines:
            print(f"{key:15} {file_id}.mp3  {VOICES[key]}  {text}")
        print(f"{len(lines)} réplique(s) ; aucun appel réseau.")
        return 0

    if communicator is None:
        try:
            communicator = importlib.import_module("edge_tts").Communicate
        except ImportError:
            print("edge-tts est absent. Installez-le : python -m pip install -r requirements-audio.txt", file=sys.stderr)
            return 1

    output_dir.mkdir(parents=True, exist_ok=True)
    completed = skipped = failed = 0
    for key, file_id, text in lines:
        target = output_dir / f"{file_id}.mp3"
        if target.is_file() and target.stat().st_size and not force:
            skipped += 1
            print(f"Déjà présent : {target.name}")
            continue
        try:
            await generate_line(key, file_id, text, output_dir, communicator)
            completed += 1
            print(f"Généré : {target.name} ({key})")
        except Exception as error:
            failed += 1
            print(f"Échec : {target.name} — {error}", file=sys.stderr)
    print(f"{completed} généré(s), {skipped} déjà présent(s), {failed} échec(s). Dossier : {output_dir}")
    return 1 if failed else 0


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-dir", type=Path, default=OUTPUT_DIR, help="Dossier de sortie (défaut : public/audio)")
    parser.add_argument("--character", choices=VOICES, help="Générer seulement une voix")
    parser.add_argument("--force", action="store_true", help="Remplacer les MP3 déjà présents")
    parser.add_argument("--dry-run", action="store_true", help="Afficher les 40 fichiers sans contacter Microsoft")
    args = parser.parse_args(argv)
    return asyncio.run(generate_all(args.output_dir, args.character, args.force, args.dry_run))


if __name__ == "__main__":
    sys.exit(main())
