"""포트폴리오 사이트용 이미지·영상을 원본 폴더에서 골라 웹 크기로 줄여 assets/에 넣는다.

실행: python _build/prep_assets.py [ffmpeg 경로]
원본은 건드리지 않고 assets/ 아래만 새로 쓴다.
"""
import os
import subprocess
import sys
from pathlib import Path

from PIL import Image

SITE = Path(__file__).resolve().parent.parent
ROOT = SITE.parent  # 개발 포폴
EXT = ROOT / "포트폴리오_추출"
DRAFT = ROOT / "통합_초안" / "assets"
DESIGN = ROOT / "디자인_포트폴리오_초안" / "assets"
OUT = SITE / "assets"

HW = EXT / "01_공통_HelloWorld"
HH = EXT / "02_특화_향해"
YM = EXT / "03_자율_YAMU" / "스크린샷"
YM_FINAL = YM / "실제앱_최종(1118_develop)"

FFMPEG = sys.argv[1] if len(sys.argv) > 1 else "ffmpeg"


def design_img(src: Path, dst: str, box: int = 1600, quality: int = 82):
    out = OUT / dst
    out.parent.mkdir(parents=True, exist_ok=True)
    im = Image.open(src)
    if im.mode in ("RGBA", "LA", "P"):
        im = im.convert("RGBA")
        bg = Image.new("RGB", im.size, (245, 245, 243))
        bg.paste(im, mask=im.split()[3])
        im = bg
    else:
        im = im.convert("RGB")
    im.thumbnail((box, box), Image.LANCZOS)
    im.save(out, "JPEG", quality=quality, optimize=True, progressive=True)


def img(src: Path, dst: str, width: int, quality: int = 82):
    out = OUT / dst
    out.parent.mkdir(parents=True, exist_ok=True)
    im = Image.open(src).convert("RGB")
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(out, "JPEG", quality=quality, optimize=True, progressive=True)


def video(src: Path, dst: str, width: int = 1280, crf: int = 28, max_sec: float | None = None):
    out = OUT / dst
    out.parent.mkdir(parents=True, exist_ok=True)
    cmd = [FFMPEG, "-y", "-loglevel", "error", "-i", str(src)]
    if max_sec:
        cmd += ["-t", str(max_sec)]
    cmd += [
        "-vf", f"scale={width}:-2,fps=30",
        "-c:v", "libx264", "-preset", "slow", "-crf", str(crf),
        "-pix_fmt", "yuv420p", "-an", "-movflags", "+faststart", str(out),
    ]
    subprocess.run(cmd, check=True)
    # 첫 프레임 대신 1초 지점을 포스터로
    poster = out.with_suffix(".jpg")
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-ss", "1", "-i", str(out),
                    "-frames:v", "1", "-q:v", "4", str(poster)], check=True)


def exact(folder: Path, stem: str) -> Path:
    hits = list(folder.rglob(f"{stem}.png"))
    if not hits:
        raise FileNotFoundError(f"{folder} / {stem}.png")
    return hits[0]


def ym_cover():
    """메인 카드용 16:9 커버: 최종 앱 화면 4장을 연한 배경 위에 나란히."""
    from PIL import ImageDraw, ImageFilter

    W, H = 1920, 1080
    bg = Image.new("RGB", (W, H), (236, 241, 250))
    names = ["h01", "f01", "r01", "p06c"]
    ph_h = 900
    ph_w = round(ph_h * 1080 / 2400)
    gap = 56
    x0 = (W - (ph_w * 4 + gap * 3)) // 2
    y0 = (H - ph_h) // 2
    radius = 40
    for i, n in enumerate(names):
        im = Image.open(OUT / "ym" / f"{n}.jpg").convert("RGB").resize((ph_w, ph_h), Image.LANCZOS)
        mask = Image.new("L", (ph_w, ph_h), 0)
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, ph_w - 1, ph_h - 1), radius, fill=255)
        x = x0 + i * (ph_w + gap)
        shadow = Image.new("L", (W, H), 0)
        ImageDraw.Draw(shadow).rounded_rectangle((x, y0 + 24, x + ph_w, y0 + ph_h + 24), radius, fill=70)
        shadow = shadow.filter(ImageFilter.GaussianBlur(28))
        bg.paste((150, 165, 195), (0, 0), shadow)
        bg.paste(im, (x, y0), mask)
    bg.save(OUT / "ym" / "cover.jpg", "JPEG", quality=84, optimize=True, progressive=True)


