from PIL import Image
import torch
import numpy as np
from transformers import AutoImageProcessor,AutoModelForDepthEstimation
from pathlib import Path
import json
model_id="depth-anything/Depth-Anything-V2-Small-hf"
im=Image.open("dist/assets/forno.webp").convert("RGB")
p=AutoImageProcessor.from_pretrained(model_id)
m=AutoModelForDepthEstimation.from_pretrained(model_id).eval()
with torch.inference_mode():
    y=m(**p(images=im,return_tensors="pt")).predicted_depth
    y=torch.nn.functional.interpolate(y.unsqueeze(1),size=(768,512),mode="bicubic",align_corners=False)[0,0].numpy()
lo,hi=np.percentile(y,[1,99])
assert np.isfinite(y).all() and hi>lo
Image.fromarray(np.uint8(np.clip((y-lo)/(hi-lo),0,1)*255)).save("dist/assets/forno-depth.png")
Path("dist/depth-provenance.json").write_text(json.dumps({"model":model_id,"license":"Apache-2.0","shape":list(y.shape),"p01":float(lo),"p99":float(hi)},indent=2))
