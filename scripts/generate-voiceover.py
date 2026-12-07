import asyncio
import os
import subprocess
import edge_tts

VOICE = "mn-MN-YesuiNeural"
RATE = "+0%"

SCENES = [
    ("vo-1.mp3", "Цахилгаан машинтай юу? Замдаа хэзээ ч бүү зогс.", 3.0),
    ("vo-2.mp3", "Зуун наян киловаттын хурдан цэнэглэгчээр хэдхэн минутад цэнэглэнэ.", 3.7),
    ("vo-3.mp3", "Очихоосоо өмнө аль станц сул байгааг шууд хараарай.", 3.8),
    ("vo-4.mp3", "Станцаа ол, залга, Кью Пэй-ээр хялбар төл.", 3.7),
    ("vo-5.mp3", "Өнөөдөр Ийплаг цэг эм эн дээр бүртгүүлээрэй.", 3.0),
]

OUT_DIR = os.path.abspath("public")

# Warm broadcast vocal chain: remove rumble, add chest warmth, tame metallic 3.2kHz harshness, gentle compression
VOCAL_FILTER = (
    "silenceremove=start_periods=1:start_silence=0.04:start_threshold=-45dB,"
    "areverse,silenceremove=start_periods=1:start_silence=0.04:start_threshold=-45dB,areverse,"
    "highpass=f=85,"
    "equalizer=f=210:t=q:w=1.2:g=3.0,"
    "equalizer=f=3200:t=q:w=1.4:g=-3.5,"
    "equalizer=f=6500:t=q:w=1.5:g=-2.0,"
    "acompressor=threshold=-18dB:ratio=2.5:attack=15:release=120,"
    "loudnorm=I=-16:TP=-1.5:LRA=7"
)


def get_duration(path: str) -> float:
    res = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            path,
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    return float(res.stdout.strip())


async def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    for filename, text, max_sec in SCENES:
        raw_path = os.path.join(OUT_DIR, f"raw_{filename}")
        final_path = os.path.join(OUT_DIR, filename)
        communicate = edge_tts.Communicate(text, VOICE, rate=RATE)
        await communicate.save(raw_path)

        subprocess.run(
            ["ffmpeg", "-y", "-i", raw_path, "-af", VOCAL_FILTER, final_path],
            capture_output=True,
            check=True,
        )
        os.remove(raw_path)

        dur = get_duration(final_path)
        print(f"{filename}: {dur:.2f}s (max {max_sec}s) -> {text}")


if __name__ == "__main__":
    asyncio.run(main())
