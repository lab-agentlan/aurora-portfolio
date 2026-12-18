"""Build the muted hero reel from four English-named portfolio images.

Uses the ffmpeg binary bundled by the locally installed imageio-ffmpeg package.
The generated MP4 is a static asset; visitors never run this script.
"""
from pathlib import Path
from PIL import Image, ImageEnhance
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parent.parent
PHOTOS = ROOT / "public" / "assets" / "photos"
MEDIA = ROOT / "public" / "assets" / "media"
OUTPUT = MEDIA / "aurora-reel.mp4"
WIDTH, HEIGHT, FPS = 1280, 720, 24

SCENES = [
    ("green-drift-2000.webp", (0.47, 0.52), 0.045, 0.054),
    ("lake-mirror-2000.webp", (0.52, 0.50), -0.032, 0.042),
    ("mountain-solstice-2000.webp", (0.49, 0.46), 0.028, 0.05),
    ("forest-light-2000.webp", (0.52, 0.48), -0.025, 0.042),
]

CLIP_SECONDS = 4.2
TRANSITION_SECONDS = 1.1
STEP_SECONDS = CLIP_SECONDS - TRANSITION_SECONDS
TOTAL_SECONDS = CLIP_SECONDS + STEP_SECONDS * (len(SCENES) - 1)


def make_frame(image: Image.Image, progress: float, focus, pan: float, amount: float) -> Image.Image:
    source_width, source_height = image.size
    target_ratio = WIDTH / HEIGHT

    if source_width / source_height > target_ratio:
        base_height = source_height
        base_width = source_height * target_ratio
    else:
        base_width = source_width
        base_height = source_width / target_ratio

    zoom = 1.0 + amount * progress
    crop_width = base_width / zoom
    crop_height = base_height / zoom
    base_x = (source_width - base_width) / 2 + base_width * focus[0]
    base_y = (source_height - base_height) / 2 + base_height * focus[1]
    center_x = base_x + (progress - 0.5) * base_width * pan
    center_y = base_y - (progress - 0.5) * base_height * 0.012
    x0 = max(0, min(source_width - crop_width, center_x - crop_width / 2))
    y0 = max(0, min(source_height - crop_height, center_y - crop_height / 2))
    cropped = image.crop((round(x0), round(y0), round(x0 + crop_width), round(y0 + crop_height)))
    return cropped.resize((WIDTH, HEIGHT), Image.Resampling.LANCZOS)


def main() -> None:
    MEDIA.mkdir(parents=True, exist_ok=True)
    images = []
    for filename, _, _, _ in SCENES:
        image = Image.open(PHOTOS / filename).convert("RGB")
        image = ImageEnhance.Color(image).enhance(0.83)
        image = ImageEnhance.Brightness(image).enhance(0.89)
        image = ImageEnhance.Contrast(image).enhance(1.03)
        images.append(image)

    total_frames = round(TOTAL_SECONDS * FPS)
    writer = imageio_ffmpeg.write_frames(
        str(OUTPUT),
        (WIDTH, HEIGHT),
        fps=FPS,
        codec="libx264",
        pix_fmt_in="rgb24",
        pix_fmt_out="yuv420p",
        quality=None,
        output_params=[
            "-crf", "22",
            "-preset", "medium",
            "-movflags", "+faststart",
            "-an",
        ],
        macro_block_size=16,
    )
    writer.send(None)

    try:
        for frame_index in range(total_frames):
            time = frame_index / FPS
            scene_index = min(len(SCENES) - 1, int(time / STEP_SECONDS))
            start = scene_index * STEP_SECONDS
            progress = min(1.0, max(0.0, (time - start) / CLIP_SECONDS))
            _, focus, pan, amount = SCENES[scene_index]
            frame = make_frame(images[scene_index], progress, focus, pan, amount)

            next_start = start + STEP_SECONDS
            if scene_index < len(SCENES) - 1 and time >= next_start:
                next_progress = (time - next_start) / CLIP_SECONDS
                _, next_focus, next_pan, next_amount = SCENES[scene_index + 1]
                next_frame = make_frame(images[scene_index + 1], next_progress, next_focus, next_pan, next_amount)
                alpha = min(1.0, max(0.0, (time - next_start) / TRANSITION_SECONDS))
                frame = Image.blend(frame, next_frame, alpha)

            writer.send(frame.tobytes())
    finally:
        writer.close()

    print(f"Built {OUTPUT} ({OUTPUT.stat().st_size / 1024 / 1024:.2f} MB), {TOTAL_SECONDS:.1f}s")


if __name__ == "__main__":
    main()
