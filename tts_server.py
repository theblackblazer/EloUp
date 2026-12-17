"""100% Local Neural TTS microservice using Kokoro ONNX + aiohttp."""
import asyncio
import io
from aiohttp import web
import soundfile as sf
from kokoro_onnx import Kokoro

MODEL_PATH = "models/kokoro-v1.0.int8.onnx"
VOICES_PATH = "models/voices-v1.0.bin"
DEFAULT_VOICE = "bm_george"

print("Loading Kokoro Neural TTS model...")
kokoro = Kokoro(MODEL_PATH, VOICES_PATH)
print("Kokoro Neural TTS ready.")


def synthesize_wav(text: str, voice: str, speed: float) -> bytes:
    samples, sample_rate = kokoro.create(
        text,
        voice=voice,
        speed=speed,
        lang="en-gb" if voice.startswith("b") else "en-us",
    )
    # Trim leading/trailing silence for instant playback start
    non_silent = (abs(samples) > 0.005).nonzero()[0]
    if len(non_silent) > 0:
        start = max(0, int(non_silent[0]) - int(sample_rate * 0.02))
        end = min(len(samples), int(non_silent[-1]) + int(sample_rate * 0.05))
        samples = samples[start:end]

    buf = io.BytesIO()
    sf.write(buf, samples, sample_rate, format="WAV")
    return buf.getvalue()


async def handle_tts(request: web.Request) -> web.Response:
    text = request.query.get("text", "").strip()
    voice = request.query.get("voice", DEFAULT_VOICE).strip() or DEFAULT_VOICE
    try:
        speed = float(request.query.get("speed", "1.32"))
    except ValueError:
        speed = 1.32

    if not text:
        return web.Response(status=400, text="Missing text parameter")

    loop = asyncio.get_running_loop()
    wav_bytes = await loop.run_in_executor(None, synthesize_wav, text, voice, speed)

    return web.Response(
        body=wav_bytes,
        content_type="audio/wav",
        headers={"Cache-Control": "public, max-age=86400"},
    )


def create_app() -> web.Application:
    app = web.Application()
    app.router.add_get("/api/tts", handle_tts)
    return app


if __name__ == "__main__":
    print("Neural Coach TTS server listening on http://127.0.0.1:5055")
    web.run_app(create_app(), host="127.0.0.1", port=5055)
