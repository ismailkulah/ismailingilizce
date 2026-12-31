import json, random, secrets, time

from pathlib import Path
from levels import PACKS
from chain import Chain


MODES = ['clue', 'meaning', 'spell', 'grammar', 'order', 'listen', 'dictate', 'emoji', 'flip', 'memory', 'mystery', 'dialogue', 'truth']
def shuffled(items):
    return random.sample(items, len(items))

def check(condition, message='Tur değişti, tekrar dene.'):
    if not condition:
        raise ValueError(message)

class Game:
    def __init__(self):
        self.owner = secrets.token_urlsafe(18)
        self.owner_profile = dict(name='Oda sahibi',score=0,seen=time.monotonic(),avatar=0)
        self.people = {self.owner:self.owner_profile}
        self.phase = 'lobby'
        self.turn = self.number = 0
        self.level = 'A1-A2'
        self.mode, self.total = 'mix', 10
        self.speakers = []
        self.decks = {}

    def active(self):
        return [k for k,p in self.people.items() if k==self.owner or time.monotonic()-p['seen'] < 12]

    def draw(self, key, rows):
        key = (self.level,key)
        if not self.decks.get(key):
            self.decks[key] = shuffled(rows)
        return self.decks[key].pop()

    def advance(self):
        active = self.active()
        check(active, 'Önce bir oyuncu katılsın.')
        mode = self.mode
        if mode == 'mix':
            if self.number % len(MODES) == 0:
                self.rotation = shuffled(MODES)
            mode = self.rotation.pop()
            if mode == 'clue' and len(active)<2:
                mode = 'meaning'
        check(mode!='clue' or len(active)>1, 'Anlatım için iki oyuncu gerekli.')
        self.speaker = None
        self.answers = {}
        self.turn += 1
        self.number += 1
        self.phase = 'play'
        self.kind = mode
        self.duration = dict(clue=60,order=35,spell=30,listen=40,dictate=30,memory=22,mystery=30,dialogue=30,truth=12).get(mode,20)
        pack = PACKS[self.level]
        cards, pictures, opposites = pack.cards, pack.pictures, pack.opposites
        # Leave extra reading time for the longer sentences in higher bands.
        if mode in ('listen','order','grammar','truth','dialogue','spell','meaning'):
            self.duration += {'A1-A2':0,'B1-B2':5,'C1-C2':10}[self.level]
        self.end = time.monotonic()+self.duration
        self.options = []
        self.sentence = self.word = ''
        if mode == 'dialogue':
            self.prompt,self.answer,*wrong,self.note = self.draw(mode,pack.dialogues)
            self.sentence = self.prompt.split('\n')[-1].strip('“”')+' '+self.answer
            self.options = shuffled([self.answer]+wrong)
        elif mode == 'listen':
            self.sentence, self.prompt, self.answer, *wrong, self.note = self.draw(mode,pack.listening)
            self.options = shuffled([self.answer]+wrong)
        elif mode == 'flip':
            self.prompt,self.answer,left,right = self.draw(mode,opposites)
            self.note = f'{self.prompt} ({left}) ↔ {self.answer} ({right})'
            self.word = self.answer
            self.options = shuffled([self.answer]+random.sample([r[1] for r in opposites if r[1]!=self.answer],3))
        elif mode == 'grammar':
            self.prompt, self.answer, *wrong, self.note = self.draw(mode,pack.grammar)
            self.options = shuffled([self.answer]+wrong)
            self.sentence = self.prompt.replace('___',self.answer)
        else:
            deck = [c for c in cards if c[0] in pictures] if mode=='emoji' else cards
            word, tr, banned, definition, example = self.draw(mode,deck)
            self.sentence, self.word = example, word
            if mode == 'dictate':
                self.prompt = 'Type what you hear'
            elif mode == 'emoji':
                self.prompt = pictures[word]
                self.options = shuffled([word]+random.sample([w for w in pictures if w!=word],3))
            self.note = f'{word} · {tr}'
            self.answer = word
            if mode == 'memory':
                others = random.sample([c for c in cards if c[0]!=word],7)
                self.preview = shuffled([word]+[c[0] for c in others[:4]])
                self.prompt = 'Which meaning matches a word you saw?'
                self.answer = tr
                self.options = shuffled([tr]+[c[1] for c in others[4:]])
            elif mode == 'mystery':
                self.prompt = 'Guess the word'
                self.hints = [banned.replace(' ', ' · '), definition, word[0].upper()+' _'*(len(word)-1)]
            elif mode == 'truth':
                match = random.choice([True,False])
                other = random.choice([c for c in cards if c[0]!=word])
                shown = definition if match else other[3]
                self.prompt = word+' — '+shown
                self.options = ['True','False']
                self.answer = self.options[0 if match else 1]
                self.note += ' · '+definition
                if not match:
                    self.note += ' / Verilen tanımın karşılığı '+other[0]+' ('+other[1]+').'
            elif mode == 'meaning':
                self.prompt = definition
                self.options = shuffled([word]+random.sample([c[0] for c in cards if c[0]!=word],3))
            if mode == 'clue':
                self.speakers = [k for k in self.speakers if k in active] or shuffled(active)
                self.speaker = self.speakers.pop()
                self.prompt = self.people[self.speaker]['name']
                self.banned = banned.split()
            if mode in ('spell','order'):
                self.prompt = tr if mode=='spell' else 'Build the sentence'
                if mode=='order':
                    self.answer = example.rstrip('.?!')
                parts = list(word) if mode=='spell' else self.answer.split()
                self.options = shuffled(parts)
                while self.options == parts:
                    self.options = shuffled(parts)

    def hint_count(self):
        remaining = self.end-time.monotonic()
        return 1 + int(remaining<=20) + int(remaining<=10)

    def tick(self):
        if self.phase=='chain':
            self.chain.expire(self)
        if self.phase=='play' and (time.monotonic()>=self.end or (self.answers and not self.speaker and set(self.active())<=self.answers.keys())):
            self.phase='reveal'

    def action(self, data, host):
        self.tick()
        key = (self.owner if self.owner in self.people else '') if host else data.get('key','')
        op = data['op']
        if op=='join':
            check(key not in self.people,'Zaten katıldın.')
            name=' '.join(str(data['name']).split())
            check(1<=len(name)<=18,'1–18 karakterlik bir isim seç.')
            check(len(self.people)<80,'Sınıf dolu.')
            check(name.casefold()!=self.owner_profile['name'].casefold(),'Bu isim oda sahibine ayrıldı.')
            check(all(p['name'].casefold()!=name.casefold() for p in self.people.values()),'Bu isim alınmış.')
            key=secrets.token_urlsafe(18)
            self.people[key]=dict(name=name,score=0,seen=time.monotonic(),avatar=len(self.people)%6)
        elif op!='state':
            check(data['turn']==self.turn)
            if self.phase=='chain' and op!='reset':
                self.chain.action(self,key,op,data,host)
            elif op=='answer':
                check(key in self.people and self.phase=='play' and key!=self.speaker and key not in self.answers)
                check(self.kind!='memory' or self.end-time.monotonic()<=15, 'Önce kelimeleri incele.')
                guess=' '.join(str(data['value']).split())
                check(guess,'Bir cevap yaz.')
                correct=guess.casefold()==self.answer.casefold()
                if self.speaker and not correct:
                    raise ValueError('Bir daha dene!')
                duration=15 if self.kind=='memory' else self.duration
                bonus=int(50*max(0,self.end-time.monotonic())/duration)
                if self.kind=='mystery':
                    bonus=25*(3-self.hint_count())
                points=100+bonus if correct else 0
                self.answers[key]=points
                self.people[key]['score']+=points
                if self.speaker:
                    self.answers[self.speaker]=100
                    self.people[self.speaker]['score']+=100
                    self.phase='reveal'
                elif set(self.active())<=self.answers.keys():
                    self.phase='reveal'
            else:
                check(host,'Yönetici gerekli.')
                if op=='participate' and self.phase=='lobby':
                    if data.get('playing'):
                        check(len(self.people)<80 or self.owner in self.people,'Sınıf dolu.')
                        self.people[self.owner]=self.owner_profile
                    else:
                        self.people.pop(self.owner,None)
                elif op=='level' and self.phase=='lobby':
                    check(data.get('level') in PACKS,'Geçersiz seviye.')
                    self.level=data['level']
                elif op=='start' and self.phase=='lobby' and data.get('mode')=='chain':
                    self.chain=Chain(self,data)
                    self.mode=self.phase='chain'
                    self.turn+=1
                elif op=='start' and self.phase=='lobby':
                    check(data['mode'] in MODES+['mix'] and data['total'] in [5,10,15])
                    self.mode,self.total=data['mode'],data['total']
                    self.advance()
                elif op=='show' and self.phase=='play':
                    self.phase='reveal'
                elif op=='next' and self.phase=='reveal':
                    if self.number==self.total:
                        self.phase='final'
                    else:
                        self.advance()
                elif op=='reset':
                    self.phase='lobby'
                    self.number=0
                    self.speakers=[]
                    self.turn+=1
                    for p in self.people.values():
                        p['score']=0
                else:
                    raise ValueError('Tur değişti.')
        if key in self.people:
            self.people[key]['seen']=time.monotonic()
        return self.state(key,host)

    def state(self,key,host):
        live=self.active()
        out=dict(level=self.level,phase=self.phase,turn=self.turn,number=self.number,total=self.total,host=host,
                 online=len(live),people=[],key=key if key in self.people else '')
        for k,p in self.people.items():
            if self.phase=='lobby' and k not in live:
                continue
            out['people'].append(dict(name=p['name'],avatar=p['avatar'],me=k==key,online=k in live,
                score=p['score']-(self.answers.get(k,0) if self.phase=='play' else 0)))
        out['people'].sort(key=lambda p:-p['score'])
        if self.mode=='chain' and self.phase in ('chain','final'):
            out.update(self.chain.view(self,key))
            participants={self.people[k]['name'] for k in self.chain.players}
            out['people']=[p for p in out['people'] if p['name'] in participants]
        if self.phase in ('play','reveal'):
            out.update(kind=self.kind,prompt=self.prompt,options=self.options,duration=self.duration,
                left=max(0,self.end-time.monotonic()),done=key in self.answers,count=len(self.answers))
            if self.kind=='memory' and self.phase=='play' and out['left']>15:
                out.update(preview=self.preview,options=[],prompt='')
            if self.kind=='mystery':
                out['hints']=self.hints[:self.hint_count()] if self.phase=='play' else self.hints
            if key and key==self.speaker:
                out.update(secret=self.answer,banned=self.banned)
            if self.phase=='reveal':
                if self.kind=='memory':
                    out['recap']=self.preview
                out.update(answer=self.answer,note=self.note,word=self.word,sentence=self.sentence,points=self.answers.get(key,0),
                           correct=sum(v>0 for v in self.answers.values()))
        return out


game=Game()

def dispatch(raw, host):
    try:
        data=json.loads(raw)
        if not host:
            check(data['op'] in ('join','state','answer','hint'),'Sadece oda yöneticisi bu işlemi yapabilir.')
            check(data['op']=='join' or data.get('key') in game.people, 'Bu oturum sona erdi.')
        result=game.action(data,host)
        if game.phase=='play' and game.kind in ('listen','dictate'):
            result['spoken']=game.sentence if game.kind=='listen' else game.word
        return json.dumps(result,ensure_ascii=False)
    except ValueError as err:
        return json.dumps({'error':str(err)})
    except (KeyError,TypeError,AttributeError):
        return json.dumps({'error':'Geçersiz istek.'})
