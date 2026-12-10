"""
Genera la versión pública del CV quitando el número de teléfono.

- Busca en la 1ª página la línea que contiene un teléfono español (9 cifras, con o sin espacios).
- Borra esa línea de verdad (redacción: el número desaparece del PDF, no se tapa con un recuadro).
- La reescribe centrada, sin el teléfono, con Latin Modern Roman (la fuente de LaTeX del CV),
  usando el archivo de fuente completo para que el texto se pueda copiar y leer bien
  por los programas de selección (ATS).
- Vuelve a crear el enlace mailto si la línea tenía un email.

Requisitos: pip install pymupdf  ·  fuente lmroman10-regular.otf (CTAN: fonts/lm)
Uso: python scripts/cv-sin-telefono.py CV_original.pdf public/cv/CV-Daniel-Gallego-Mora.pdf lmroman10-regular.otf
"""
import re
import sys

import pymupdf

PHONE = re.compile(r'(\+34\s?)?[6789]\d{2}\s?\d{3}\s?\d{3}')
SEP = ' · '


def main(src: str, dst: str, fontfile: str) -> None:
    doc = pymupdf.open(src)
    page = doc[0]

    # 1) Localizar la línea con el teléfono
    target = None
    for block in page.get_text('dict')['blocks']:
        for line in block.get('lines', []):
            text = ''.join(s['text'] for s in line['spans'])
            if PHONE.search(text):
                target, original = line, text
                break
        if target:
            break
    if not target:
        sys.exit('No se ha encontrado ningún teléfono en la primera página.')

    spans = target['spans']
    rect = pymupdf.Rect(
        min(s['bbox'][0] for s in spans) - 1, min(s['bbox'][1] for s in spans) - 1,
        max(s['bbox'][2] for s in spans) + 1, max(s['bbox'][3] for s in spans) + 1,
    )
    baseline = spans[0]['origin'][1]
    size = spans[0]['size']

    # 2) Texto nuevo: los trozos separados por "·", menos el del teléfono
    pieces = [p.strip() for p in original.split('·')]
    pieces = [p for p in pieces if p and not PHONE.fullmatch(p.strip())]
    new_text = SEP.join(pieces)

    # 3) Borrar la línea (elimina el texto del PDF)
    page.add_redact_annot(rect)
    page.apply_redactions(images=pymupdf.PDF_REDACT_IMAGE_NONE)

    # 4) Reescribirla centrada con la fuente completa
    font = pymupdf.Font(fontfile=fontfile)
    width = font.text_length(new_text, fontsize=size)
    x = page.rect.width / 2 - width / 2
    writer = pymupdf.TextWriter(page.rect)
    writer.append((x, baseline), new_text, font=font, fontsize=size)
    writer.write_text(page)

    # 5) Enlace mailto sobre el email, si lo hay
    email = next((p for p in pieces if '@' in p), None)
    if email:
        start = x + font.text_length(new_text[: new_text.index(email)], fontsize=size)
        page.insert_link({
            'kind': pymupdf.LINK_URI,
            'uri': f'mailto:{email}',
            'from': pymupdf.Rect(start, rect.y0, start + font.text_length(email, fontsize=size), rect.y1),
        })

    # 6) Comprobación final: que no quede ningún teléfono en el texto
    if PHONE.search(page.get_text()):
        sys.exit('ERROR: sigue apareciendo un teléfono; no se guarda el archivo.')

    doc.subset_fonts()
    doc.save(dst, garbage=4, deflate=True)
    print(f'Guardado {dst}: "{new_text}"')


if __name__ == '__main__':
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    main(*sys.argv[1:])
