import base64
import json
import os
import subprocess
import urllib.request
import urllib.error

def load_env():
    env_path = os.path.abspath(".env")
    if os.path.exists(env_path):
        with open(env_path, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    k, v = line.split("=", 1)
                    os.environ.setdefault(k.strip(), v.strip())

load_env()
API_KEY = os.environ.get("GEMINI_API_KEY", "")
if not API_KEY:
    raise RuntimeError("Missing GEMINI_API_KEY in .env")

MODEL = "gemini-2.5-flash-preview-tts"
VOICE_NAME = "Charon"  # Natural warm male voice (or Kore / Aoede)

SCENES = [
    ("vo-1.mp3", "Цахилгаан машинтай юу? Замдаа хэзээ ч бүү зогс!", 3.5),
    ("vo-2.mp3", "Зуун наян киловаттын хурдан цэнэглэгчээр хэдхэн минутад цэнэглэ.", 3.6),
    ("vo-3.mp3", "Очихоосоо өмнө аль станц сул байгааг шууд хараарай.", 3.6),
    ("vo-4.mp3", "Станцаа ол, залга, Кью Пэй-ээр хялбар төл!", 3.6),
    ("vo-5.mp3", "Өнөөдөр манай вебсайтад бүртгүүлээрэй.", 3.0),
]

OUT_DIR = os.path.abspath("public")

def get_duration(path: str) -> float:
    res = subprocess.run(
        [
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", path,
        ],
        capture_output=True, text=True, check=True,
    )
    return float(res.stdout.strip())

def generate_clip(filename: str, text: str, max_sec: float):
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent?key={API_KEY}"
    prompt = (
        "Read the following Mongolian line naturally, warmly, and energetically, "
        "like a modern tech commercial voiceover. Speak clearly at a brisk, natural pace. "
        "Output ONLY the spoken line:\n\n"
        f"{text}"
    )
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {
                    "prebuiltVoiceConfig": {"voiceName": VOICE_NAME}
                }
            },
        },
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=45) as resp:
            data = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8", errors="ignore")
        raise RuntimeError(f"HTTP {e.code}: {err_body}")

    cand = data["candidates"][0]
    if "content" not in cand:
        raise RuntimeError(f"No audio content returned for {filename}: {cand}")
    part = cand["content"]["parts"][0]["inlineData"]
    mime = part.get("mimeType", "audio/L16;rate=24000")
    raw_bytes = base64.b64decode(part["data"])

    pcm_path = os.path.join(OUT_DIR, f"raw_{filename}.pcm")
    final_path = os.path.join(OUT_DIR, filename)

    with open(pcm_path, "wb") as f:
        f.write(raw_bytes)

    # Convert 24kHz 16-bit mono PCM -> clean normalized MP3
    af = (
        "silenceremove=start_periods=1:start_silence=0.04:start_threshold=-45dB,"
        "areverse,silenceremove=start_periods=1:start_silence=0.04:start_threshold=-45dB,areverse,"
        "loudnorm=I=-16:TP=-1.5:LRA=7"
    )
    if "pcm" in mime.lower() or "l16" in mime.lower():
        subprocess.run(
            ["ffmpeg", "-y", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", pcm_path, "-af", af, final_path],
            capture_output=True, check=True,
        )
    else:
        subprocess.run(
            ["ffmpeg", "-y", "-i", pcm_path, "-af", af, final_path],
            capture_output=True, check=True,
        )
    os.remove(pcm_path)

    dur = get_duration(final_path)
    if dur > max_sec:
        tempo = min(1.25, dur / max_sec)
        tmp_path = os.path.join(OUT_DIR, f"tmp_{filename}")
        subprocess.run(
            ["ffmpeg", "-y", "-i", final_path, "-af", f"atempo={tempo:.3f}", tmp_path],
            capture_output=True, check=True,
        )
        os.replace(tmp_path, final_path)
        dur = get_duration(final_path)

    print(f"{filename}: {dur:.2f}s (max {max_sec}s, mime={mime}) -> {text}")

def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    for filename, text, max_sec in SCENES:
        if os.path.exists(os.path.join(OUT_DIR, filename)) and filename != "vo-5.mp3":
            continue
        for attempt in range(3):
            try:
                generate_clip(filename, text, max_sec)
                break
            except Exception as e:
                if attempt == 2:
                    raise
                print(f"Retrying {filename} ({e})...")

if __name__ == "__main__":
    main()
