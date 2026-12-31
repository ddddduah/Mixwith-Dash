#!/usr/bin/env python3
"""Turns film/ into media/mixwith.mp4.

    1. python3 film/render.py
    2. open http://localhost:4180/film/index.html
    3. in the browser console run  shoot()

To look around the film without rendering it, open the page and drag the slider.
The page draws every frame and posts it here; ffmpeg (must be installed) writes the video.
"""
import http.server, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H, FPS, PORT = 1920, 1080, 60, 4180
os.makedirs(os.path.join(ROOT, 'media'), exist_ok=True)
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'media', 'mixwith.mp4')
ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
    '-vf', 'vflip,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'slower', '-crf', '18',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-g', '60', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
seen = 0

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(self, *a): pass
    def do_POST(self):
        global seen
        left = int(self.headers.get('Content-Length', 0))
        if self.path.startswith('/frame') and left == W * H * 4:
            while left: chunk = self.rfile.read(min(left, 1 << 20)); ff.stdin.write(chunk); left -= len(chunk)
            seen += 1
            if seen % 120 == 0: print(seen, 'frames', flush=True)
        else: self.rfile.read(left)
        self.send_response(204); self.end_headers()
        if self.path == '/done':
            ff.stdin.close(); print('ffmpeg exit', ff.wait(), seen, 'frames ->', OUT, os.path.getsize(OUT), 'bytes', flush=True); os._exit(ff.returncode)

http.server.HTTPServer(('127.0.0.1', PORT), Handler).serve_forever()
