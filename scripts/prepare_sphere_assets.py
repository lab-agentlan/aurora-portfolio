"""Build responsive English-named assets for every photo not used in the archive."""
import json
from pathlib import Path
from PIL import Image, ImageEnhance, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "assets" / "sphere"
MANIFEST = ROOT / "src" / "spherePhotos.json"
OUT.mkdir(parents=True, exist_ok=True)

# These 14 source pages already appear in the editorial studies and dome.
USED = {20, 22, 24, 31, 32, 33, 38, 40, 41, 44, 46, 47, 48, 62}
COLORS = ["#b8c8a4", "#d8d88e", "#a9bab5", "#d7c588", "#9ebfc0", "#c8d3d0"]
POEMS = {
    1: "屏幕里藏着远方，此刻却如此安静。",
    2: "并肩走过小路，树影替我们记住笑声。",
    3: "夜色亮起来，街道把人群拥入光里。",
    4: "云在公路上方铺开，下一站仍有晴空。",
    5: "站在栏杆边，让天空把心事放轻。",
    6: "石阶通向山脚，绿色在每一步里加深。",
    7: "枝影落进天空，像一场未醒的梦。",
    8: "红墙守着广场，时间从砖缝里慢下来。",
    9: "水声停在石间，也停在午后的光里。",
    10: "彩色气球升起，草地上多了会飞的心事。",
    11: "坐在林间台阶，等一片绿叶先开口。",
    12: "一大一小的影子，被湖风轻轻收起。",
    13: "栏杆之外是水，栏杆之内是此刻的宁静。",
    14: "木色接住天光，人也成了风景的一部分。",
    15: "林深不知时候，只有一束光引路。",
    16: "紫藤垂成一场雨，落在仰起的肩头。",
    17: "绿色栏杆之外，山正把远方轻轻托起。",
    18: "山谷记住并肩的人，也记住那天的风。",
    19: "瀑布把群山的声音，一句一句说到耳边。",
    21: "草地朝远处生长，小路把脚步交给风。",
    23: "山在前方守着路，同行的人便不觉得远。",
    25: "枝叶框住一片雪，像时间留下的窗。",
    26: "溪石被水打磨，锋利终于变得温润。",
    27: "骑过长长的树荫，夏天从车轮旁退后。",
    28: "湖面没有波澜，人也把呼吸放得很慢。",
    29: "雪道向山脚延伸，风在耳边轻轻加速。",
    30: "绿草托起天空，人只想离云更近。",
    34: "桥穿过峡谷，把远山和此刻悄悄连起来。",
    35: "靠着木栏停留片刻，山风替旅人翻过一页。",
    36: "仰起脸看天空，所有烦恼都变得很高。",
    37: "紫花铺满身旁，笑意被夏天温柔收藏。",
    39: "草地上搭起节日，远处也听得见喧闹。",
    42: "木栏晒着太阳，远山在肩后安静站着。",
    43: "木栈道伸向湖边，脚步把它读成一行诗。",
    45: "穿过小路与花丛，日子在脚边慢慢生长。",
    49: "灯火围住夜色，街角藏着温暖的相逢。",
    50: "古镇把红灯挂在檐下，两个身影恰好入画。",
    51: "站在石栏边，风替人接住远山的回音。",
    52: "树叶落尽以后，村落把冬天抱得更紧。",
    53: "江水绕过山谷，人也在这里停下目光。",
    54: "朱檐守着一池碧水，山影在画中轻轻晃动。",
    55: "灯笼照着小街，香气和笑声一起回家。",
    56: "石像沉默地站着，行人把故事带往远方。",
    57: "远处灯火亮起，夜色便有了温柔的轮廓。",
    58: "飞檐望向天空，古旧的时光仍在等风。",
    59: "抬手去够一颗果实，夏天从叶间落下来。",
    60: "一桌烟火热气腾腾，平凡也被认真款待。",
    61: "石墙收藏来路，同行的人把远方补成当下。",
    63: "把小小愿望贴上木墙，风会替它们找到远方。",
    64: "棚顶滤过温柔的光，蔬菜把四季长成绿色。",
}


def main() -> None:
    files = sorted(ROOT.glob("*.jpg"))
    remaining = [(index, path) for index, path in enumerate(files, start=1) if index not in USED]
    photos = []

    for memory_index, (source_page, source_path) in enumerate(remaining, start=1):
        slug = f"memory-{memory_index:02d}"
        image = ImageOps.exif_transpose(Image.open(source_path)).convert("RGB")
        image = ImageEnhance.Color(image).enhance(0.88)
        image = ImageEnhance.Brightness(image).enhance(0.96)

        for width, quality in ((320, 76), (640, 78), (1200, 82)):
            target = OUT / f"{slug}-{width}.webp"
            if target.exists():
                continue
            height = round(image.height * width / image.width)
            resized = image.resize((width, height), Image.Resampling.LANCZOS)
            resized.save(target, quality=quality, method=6)

        photos.append(
            {
                "id": slug,
                "slug": slug,
                "title": f"Memory Fragment {memory_index:02d}",
                "titleZh": f"记忆碎片 {memory_index:02d}",
                "alt": f"Aurora 立体影像球中的第 {memory_index:02d} 张原始旅行影像",
                "maxWidth": 1200,
                "folder": "sphere",
                "position": "50% 50%",
                "note": f"来自原始影像第 {source_page:02d} 页。它与其他记忆一起悬浮在 Aurora 的立体影像球中。",
                "poem": POEMS[source_page],
                "color": COLORS[(memory_index - 1) % len(COLORS)],
            }
        )

    MANIFEST.write_text(json.dumps(photos, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Prepared {len(photos)} sphere photos in {OUT}")


if __name__ == "__main__":
    main()
