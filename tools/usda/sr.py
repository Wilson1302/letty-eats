import sys,re,json
D='/home/claude/usda_src/repo/data/'
def rows(f):
    for line in open(D+f,encoding='latin-1'):
        yield [x.strip('~') for x in line.rstrip('\r\n').split('^')]
FOOD={r[0]:{'id':r[0],'grp':r[1],'desc':r[2]} for r in rows('FOOD_DES.txt')}
KCAL={}; PRO={}; FAT={}; CARB={}
for r in rows('NUT_DATA.txt'):
    if r[1]=='208': KCAL[r[0]]=float(r[2])
    elif r[1]=='203': PRO[r[0]]=float(r[2])
    elif r[1]=='204': FAT[r[0]]=float(r[2])
    elif r[1]=='205': CARB[r[0]]=float(r[2])
WT={}
for r in rows('WEIGHT.txt'):
    WT.setdefault(r[0],[]).append((float(r[2]),r[3],float(r[4])))
def find(pat,limit=12):
    rx=re.compile(pat,re.I)
    return [ (f['id'],KCAL.get(f['id']),f['desc'],WT.get(f['id'],[])[:4]) for f in FOOD.values() if rx.search(f['desc'])][:limit]
if __name__=='__main__':
    for pat in sys.argv[1:]:
        print('##',pat)
        for x in find(pat): print(' ',x[0],x[1],x[2][:90],'|',x[3])
