import os,time,statistics
from pathlib import Path
def read(p):
    try:return p.read_text().strip()
    except OSError:return ''
def cpu():
    result={}
    for p in Path('/proc').glob('[0-9]*'):
        name=read(p/'comm')
        if name in ('plasmashell','kwin_wayland'):
            s=read(p/'stat').split()
            if len(s)>14: result[name,p.name]=int(s[13])+int(s[14])
    return result
def bench():
    gauges={}
    for p in Path('/sys/class/drm').glob('card[0-9]*'):
        d=p/'device'
        if '-' in p.name or read(d/'vendor')!='0x1002': continue
        gauges[p.name+' GPU %']=(d/'gpu_busy_percent',1)
        for key in ('power1_average','power1_input'):
            f=next((x for x in d.glob('hwmon/hwmon*/'+key) if read(x)),None)
            if f:
                gauges[p.name+' GPU W']=(f,1e6)
                break
    if not gauges:print('Nu am găsit senzorii AMD.')
    for label in ('Silk 1.1 activ, minimizează toate ferestrele','Silk 1.2 activ, minimizează toate ferestrele','Silk 1.2 în pauză, păstrează terminalul activ','Imagine statică, minimizează toate ferestrele'):
        input(label+' — apasă Enter și pregătește desktopul în 10 secunde. ')
        time.sleep(10)
        values={k:[] for k in gauges}
        start=cpu()
        t=time.monotonic()
        for i in range(60):
            time.sleep(max(0,t+i+1-time.monotonic()))
            for k,(f,scale) in gauges.items():
                try:values[k].append(float(read(f))/scale)
                except ValueError:pass
        end=cpu()
        elapsed=time.monotonic()-t
        print(label)
        for k,v in start.items():
            if k in end:print(k[0],'CPU % (un nucleu)',round(100*(end[k]-v)/elapsed/os.sysconf('SC_CLK_TCK'),2))
            else:print(k[0],'repornit, repetă testul')
        for k,v in values.items():
            print(k,round(statistics.mean(v),2) if v else 'indisponibil')
        print('Măsurare terminată.',flush=True)
if __name__=='__main__':bench()
