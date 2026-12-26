#!/usr/bin/env python3
"""Render demo slides (ugly sweater) + assemble <=2min mp4 with ffmpeg."""
import subprocess, textwrap, os
from PIL import Image, ImageDraw, ImageFont

OUT = os.path.dirname(os.path.abspath(__file__))
B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
R = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
SCENES = [
    ("Keyless Repo Janitor", "The agent that tidies your GitHub repo\nand cannot leak your key,\nbecause it never has it.", 12),
    ("The problem", "Hundreds of small repos.\nOne GitHub token in the agent =\none prompt injection scrambles everything.", 12),
    ("Morning brief", "Deterministic rules, no LLM:\nstale >14d - duplicate titles -\nPRs without descriptions - unlabeled issues", 14),
    ("Human brake", "Every action waits for Approve / Reject.\nApprove labels, comments, or closes\nthe duplicate for real via the connector.", 14),
    ("Try to steal my key", "Scan env + files: no token in the Sprite.\nForbidden endpoint: gateway refuses.\nThe credential lives outside the sandbox.", 14),
    ("Built for Hack-mas", "Fly Sprite + GitHub Sprites connector.\nZero model cost. Tacky sweater included.\nBy Agit Dut, Indonesia.", 12),
]
for i, (title, body, dur) in enumerate(SCENES):
    img = Image.new("RGB", (1280, 720), (11, 93, 30))
    d = ImageDraw.Draw(img)
    for x in range(0, 1280, 80):  # sweater stripes
        d.rectangle([x, 0, x + 40, 720], fill=(164, 18, 18))
    d.rounded_rectangle([140, 110, 1140, 610], 30, fill=(255, 248, 220), outline=(0, 0, 0), width=6)
    d.text((640, 190), title, font=ImageFont.truetype(B, 56), fill=(164, 18, 18), anchor="mm", align="center")
    d.multiline_text((640, 400), body, font=ImageFont.truetype(R, 36), fill=(34, 34, 34), anchor="mm", align="center", spacing=12)
    for j, c in enumerate([(255, 0, 0), (255, 215, 0), (0, 255, 0), (0, 191, 255), (255, 0, 255)] * 4):
        d.ellipse([140 + j * 52, 40, 172 + j * 52, 72], fill=c)
    img.save(f"{OUT}/scene{i}.png")
with open(f"{OUT}/list.txt", "w") as f:
    for i, (_, _, dur) in enumerate(SCENES):
        f.write(f"file 'scene{i}.png'\nduration {dur}\n")
    f.write(f"file 'scene{len(SCENES)-1}.png'\n")
subprocess.run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", f"{OUT}/list.txt",
                "-vf", "fps=30,format=yuv420p", "-c:v", "libx264", "-movflags", "+faststart",
                f"{OUT}/keyless-repo-janitor-demo.mp4"], check=True, capture_output=True)
print("done", sum(s[2] for s in SCENES), "seconds")
