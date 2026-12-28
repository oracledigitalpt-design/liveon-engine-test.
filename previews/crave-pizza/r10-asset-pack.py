# R10 verified CC0 fixture and GSAP 3.13.0 local distribution.
import hashlib,json,subprocess,sys,concurrent.futures,tempfile
from pathlib import Path
from PIL import Image
root=Path(sys.argv[1]);root.mkdir(parents=True,exist_ok=True)
asset='hanging_industrial_lamp'
manifest=[
('hanging_industrial_lamp_1k.gltf','gltf/1k','59baa7ef17a7696ac26bc5bd70fbb3df'),
('hanging_industrial_lamp.bin','gltf/4k','7148574f0db05abe68f7e51565abe2ce'),
('textures/hanging_industrial_lamp_emissive_1k.jpg','jpg/1k','a9e170515931ba022ec6436e188d360b'),
('textures/hanging_industrial_lamp_nor_gl_1k.jpg','jpg/1k','6820f01127e747636024838f0bde0494'),
('textures/hanging_industrial_lamp_diff_1k.jpg','jpg/1k','9931801f2ff2533c891105c7a41af39d'),
('textures/hanging_industrial_lamp_arm_1k.jpg','jpg/1k','077f309d4ed9d38b19be1aa75462771e'),
('textures/hanging_industrial_lamp_glass_nor_gl_1k.jpg','jpg/1k','2e64e3e249137658baaa7cde64ad4def')]
def fetch(item):
 p,folder,md5=item;f=root/asset/p;f.parent.mkdir(parents=True,exist_ok=True)
 url='https://dl.polyhaven.org/file/ph-assets/Models/'+folder+'/'+asset+'/'+f.name
 data=subprocess.check_output(['curl','-fsSL','--retry','2','--max-time','60',url])
 assert hashlib.md5(data).hexdigest()==md5,p
 f.write_bytes(data)
 if f.suffix=='.jpg':
  im=Image.open(f).convert('RGB');im.thumbnail((512,512));im.save(f,quality=84,optimize=True)
 return f.stat().st_size
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
 sizes=list(pool.map(fetch,manifest))
with tempfile.TemporaryDirectory() as d:
 subprocess.run(['npm','install','--prefix',d,'--no-save','--ignore-scripts','--no-audit','--no-fund','gsap@3.13.0'],check=True)
 data=(Path(d)/'node_modules/gsap/dist/gsap.min.js').read_bytes()
 assert hashlib.sha256(data).hexdigest()=='96c01b81f44a3290e2b4532f55e2c9534b2adc43273a19f3756b2cb41f0fd0b6'
 (root/'gsap.min.js').write_bytes(data)
(root/'credits.json').write_text(json.dumps({'model':asset,'source':'https://polyhaven.com/a/hanging_industrial_lamp','license':'CC0','gsap':'3.13.0','gsap_license':'https://gsap.com/standard-license'},indent=2))
print('R10 fixture files',len(sizes),'bytes',sum(sizes),'GSAP',len(data))
