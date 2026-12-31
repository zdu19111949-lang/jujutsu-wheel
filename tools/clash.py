import re,glob,os
b='src/'
order=[l.split()[0] for l in open('tools/modules.txt') if l.strip()]
seen={}
for f in order:
    s=open(b+f).read()
    names=set()
    depth=0
    for line in s.split('\n'):
        m=re.match(r'(?:async )?function\*? +([A-Za-z_$][\w$]*)',line)
        if m: names.add(m.group(1))
        m=re.match(r'(?:const|let|var|class) +(.*)',line)
        if m:
            # split on top-level commas
            t=m.group(1); d=0; cur=''; parts=[]; q=None
            i=0
            while i<len(t):
                ch=t[i]
                if q:
                    if ch=='\\': i+=1
                    elif ch==q: q=None
                elif ch in '"\'`': q=ch
                elif ch in '([{': d+=1
                elif ch in ')]}': d-=1
                elif ch==',' and d==0: parts.append(cur); cur=''; i+=1; continue
                cur+=ch; i+=1
            parts.append(cur)
            for p_ in parts:
                m2=re.match(r'\s*([A-Za-z_$][\w$]*)\s*(=|$)',p_)
                if m2: names.add(m2.group(1))
    for n in names: seen.setdefault(n,[]).append(f)
for n,l in seen.items():
    if len(l)>1: print(n,l)
