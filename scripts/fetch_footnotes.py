# Plain polite fetcher: one note page per chapter, gzip raw HTML, resumable.
import json, os, sys, time, gzip, urllib.request
REPO, RAW = sys.argv[1], sys.argv[2]
books = json.load(open(os.path.join(REPO, 'public/data/books.json')))
nt = ['the-gospel-according-to-matthew','the-gospel-according-to-mark','the-gospel-according-to-luke','the-gospel-according-to-john','the-acts-of-the-apostles','the-epistle-of-paul-to-the-romans','the-first-epistle-of-paul-to-the-corinthians','the-second-epistle-of-paul-to-the-corinthians','the-epistle-of-paul-to-the-galatians','the-epistle-of-paul-to-the-ephesians','the-epistle-of-paul-to-the-philippians','the-epistle-of-paul-to-the-colossians','the-first-epistle-of-paul-to-the-thessalonians','the-second-epistle-of-paul-to-the-thessalonians','the-first-epistle-of-paul-to-timothy','the-second-epistle-of-paul-to-timothy','the-epistle-of-paul-to-titus','the-epistle-of-paul-to-philemon','the-epistle-to-the-hebrews','the-epistle-of-james','the-first-epistle-of-peter','the-second-epistle-of-peter','the-first-epistle-of-john','the-second-epistle-of-john','the-third-epistle-of-john','the-epistle-of-jude','revelation']
ot = ['genesis','exodus','leviticus','numbers','deuteronomy','joshua','judges','ruth','first-samuel','second-samuel','first-kings','second-kings','first-chronicles','second-chronicles','ezra','nehemiah','esther','job','psalms','proverbs','ecclesiastes','song-of-songs','isaiah','jeremiah','lamentations','ezekiel','daniel','hosea','joel','amos','obadiah','jonah','micah','nahum','habakkuk','zephaniah','haggai','zechariah','malachi']
slugs = ot + nt
json.dump({b['id']: s for b, s in zip(books, slugs)}, open(os.path.join(RAW, 'slugs.json'), 'w'))
ok = fail = 0
for b, s in zip(books, slugs):
    for c in range(1, b['chapters'] + 1):
        out = os.path.join(RAW, f"{b['id']}_{c}.html.gz")
        if os.path.exists(out): continue
        url = f'https://bibleread.online/note/{s}/{c}/'
        for attempt in range(4):
            try:
                req = urllib.request.Request(url, headers={'User-Agent': 'personal-bible-app-fetcher (1 req / 1.5s)'})
                data = urllib.request.urlopen(req, timeout=40).read()
                with gzip.open(out + '.tmp', 'wb') as f: f.write(data)
                os.rename(out + '.tmp', out); ok += 1; break
            except Exception as e:
                time.sleep(5 * (attempt + 1))
        else:
            fail += 1; print('FAIL', url, flush=True)
        time.sleep(1.5)
print(f'done ok={ok} fail={fail}', flush=True)
