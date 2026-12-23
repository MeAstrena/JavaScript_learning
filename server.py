from http.server import HTTPServer, BaseHTTPRequestHandler
import urllib.request
import urllib.parse
import ssl
import gzip

class ProxyHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        query = urllib.parse.urlparse(self.path).query
        params = urllib.parse.parse_qs(query)
        url_list = params.get('url')

        if not url_list:
            self.send_response(400)
            self.end_headers()
            self.wfile.write(b'Error: URL parameter is missing')
            return

        raw_url = url_list.pop(0)
        parsed = urllib.parse.urlsplit(raw_url)
        clean_path = urllib.parse.unquote(parsed.path)
        clean_query = urllib.parse.unquote(parsed.query)

        safe_url = urllib.parse.urlunsplit((
            parsed.scheme,
            parsed.netloc.encode('idna').decode('ascii'),
            urllib.parse.quote(clean_path, safe='/:@!$&\'()*+,;='),
            urllib.parse.quote(clean_query, safe='=&?/:@!$\'()*+,;'),
            ''
        ))

        try:
            ctx = ssl.create_default_context()
            ctx.check_hostname = False
            ctx.verify_mode = ssl.CERT_NONE

            req = urllib.request.Request(
                safe_url,
                headers={
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                    'Accept-Encoding': 'identity'
                }
            )
            with urllib.request.urlopen(req, timeout=15, context=ctx) as resp:
                html_bytes = resp.read()
                if resp.info().get('Content-Encoding') == 'gzip':
                    html_bytes = gzip.decompress(html_bytes)

            try:
                html_text = html_bytes.decode('utf-8')
            except UnicodeDecodeError:
                html_text = html_bytes.decode('cp1251', errors='replace')

            self.send_response(200)
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.end_headers()
            self.wfile.write(html_text.encode('utf-8'))

        except Exception as e:
            self.send_response(500)
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Content-Type', 'text/plain; charset=utf-8')
            self.end_headers()
            self.wfile.write(str(e).encode('utf-8'))

if __name__ == '__main__':
    print('Proxy running on http://127.0.0.1:8080')
    HTTPServer(('127.0.0.1', 8080), ProxyHandler).serve_forever()
