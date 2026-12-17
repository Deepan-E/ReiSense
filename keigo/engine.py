"""Deterministic text matching; no external services or storage."""
import json
import re
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / 'data'

def load(name):
    return json.loads((DATA / name).read_text(encoding='utf-8'))

PROFILES = load('profiles.json')
RULES = [(r, re.compile(r['pattern'])) for r in load('rules.json')]
SAMPLES = load('samples.json')
PLAIN = re.compile(r'(?:問題ない|必要だ|確認した|送った|難しい|できない|予定だ|よろしくね|ありがとう)(?=[。！？!?\n]|$)')
POLITE = re.compile(r'(?:です|ます|ました|ません|ください|ございます)(?=[。！？!?\n]|$)')
GREETINGS = ('お疲れ様です','お疲れさまです','お世話になっております','お世話様です','ご苦労様です','初めてご連絡','突然のご連絡','はじめまして','おはようございます')
CLOSINGS = ('よろしく','お願いいたします','お願いします','申し上げます','ありがとうございます','お礼申し上げます','失礼いたします','敬具','お待ちしております')


def analyze(text, recipient, mode='email'):
    if not isinstance(text, str) or not text.strip() or len(text)>10000:
        raise ValueError('Enter 1–10,000 characters.')
    if not isinstance(recipient,str) or recipient not in PROFILES:
        raise ValueError('Select a valid recipient.')
    if mode not in ('email','snippet'):
        raise ValueError('Select email or snippet mode.')
    candidates=[]
    for rule, pattern in RULES:
        if recipient not in rule['recipients']:
            continue
        for m in pattern.finditer(text):
            candidates.append({**{k:rule[k] for k in ('id','category','points','explanation_en','explanation_ja','review')}, 'start':m.start(),'end':m.end(),'original':m.group(), 'replacement':m.expand(rule['replacement'])})
    # Higher penalty, then longer span wins when two rules match the same text.
    chosen=[]
    for issue in sorted(candidates,key=lambda x:(-x['points'],-(x['end']-x['start']),x['start'],x['id'])):
        if not any(issue['start'] < x['end'] and x['start'] < issue['end'] for x in chosen):
            chosen.append(issue)
    chosen.sort(key=lambda x:x['start'])
    advisories=[]
    def advisory(id,category,en,ja,suggestion,points):
        advisories.append(dict(id=id,category=category,explanation_en=en,explanation_ja=ja,replacement=suggestion,points=points,review=True))
    if PLAIN.search(text) and POLITE.search(text):
        # No additional score deduction: matched plain endings already cost points.
        advisory('M01','mixed_register','Recognized plain and polite sentence endings coexist. Review consistency; quotations and headings may be intentional.','普通体と丁寧体が混在しています。引用など意図的な場合もあります。','',0)
    if mode=='email':
        if not any(s in text[:350] for s in GREETINGS):
            advisory('A01','greeting','No familiar opening greeting was recognized. A greeting may be unnecessary in an ongoing thread.','一般的な冒頭の挨拶が見つかりません。返信では省略する場合もあります。','お世話になっております。' if recipient in ('client','partner') else 'お疲れ様です。',3)
        if not any(s in text[-350:] for s in CLOSINGS):
            advisory('A02','closing','No familiar closing phrase was recognized. Choose a closing appropriate to the message.','一般的な結びの言葉が見つかりません。内容に合う表現を検討してください。','よろしくお願いいたします。',3)
    # Review-only matches are highlighted but never automatically applied.
    corrected=text
    for issue in reversed(chosen):
        if not issue['review']:
            corrected=corrected[:issue['start']]+issue['replacement']+corrected[issue['end']:]
    score=max(0,100-sum(x['points'] for x in chosen+advisories))
    return {'text':text,'recipient':recipient,'mode':mode,'score':score,'issues':chosen,'advisories':advisories,'corrected':corrected,'rule_count':len(RULES),'review_count':sum(x['review'] for x in chosen)+len(advisories)}
