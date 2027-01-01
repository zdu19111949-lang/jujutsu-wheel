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
# ui.js、fx.js 这些整个包在一对大括号里，里面的 const、let 不会漏出来，function 会漏出来，把别处同名的 function 盖掉。缩进了的也一样会漏，除非外头还有一层 function
def leaks(src):
    out,stack=set(),[]
    for line in src.split('\n'):
        t=re.sub(r'\\.','',line); t=re.sub(r"'[^']*'|\"[^\"]*\"|`[^`]*`|//.*$",'',t)
        m=re.match(r'\s*(?:async )?function\*? +([A-Za-z_$][\w$]*)',line)
        if m and 'f' not in stack: out.add(m.group(1))
        for x in re.finditer(r'[{}]',t):
            if x.group()=='{': stack.append('f' if re.search(r'(=>|\bfunction\b[^{}]*\))\s*$',t[:x.start()]) else 'b')
            elif stack: stack.pop()
    return out
bad=0
for f in order:
    s=open(b+f).read()
    if not re.search(r'^\{$',s,re.M): continue
    for n in sorted(leaks(s)):
        for g in seen.get(n,[]):
            if g!=f and re.search(r'^(?:async )?function\*? +'+re.escape(n)+r'\b',open(b+g).read(),re.M): bad+=1; print(n,f,'里的会盖掉',g,'里的，改名')
# 没有包在大括号里的文件，同名就是真的撞了，后下的那个把先下的盖掉
own={f for f in order if re.search(r'^\{$',open(b+f).read(),re.M)}
for n,l in seen.items():
    if len([f for f in l if f not in own])>1: bad+=1; print(n,l,'真的撞了，改名')
    elif len(l)>1: print(n,l,'各管各的，不要紧')
print('会互相盖掉的',bad,'个')
