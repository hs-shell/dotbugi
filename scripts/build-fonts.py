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
KANA = ''.join(map(chr, range(0x3040, 0x3100)))
# 전각 문장 부호: 、。「」【】 등과 ！？：（） 등
PUNCTUATION = ''.join(map(chr, [*range(0x3000, 0x3020), *range(0xFF01, 0xFF5F)]))


# 번역 파일에 없는 글자: 브라우저가 만드는 날짜(Intl)와 언어 이름
OUTSIDE_LOCALES = {
    'ja': '年月日火水木金土曜時分秒午前後昨今明一二三四五六七八九十週間中文',
    'zh': '年月日星期周一二三四五六七八九十上下午时分秒昨今明前后天个小钟本',
}


def ui_characters(lang):
    return ''.join(
        json.dumps(json.load(open(path, encoding='utf-8')), ensure_ascii=False)
        for path in sorted(glob.glob(f'src/i18n/locales/{lang}/*.json'))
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
    text = ASCII + MARKS + PUNCTUATION + OUTSIDE_LOCALES[lang] + ui_characters(lang)
    if lang == 'ja':
        text += KANA
    # 중국어 글꼴의 가운뎃점은 한자 한 칸 너비라 구분점으로 쓰면 벌어진다. 시스템 글꼴 것을 쓴다
    subsetter.populate(text=text.replace('·', '') if lang == 'zh' else text)
    subsetter.subset(font)
    # OFL: 고친 글꼴은 예약된 이름(Plex, Source)을 쓸 수 없다
    for record in font['name'].names:
        if record.nameID in (1, 3, 4, 6, 16, 25):
            record.string = family.replace(' ', '') if record.nameID in (6, 25) else family
    font.flavor = 'woff2'
    font.save(output)
    return ''.join(map(chr, sorted(font.getBestCmap())))


if __name__ == '__main__':
    sources = sys.argv[1]
    characters = {}
    for weight, name in ((400, 'Regular'), (500, 'Medium'), (700, 'Bold')):
        characters['ja'] = build(
            f'{sources}/IBMPlexSansJP-{name}.ttf', 'ja', 'Dotboogi JP', f'public/fonts/ja-{weight}.woff2'
        )
    characters['zh'] = build(f'{sources}/NotoSansSC[wght].ttf', 'zh', 'Dotboogi SC', 'public/fonts/zh.woff2')
    # 테스트가 앱 문구에 빠진 글자가 없는지 볼 때 쓴다
    with open('scripts/font-characters.json', 'w', encoding='utf-8') as file:
        json.dump(characters, file, ensure_ascii=False, indent=2)
        file.write('\n')
