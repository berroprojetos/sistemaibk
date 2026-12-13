"""
Gera as versões .docx dos três termos a partir dos textos de apps-script/modulos/beneficiarios/Termos.gs
(o mesmo texto que o sistema usa para criar os modelos no Google Docs).

Uso:  python3 ferramentas/gerar_termos_docx.py [pasta_de_saida]
Saída padrão: modulos/beneficiarios/termos/

Os .docx servem para revisão (advogado, equipe) e podem ser abertos no Google Drive como Google Docs.
Os campos {{...}} ficam no texto, do mesmo jeito que no modelo.
"""
import os
import re
import sys

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTE = os.path.join(RAIZ, 'apps-script', 'modulos', 'beneficiarios', 'Termos.gs')

ARQUIVOS = {
    'imagem': 'Termo de autorização de uso de imagem e voz.docx',
    'lgpd': 'Termo de tratamento de dados pessoais (LGPD).docx',
    'passeios': 'Termo de autorização para passeios e atividades externas.docx',
}


LARG3 = [Cm(11.4), Cm(2.6), Cm(3.0)]
LARG2 = [Cm(7.4), Cm(9.6)]


def ler_textos():
    src = open(FONTE, encoding='utf-8').read()
    bloco = src[src.index('const TERMOS_TEXTOS = {'):]
    return dict(re.findall(r'\n(\w+): `(.*?)`', bloco, re.S))


def texto_negrito(par, texto, tamanho=None, italico=False, negrito_tudo=False):
    for i, parte in enumerate(texto.split('**')):
        if not parte:
            continue
        r = par.add_run(parte)
        r.bold = negrito_tudo or i % 2 == 1
        r.italic = italico
        if tamanho:
            r.font.size = Pt(tamanho)


def espacar(par, antes=0, depois=4):
    pf = par.paragraph_format
    pf.space_before = Pt(antes)
    pf.space_after = Pt(depois)
    pf.line_spacing = 1.1


def sombrear(celula, cor):
    tcPr = celula._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), cor)
    tcPr.append(shd)


def gerar(chave, texto, destino):
    doc = Document()
    sec = doc.sections[0]
    sec.page_width, sec.page_height = Cm(21), Cm(29.7)
    sec.top_margin = sec.bottom_margin = Cm(1.8)
    sec.left_margin = sec.right_margin = Cm(2)
    estilo = doc.styles['Normal']
    estilo.font.name = 'Arial'
    estilo.font.size = Pt(10)
    estilo.element.rPr.rFonts.set(qn('w:eastAsia'), 'Arial')

    tabela = None
    for linha in texto.strip().split('\n'):
        l = linha.strip()
        if not l:
            continue
        if not l.startswith('|') and tabela is not None:
            tabela = None
            espacar(doc.add_paragraph(), 0, 0)
        if l == '===':
            doc.add_paragraph().add_run().add_break(WD_BREAK.PAGE)
        elif l.startswith('# '):
            p = doc.add_paragraph()
            texto_negrito(p, l[2:], 12, negrito_tudo=True)
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            espacar(p, 0, 2)
        elif l.startswith('## '):
            p = doc.add_paragraph()
            texto_negrito(p, l[3:], 10.5, negrito_tudo=True)
            espacar(p, 8, 3)
        elif l.startswith('> '):
            p = doc.add_paragraph()
            texto_negrito(p, l[2:], 8.5, italico=True)
            versao = l[2:].startswith('Versão')
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER if versao else WD_ALIGN_PARAGRAPH.JUSTIFY
            espacar(p, 0, 8 if versao else 4)
        elif l.startswith('- '):
            p = doc.add_paragraph(style='List Bullet')
            texto_negrito(p, l[2:])
            p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
            espacar(p, 0, 2)
        elif l.startswith('@assinatura'):
            rot = l.replace('@assinatura', '', 1).strip()
            espacar(doc.add_paragraph(), 18, 0)
            p = doc.add_paragraph('_______________________________________________')
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            espacar(p, 0, 0)
            p = doc.add_paragraph()
            texto_negrito(p, rot, 9)
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            espacar(p)
        elif l.startswith('|'):
            cels = [c.strip() for c in l.strip('|').split('|')]
            if tabela is None:
                tabela = doc.add_table(rows=0, cols=len(cels))
                tabela.style = 'Table Grid'
                tabela.alignment = WD_TABLE_ALIGNMENT.CENTER
                tabela.autofit = False
                grid = tabela._tbl.tblGrid
                for j, gc in enumerate(grid.findall(qn('w:gridCol'))):
                    gc.set(qn('w:w'), str(int((LARG3 if len(cels) == 3 else LARG2)[j].twips)))
                cab = True
            else:
                cab = False
            row = tabela.add_row()
            larguras = LARG3 if len(cels) == 3 else LARG2
            for j, c in enumerate(cels):
                cel = row.cells[j]
                cel.width = larguras[j]
                p = cel.paragraphs[0]
                texto_negrito(p, c, negrito_tudo=cab)
                espacar(p, 1, 1)
                if len(cels) == 3 and j > 0:
                    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                if cab:
                    sombrear(cel, 'EEEEEE')
        else:
            p = doc.add_paragraph()
            texto_negrito(p, l)
            p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
            espacar(p)

    rod = sec.footer.paragraphs[0]
    rod.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = rod.add_run('Modelo gerado pelo Sistema IBK. Os campos entre {{ }} são preenchidos com os dados da ficha de matrícula.')
    r.font.size = Pt(7)
    r.font.color.rgb = RGBColor(0x88, 0x88, 0x88)
    doc.save(destino)


def main():
    saida = sys.argv[1] if len(sys.argv) > 1 else os.path.join(RAIZ, 'modulos', 'beneficiarios', 'termos')
    os.makedirs(saida, exist_ok=True)
    textos = ler_textos()
    for chave, nome in ARQUIVOS.items():
        destino = os.path.join(saida, nome)
        gerar(chave, textos[chave], destino)
        print('gerado:', destino)


if __name__ == '__main__':
    main()