def main():
    if len(sys.argv) > 2 and sys.argv[2] == "--cover-only":
        ym_cover()
        return
    # ── hello, world ──
    for name in ["hw_hero", "hw_h0", "hw_h3", "hw_h6", "hw_h12", "hw_login", "hw_concept"]:
        img(DRAFT / f"{name}.jpg", f"hw/{name[3:]}.jpg", 1920)
    for name in ["hw_meadow_l", "hw_meadow_d", "hw_story"]:
        img(DRAFT / f"{name}.jpg", f"hw/{name[3:]}.jpg", 1920)
    shots = HW / "스크린샷"
    for src, dst in [("02_피드_light", "feed"), ("03_프로필_light", "profile"),
                     ("08_채팅_dark", "chat"), ("10_게시글상세_light", "post"),
                     ("05_잔디그리드_light", "grass")]:
        img(shots / f"{src}.png", f"hw/{dst}.jpg", 1600)
    vids = HW / "영상"
    # hw/v_hero.mp4는 녹화 대신 _build/hw_hero/record.mjs로 새로 그림(녹화가 10프레임마다 2.2초씩 멈춰 끊겨 보임)
    # video(vids / "01_히어로랜딩_스크롤시퀀스.mp4", "hw/v_hero.mp4", 1280, 30)
    video(vids / "02_깃허브초원캔버스_light.mp4", "hw/v_meadow.mp4", 1280, 28)
    video(vids / "03_로그인_3D큐브.mp4", "hw/v_cube.mp4", 1280, 28)

    # ── 향해 ──
    for name in ["hh_main", "hh_buoy", "hh_steps", "hh_sunset"]:
        img(DRAFT / f"{name}.jpg", f"hh/{name[3:]}.jpg", 1920)
    for z in ["FLORAL", "FRUITY", "WOODY", "GREEN", "CITRUS", "AQUATIC", "AMBER", "GOURMAND", "MUSK"]:
        img(DRAFT / f"hh_z_{z}.jpg", f"hh/z_{z.lower()}.jpg", 1280, 80)
    img(HH / "스크린샷" / "4_메인_야간모드" / "메인_야간_4K_클린.png", "hh/night.jpg", 1920)
    for t in ["0.6s", "2s", "4s", "7s"]:
        img(HH / "스크린샷" / "2_부표클릭_연출" / f"02_부표클릭_{t}.png", f"hh/buoy_{t.replace('.', '')}.jpg", 1280, 80)
    hv = HH / "영상"
    video(hv / "01_메인바다_항해.mp4", "hh/v_sail.mp4", 1280, 30)
    video(hv / "02_부표클릭_연출.mp4", "hh/v_buoy.mp4", 1280, 30)
    video(hv / "03_향조해역_도착_좌우윙.mp4", "hh/v_zones.mp4", 1280, 31)
    wave = HH / "파동_단계별_바다표현" / "영상" / "캔바-실제움직임" / "라벨있음" / "전체-1-2-3.mp4"
    video(wave, "hh/v_waves.mp4", 1280, 30)

    # ── YAMU ──
    light = YM_FINAL / "라이트"
    dark = YM_FINAL / "다크"
    for name, dst in [("A-01_시작", "a01"), ("A-07_가입완료", "a07"), ("C-03_카드등록", "c03"),
                      ("H-01_홈", "h01"), ("H-02_알림", "h02"), ("F-01_잔고예보", "f01"),
                      ("I-01_이거사도될까", "i01"), ("I-02_결과", "i02"),
                      ("P-06c_결제요청확인", "p06c"), ("P-07_결제완료", "p07"),
                      ("R-01_실적관리", "r01"), ("R-02c_카드실적상세_신한_달성", "r02c"),
                      ("R-03_계산근거_톡톡", "r03"), ("S-01_소비분석", "s01"),
                      ("S-04_혜택리포트", "s04"), ("M-01_마이", "m01")]:
        img(exact(light, name), f"ym/{dst}.jpg", 540, 84)
    for name, dst in [("H-01_홈_다크", "d_h01"), ("F-01_잔고예보_다크", "d_f01"),
                      ("R-01_실적관리_다크", "d_r01"), ("S-01_소비분석_다크", "d_s01")]:
        img(exact(dark, name), f"ym/{dst}.jpg", 540, 84)
    for name, dst in [("ym_proto_h01", "proto_h01"), ("ym_proto_r01", "proto_r01"),
                      ("ym_h01", "final_h01"), ("ym_r01", "final_r01")]:
        img(DRAFT / f"{name}.jpg", f"ym/{dst}.jpg", 540, 84)

    ym_cover()

    # ── About ──
    img(DESIGN / "profile.jpg", "about/profile.jpg", 413, 86)

    # ── Design ── (작품별 갤러리, 긴 변 1600px, 투명 PNG는 갤러리 배경색 위에 합성)
    design_sets = {
        "mg": ["mg_main.jpg", "mg_honey.jpg", "mg_wasabi.jpg", "mg_mix.jpg", "mg_board.jpg"],
        "yj": ["yj_tea.jpg", "yj_open.jpg", "yj_lantern.jpg", "yj_fill.jpg", "yj_on.jpg", "yj_close.jpg", "yj_board.jpg"],
        "sh": ["sh_panel.jpg", "sh_main.png", "sh_emo.png", "sh_boy.png", "sh_ham.png"],
        "st": ["st.jpg"],
        "hap": ["hap.jpg"],
        "ibda": ["ibda.jpg"],
        "kda": ["kda_spread.jpg", "kda_ahri.png", "kda_akali.png", "kda_evelynn.png", "kda_kaisa.png"],
        "tag": ["tag_money.jpg", "tag_ring.jpg"],
        "himo": ["himo_1.jpg", "himo_2.jpg"],
    }
    for files in design_sets.values():
        for name in files:
            design_img(DESIGN / name, f"design/{Path(name).stem}.jpg")

    total = sum(f.stat().st_size for f in OUT.rglob("*") if f.is_file())
    print(f"assets: {sum(1 for f in OUT.rglob('*') if f.is_file())} files, {total / 1e6:.1f} MB")
    for f in sorted(OUT.rglob("*.mp4")):
        print(f"  {f.relative_to(OUT)}  {f.stat().st_size / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
