"""Run after npm run build. Requires Python playwright and Chromium."""
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
import tempfile, shutil, json, base64
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
 server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
 Thread(target=server.serve_forever,daemon=True).start()
 url=f'http://127.0.0.1:{server.server_port}/dist/index.html'
 b=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':1140,'height':700})
 p.set_default_timeout(7000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(url)
 click=p.click
 def menu(text):
  p.get_by_text(text,exact=True).click()
 def item_count():return p.locator('.line').count()
 assert item_count()==31
 click('#file');menu('Buat proyek kosong')
 assert item_count()==0
 click('#add');menu('Kubus')
 assert item_count()==1
 click('#pick')
 click('#key')
 p.locator('#ruler').click(position={'x':p.locator('#ruler').bounding_box()['width']*.5,'y':14})
 def pos():return p.locator('.fields input').first
 pos().fill("2");pos().press("Tab")
 click('#key')
 click('#start')
 assert float(pos().input_value())==0
 click('#copy');assert item_count()==2
 click('#undo');assert item_count()==1
 click('#redo');assert item_count()==2
 click('#del')
 click('#mesh');click('#extrude')
 box=p.locator('#view').bounding_box()
 p.mouse.click(box['width']/2,box['y']+box['height']/2)
 assert p.locator('#dialog').is_visible()
 menu('Ekstrusi normal')
 click('#obj')
 def download(action):
  with p.expect_download() as info:action()
  d=info.value;path=Path(tmp)/d.suggested_filename;d.save_as(path)
  assert path.stat().st_size>100
  return path
 scene=download(lambda:click('#save'))
 data=json.loads(scene.read_text())
 assert len(data['objects'][0]['data'])==162
 assert len(data['objects'][0]['keys'])==2
 def export(label):
  click('#export');return download(lambda:menu(label))
 png=export("Gambar PNG")
 obj=export('Model OBJ')
 glb=export('Model glTF biner (.glb)')
 assert glb.read_bytes()[:4]==b'glTF'
 assert b"\"animations\"" in glb.read_bytes()
 def upload(text,path):
  with p.expect_file_chooser() as fc:menu(text)
  fc.value.set_files(path)
 for i,path in enumerate([obj,glb]):
  click('#file');upload('Impor OBJ / GLB',path)
  p.wait_for_function('n=>document.querySelectorAll(".line").length===n',arg=i+2)
 click('#file');upload('Buka .sela',scene)
 p.wait_for_function('()=>document.querySelectorAll(".line").length===1')
 upload('Tekstur dari gambar',png)
 p.get_by_text('Lepas tekstur').wait_for()
 assert not errors,errors
 print("Desktop: mesh, timeline, undo/redo, OBJ, GLB, PNG, save, load, texture OK")
 q=b.new_page(has_touch=True,is_mobile=True,viewport={'width':800,'height':360})
 q.on("pageerror",lambda e:errors.append(str(e)))
 q.goto(url);q.tap('#add');q.get_by_text('Bola',exact=True).tap()
 q.tap('#side');assert q.locator('#inspector').is_visible()
 assert q.locator(".line").count()==32
 q.tap('#rotate');q.tap('#key');q.tap('#play');q.wait_for_timeout(500);q.tap('#play')
 assert int(q.locator('#frame').text_content())>0
 assert not errors,errors
 print("Landscape 800x360: touch, panels, playback OK")
 p=q
 recipe={"name":"Studio","objects":[{"name":"Tanah","shape":"sphere","position":[0,1,0],"scale":[1,1,1],"rotation":[0,0,0],"color":"#995533"}]}
 link="#scene="+base64.urlsafe_b64encode(json.dumps(recipe).encode()).decode().rstrip('=')
 p.goto(url+'?test=mcp'+link)
 p.wait_for_selector("#prefs")
 assert p.locator("#project").text_content()=="Studio"
 p.tap('#prefs')
 p.get_by_text("Pasir",exact=True).tap()
 p.tap("#shadows")
 p.get_by_text("Tinggi",exact=True).tap()
 assert p.locator("#dialog").evaluate("el => el.scrollWidth <= el.clientWidth")

 p.reload()
 p.tap('#prefs')
 assert not p.locator("#shadows").is_checked()
 assert p.locator("html").get_attribute("data-tone")=="warm"
 p.tap('[data-tab="mcp"]')
 p.fill('#recipe','https://sela3d.vercel.app/'+link)
 p.tap('#openRecipe')
 p.tap('#account')
 p.tap('#back')
 assert not p.locator("#dialog").is_visible()
 assert not errors,errors
 print("Settings, MCP links & guest OK")
 p.goto(url+'?v3')
 tap=p.tap
 tap("#file");p.get_by_text("Buat proyek kosong",exact=True).tap()
 tap("#blocks")
 n=lambda:p.locator(".line").count()
 tap("#view",position={"x":397,"y":204})
 assert n()==1,n()
 tap("#view",position={"x":397,"y":204})
 assert n()==2,n()
 tap("#undo");assert n()==1
 print("Block OK")
 tap("#obj");tap("#target");tap("#auto")
 before_move=float(p.locator(".fields input").first.input_value())
 pad=p.locator("#stick").bounding_box()
 p.mouse.move(pad["x"]+pad["width"]*.9,pad["y"]+pad["height"]*.5)
 p.mouse.down();p.wait_for_timeout(450);p.mouse.up()
 assert p.locator("#keys b").count()==1
 assert abs(float(p.locator(".fields input").first.input_value())-before_move)>.01
 print("joystick OK")
 tap("#motion");p.fill("#duration","48");p.select_option("#fps","30");p.select_option("#easing","linear");tap("#applyTiming")
 tap("#motion");tap("#hop")
 p.wait_for_timeout(400);tap("#play");assert p.locator("#keys b").count()==5
 tap("#start");tap("#nextKey");assert p.inner_text("#frame")=="12"
 print("motion OK")
 with p.expect_download() as d: tap("#save")
 clip=json.loads(Path(d.value.path()).read_text())
 assert clip["fps"]==30 and clip["endFrame"]==48 and clip["objects"][0]["block"]
 tap("#export")
 with p.expect_download(timeout=12500) as d:p.get_by_text("Video animasi (.webm)",exact=True).tap()
 assert Path(d.value.path()).read_bytes()[:4]==bytes.fromhex('1a45dfa3')
 print("Video WebM OK")
 assert not errors,errors
 b.close()
 server.shutdown()
