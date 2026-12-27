import http.server,threading,functools,sys
from playwright.sync_api import sync_playwright
import re
import os
# GD: this repository. THREE: a folder with three 0.160.0 as npm unpacks it. Pictures go to the folder the check is started from
G=os.environ.get('GD',os.path.abspath(os.path.join(os.path.dirname(__file__),'../..')));T=os.environ.get('THREE',G+'/node_modules/three')
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(s,p):
        p=p.split('?')[0]
        return (T+p[6:]) if p.startswith('/three') else G+p
    def log_message(s,*a):pass
H.extensions_map['.js']='text/javascript'
def serve():
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start();return srv.server_address[1]
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
