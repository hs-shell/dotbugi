"""앱에 넣는 일본어·중국어 글꼴을 만든다. 쓰는 법은 public/fonts/README.md 참고."""

import glob
import json
import sys
from io import BytesIO

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ASCII = ''.join(map(chr, range(0x20, 0x7F)))
# 강의 제목에 자주 오는 기호
MARKS = '·…–—‘’“”•→×'
# 1수준(자주 쓰는 한자)과 기호·가나가 있는 줄 번호
RANGES = {'ja': ('euc_jp', [*range(1, 9), *range(16, 48)]), 'zh': ('gb2312', [*range(1, 10), *range(16, 56)])}


def common_characters(lang):
    codec, rows = RANGES[lang]
    return b''.join(bytes([row + 0xA0, cell + 0xA0]) for row in rows for cell in range(1, 95)).decode(codec, 'ignore')


def ui_characters(lang):
    return ''.join(
        json.dumps(json.load(open(path, encoding='utf-8')), ensure_ascii=False)
        for path in glob.glob(f'src/i18n/locales/{lang}/*.json')
    )


def build(source, lang, family, output):
    font = TTFont(source)
    if 'fvar' in font:
        buffer = BytesIO()
        instancer.instantiateVariableFont(font, {'wght': (400, 700)}).save(buffer)
        # 다시 읽지 않으면 글자를 고를 때 글리프 이름을 못 찾는다
        font = TTFont(buffer)
    options = subset.Options()
    options.flavor = 'woff2'
    options.name_IDs = ['*']
    subsetter = subset.Subsetter(options)
    text = ASCII + MARKS + common_characters(lang) + ui_characters(lang)
    # 중국어 글꼴의 가운뎃점은 한자 한 칸 너비라 구분점으로 쓰면 벌어진다. 시스템 글꼴 것을 쓴다
    subsetter.populate(text=text.replace('·', '') if lang == 'zh' else text)
    subsetter.subset(font)
    # OFL: 고친 글꼴은 예약된 이름(Plex, Source)을 쓸 수 없다
    for record in font['name'].names:
        if record.nameID in (1, 3, 4, 6, 16, 25):
            record.string = family.replace(' ', '') if record.nameID in (6, 25) else family
    font.flavor = 'woff2'
    font.save(output)


if __name__ == '__main__':
    sources = sys.argv[1]
    for weight, name in ((400, 'Regular'), (500, 'Medium'), (700, 'Bold')):
        build(f'{sources}/IBMPlexSansJP-{name}.ttf', 'ja', 'Dotboogi JP', f'public/fonts/ja-{weight}.woff2')
    build(f'{sources}/NotoSansSC[wght].ttf', 'zh', 'Dotboogi SC', 'public/fonts/zh.woff2')
