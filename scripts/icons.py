import struct,zlib
from pathlib import Path
def chunk(t,d):
    return struct.pack('!I',len(d))+t+d+struct.pack('!I',zlib.crc32(t+d)&0xffffffff)
for n in (192,512):
    rows=[]
    for y in range(n):
        row=bytearray()
        for x in range(n):
            a,b=x/n,y/n
            white=(.31<a<.69 and .47<b<.53) or (.25<a<.35 and .34<b<.66) or (.65<a<.75 and .34<b<.66) or (.20<a<.25 and .42<b<.58) or (.75<a<.80 and .42<b<.58)
            row.extend((255,255,255) if white else (31,79,209))
        rows.append(b'\0'+row)
    Path(f'icon-{n}.png').write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('!2I5B',n,n,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(b''.join(rows)))+chunk(b'IEND',b''))
