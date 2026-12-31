#!/usr/bin/env python3
"""db_list(as_file) çıktısından veri.json üretir: python3 uret.py ilanlar.txt ZAMAN_ISO cikti.json"""
import json,re,sys
D=[]
for l in open(sys.argv[1],encoding='utf-8'):
    if '"data"' not in l: continue
    try:o=json.loads(l[l.index('{'):])
    except ValueError: continue
    i=o.get('data') or {}
    if re.fullmatch(r'[a-z0-9-]+',o.get('id','')) and re.fullmatch(r'\d{4}-\d\d-\d\d',i.get('bitis','')): D.append({**i,'id':o['id']})
if len(D)<10: sys.exit(f'Yalnız {len(D)} ilan okundu, dosya yazılmadı')
D.sort(key=lambda i:(i['bitis'],i['id']))
json.dump({'tarama':{'zaman':sys.argv[2]},'ilanlar':D},open(sys.argv[3],'w',encoding='utf-8'),ensure_ascii=False,indent=1)
print(len(D),'ilan yazıldı')
