import sys,re,json; sys.path.insert(0,'/home/claude/usda_tools')
import sr, curate
EACH_WORDS = ['medium','large','small','extra large','jumbo','whole','fruit','each','unit','fillet','breast','thigh','drumstick','wing','slice','clove','stalk','link','strip','piece','patty','leaf','spear','tortilla','muffin','bagel','bun','roll','pita','biscuit','crust','cracker','pretzel','square','cube','date','olive','egg','sheet','can','container','package','packet','pouch','stick','tenders','nugget','head','bunch','ear','scallion','pepper','potato','carrot','banana','apple','peach','pear','orange','tomato','onion','avocado','cucumber','zucchini','beet','cookie','marshmallow','waffle','pancake','spear']
def portions(fid, EGGY=False):
    cup={}, 
    cups={}; each={}; tbsp=tsp=floz=None
    for amt,desc,g in sr.WT.get(fid,[]):
        if amt<=0: continue
        per=g/amt; d=desc.lower().strip()
        if re.match(r'^cups?\b',d):
            mod=re.search(r'(chopped|diced|sliced|shredded|grated|mashed|cubed|pieces|halves|whole|crumbled|packed|melted|unpacked|florets|strips|rings|pureed|cooked)',d)
            key=mod.group(1) if mod else ''
            cups.setdefault(key,round(per,1))
        elif re.match(r'^tbsp',d): tbsp=tbsp or round(per,1)
        elif re.match(r'^tsp',d): tsp=tsp or round(per,2)
        elif re.match(r'^fl oz',d): floz=floz or round(per,1)
        elif re.match(r'^(oz|lb|g|kg)\b',d) or 'serving' in d or 'nlea' in d or 'yield' in d: continue
        else:
            UNITS=['slice','clove','stalk','link','strip','piece','patty','leaf','spear','can','package','stick','sheet','cube','head','bunch','ear','fillet','breast','thigh','tortilla']
            unit=next((u for u in UNITS if re.search(r'\b'+u, d)), None)
            size=next((z for z in ['extra large','jumbo','large','medium','small','extra small'] if re.search(r'\b'+z+r'\b', d)), None)
            if unit and unit not in ('fillet','breast','thigh','tortilla'):
                if unit not in each or size=='medium': each[unit]=round(per,1)
            elif size:
                if size=='extra small': continue
                each.setdefault(size, round(per,1))
            elif any(re.search(r'\b'+w, d) for w in EACH_WORDS):
                each.setdefault('whole', round(per,1))
    if '' not in cups and cups: cups['']=list(cups.values())[0]
    for k in (('large','medium') if EGGY else ('medium','large','whole','small','extra large','jumbo')):
        if k in each: each['']=each[k]; break
    if '' not in each:
        for k in ('piece','stalk','fillet','whole','head','ear','link','patty'):
            if k in each: each['']=each[k]; break
    each.pop('can', None)   # USDA "can" weights vary by can size — recipes give the size, or we assume 14.5 oz
    out={}
    if cups: out['cup']=cups
    if tbsp: out['tbsp']=tbsp
    if tsp: out['tsp']=tsp
    if floz: out['floz']=floz
    if each: out['each']=each
    return out
EXTRA_EACH={'pasta, dry':9,'lasagna noodles, dry':19,'sweet potato':130,'butternut squash':900,'mango':200,'avocado':150}
FIX_EACH={'salmon (Atlantic, farmed)':170}  # USDA's salmon 'fillet' is a whole side; a portion fillet is ~6 oz
rows=[]; desc={}
for label,js,pat in curate.C:
    if pat.startswith('='):
        v=[float(x) for x in pat[1:].split(',')]
        k,c,e=v[:3]
        o={'n':label,'r':js,'k':k,'src':'typical package (not in USDA SR)'}
        if len(v)>=6: o['p'],o['f'],o['c']=v[3],v[4],v[5]
        if c: o['cup']={'':c}
        if e: o['each']={'':e}
        rows.append(o); continue
    if pat.startswith('#'):
        fid=pat[1:]; f=sr.FOOD[fid]
    else:
        f=sr.find(pat,1); fid=f[0][0]; f=sr.FOOD[fid]
    o={'n':label,'r':js,'k':sr.KCAL[fid],'id':fid,'p':round(sr.PRO.get(fid,0),1),'f':round(sr.FAT.get(fid,0),1),'c':round(sr.CARB.get(fid,0),1)}
    o.update(portions(fid, label.startswith('egg')))
    if label in EXTRA_EACH: o.setdefault('each',{}).setdefault('',EXTRA_EACH[label])
    if 'cup' not in o and re.search(r'chicken|beef|pork|turkey|fish|salmon|tuna|cod|shrimp|ham|lamb|sausage|haddock|tilapia|halibut|pollock|trout|catfish|crab|scallop', label): o['cup']={'':140.0}   # diced meat/fish ≈ 140 g per cup (USDA's cooked-chicken cup)
    if label in FIX_EACH: o.setdefault('each',{})[''] = FIX_EACH[label]
    rows.append(o); desc[label]=f['desc']
# check JS-compat regexes in python roughly
for o in rows: re.compile(o['r'])
js='/* Calories per 100 g and USDA-measured portion weights for common ingredients.\n   Source: USDA National Nutrient Database for Standard Reference, Release 28 (public domain), via FoodData Central.\n   "id" is the USDA NDB number. Built by a script, so edit the source list rather than this file. */\nwindow.FOOD_DB = '+json.dumps(rows,ensure_ascii=False,separators=(',',':'))+';\n'
open('/home/claude/letty-food-app/data/foods.js','w').write(js)
print(len(rows),'foods,',len(js)//1024,'KB')
if len(sys.argv)>1:
    for o in rows:
        if re.search(sys.argv[1],o['n']): print(o['n'],'|',desc.get(o['n']),'|',{k:v for k,v in o.items() if k in('k','cup','tbsp','tsp','each')})
