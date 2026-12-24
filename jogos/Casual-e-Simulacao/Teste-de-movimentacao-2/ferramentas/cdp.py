import json,subprocess,time,urllib.request,websocket,base64,sys
p=subprocess.Popen(['google-chrome','--headless=new','--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--remote-debugging-port=9444','--window-size=430,932','about:blank'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(3)
tabs=json.load(urllib.request.urlopen('http://localhost:9444/json'))
ws=websocket.create_connection([t for t in tabs if t['type']=='page'][0]['webSocketDebuggerUrl'],suppress_origin=True)
i=[0]
logs=[]
def cmd(m,**pa):
    i[0]+=1; ws.send(json.dumps({'id':i[0],'method':m,'params':pa}))
    while True:
        r=json.loads(ws.recv())
        if r.get('method')=='Runtime.consoleAPICalled': logs.append(' '.join(str(a.get('value',a.get('description',''))) for a in r['params']['args']))
        if r.get('method')=='Runtime.exceptionThrown': logs.append('EXC '+json.dumps(r['params'])[:300])
        if r.get('id')==i[0]: return r
cmd('Runtime.enable')
cmd('Emulation.setDeviceMetricsOverride',width=430,height=932,deviceScaleFactor=1,mobile=True)
cmd('Emulation.setTouchEmulationEnabled',enabled=True,maxTouchPoints=1)
cmd('Page.navigate',url='http://localhost:8765/index.html')
def shot(n):
    r=cmd('Page.captureScreenshot',format='png'); open(n,'wb').write(base64.b64decode(r['result']['data']))
def esperar(s):
    t=time.time()
    while time.time()-t<s:
        cmd('Runtime.evaluate',expression='1'); time.sleep(0.5)
esperar(40); shot('/tmp/trab/web1.png')
def toque(x,y,tipo):
    cmd('Input.dispatchTouchEvent',type=tipo,touchPoints=[] if tipo=='touchEnd' else [{'x':x,'y':y}])
toque(215,520,'touchStart'); time.sleep(0.1); toque(215,520,'touchEnd')
time.sleep(0.25); shot('/tmp/trab/web2.png')
esperar(3)
toque(215,560,'touchStart'); esperar(1.6); shot('/tmp/trab/web3.png'); toque(215,560,'touchEnd')
esperar(2)
r=cmd('Runtime.evaluate',expression='typeof window.grav_x + " " + window.grav_x')
logs.append('grav: '+str(r['result']['result'].get('value')))
print('\n'.join(logs[-25:]))
p.kill()
