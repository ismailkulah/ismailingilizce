"""Turn-based word chain. All mutations run under the game server's lock."""
import json, random, secrets, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent

def valid_form(word):
    return word.isascii() and word.isalpha() and word.islower()

def dictionary():
    levels=json.loads((ROOT/'levels.json').read_text())
    levels.update({w:'A' for w in 'xylophone zebra zoo zero apple egg elephant tiger rabbit tree yellow yogurt'.split()})
    levels.update({w:'B' for w in 'xenon xylitol zipper zigzag yacht yield'.split()})
    levels.update({w:'C' for w in 'xenophobia xylem xenophobic'.split()})
    words=set(levels)|{'i'}
    words.update(w for w in json.loads((ROOT/'words.json').read_text()) if valid_form(w) and len(w)>1)
    return levels,words

LEVELS, WORDS=dictionary()

class Chain:
    def __init__(self,game,settings):
        self.seconds=settings.get('seconds',30)
        hints=settings.get('hints',2)
        if type(hints)!=int or not 0<=hints<=99 or type(self.seconds)!=int or not 5<=self.seconds<=300:
            raise ValueError('0–99 ipucu ve 5–300 saniye seç.')
        self.players=game.active()
        if len(self.players)<2:
            raise ValueError('Zincir için en az iki oyuncu gerekli.')
        self.hints=dict.fromkeys(self.players,hints)
        self.index=0
        self.history=[]
        self.used=set()
        self.offered=set()
        self.suggestion=''
        self.message=''
        self.band=game.level[0]
        self.letter=random.choice('abcdfhlmprst')
        self.end=time.monotonic()+self.seconds

    @property
    def current(self):
        return self.players[self.index]

    def rotate(self,game,reason=''):
        game.turn+=1
        self.message=reason
        self.suggestion=''
        live=set(game.active())
        for _ in self.players:
            self.index=(self.index+1)%len(self.players)
            if self.current in live:
                break
        self.end=time.monotonic()+self.seconds

    def expire(self,game):
        if time.monotonic()>=self.end:
            self.rotate(game,game.people[self.current]['name']+' için süre doldu.')

    def hint(self):
        if not self.hints[self.current]:
            raise ValueError('İpucu hakkın kalmadı.')
        pool=[w for w in LEVELS if len(w)>1 and w.startswith(self.letter) and w not in self.used and w not in self.offered]
        preferred=[w for w in pool if LEVELS[w]==self.band]
        if not pool:
            pool=[w for w in WORDS if w.startswith(self.letter) and w not in self.used and w not in self.offered and 3<=len(w)<=12]
        if not pool:
            raise ValueError('Bu harfle yeni ipucu kalmadı. Hakkın korunuyor.')
        self.suggestion=random.choice(preferred or pool)
        self.offered.add(self.suggestion)
        self.hints[self.current]-=1

    def action(self,game,key,op,data,host):
        if op=='finish' and host:
            game.phase='final'
            game.turn+=1
            return
        if op=='skip' and host:
            self.rotate(game,'Öğretmen sırayı geçirdi.')
            return
        if key!=self.current:
            raise ValueError('Şimdi başka bir oyuncunun sırası.')
        if op=='hint':
            return self.hint()
        if op!='answer':
            raise ValueError('Geçersiz işlem.')
        word=str(data.get('value','')).strip().replace('İ','i').lower()
        if word in self.used:
            raise ValueError('“'+word+'” daha önce yazıldı. Başka bir kelime dene.')
        if not valid_form(word):
            raise ValueError('İngilizce harflerle tek bir kelime yaz.')
        if word[0]!=self.letter:
            raise ValueError(self.letter.upper()+' harfiyle başlayan bir kelime yaz.')
        if word not in WORDS:
            raise ValueError('Bu kelime sözlükte bulunamadı. Yazımını kontrol et.')
        self.used.add(word)
        self.history.append(dict(word=word,name=game.people[key]['name']))
        game.people[key]['score']+=100
        self.letter=word[-1]
        self.rotate(game)

    def view(self,game,key):
        mine=key==self.current
        return dict(kind='chain',letter=self.letter,activeName=game.people[self.current]['name'],
                    mine=mine,hintsLeft=self.hints.get(key,0),suggestion=self.suggestion if mine else '',
                    history=self.history,message=self.message,duration=self.seconds,
                    left=max(0,self.end-time.monotonic()),participant=key in self.hints)
