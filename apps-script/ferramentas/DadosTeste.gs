/**
 * DadosTeste.gs – dados FICTÍCIOS para testar o sistema (Sistema IBK)
 *
 * Menu Gestor → "Gerar dados de teste" cria, de uma vez:
 *  - 3 projetos com orçamento (rubricas): 2 em execução e 1 em implantação;
 *  - prestadores de serviço e fornecedores (MEI, pessoa física e empresas), numa aba de formulário de teste;
 *  - processos de cotação (3 cotações cada), contratações mensais, por demanda (com execuções) e compras (com itens);
 *  - parcelas em todas as etapas (prevista, NF solicitada, NF recebida, liberada, paga, conferida), notas e pagamentos;
 *  - crianças matriculadas (ficha, termos, vínculos), oficinas, férias, chamadas com presença/falta,
 *    ocorrências, encaminhamentos e acompanhamentos (se o módulo Beneficiários estiver instalado).
 * Menu Gestor → "Apagar dados de teste" tira tudo isso (só as linhas criadas aqui; o resto fica como está).
 *
 * Todos os nomes, CPFs e CNPJs são inventados (os números passam na conferência dos dígitos, mas não são de ninguém).
 * Os arquivos (contratos, cotações, notas) são um PDF de exemplo, numa pasta "Dados de teste" no Drive.
 */

const DT_VERSAO = '1.0';
const DT_PROP = 'dados_teste';          // propriedade do script com o que foi criado (para apagar depois)
const DT_ABA_FORM = 'TESTE_FORM_PRESTADORES';

// ───────────────────────── menu ─────────────────────────

function gerarDadosTesteUI() {
  const ui = SpreadsheetApp.getUi();
  if (PropertiesService.getScriptProperties().getProperty(DT_PROP)) {
    ui.alert('Os dados de teste já foram gerados.', 'Para gerar de novo, rode antes "Apagar dados de teste".', ui.ButtonSet.OK);
    return;
  }
  const ok = ui.alert('Gerar dados de teste',
    'Vou criar projetos, orçamento, cotações, contratações, compras, pagamentos, prestadores, crianças, oficinas e chamadas ' +
    'FICTÍCIOS nesta planilha. Leva de 1 a 3 minutos. Depois dá para apagar tudo pelo menu "Apagar dados de teste".\n\nContinuar?',
    ui.ButtonSet.YES_NO);
  if (ok !== ui.Button.YES) return;
  try {
    const r = gerarDadosTeste_();
    ui.alert('Dados de teste criados', dtTextoResumo_(r), ui.ButtonSet.OK);
  } catch (e) {
    ui.alert('Não consegui terminar', e.message + '\n\nO que já tinha sido gravado pode ser removido com "Apagar dados de teste".', ui.ButtonSet.OK);
  }
}

function apagarDadosTesteUI() {
  const ui = SpreadsheetApp.getUi();
  if (!PropertiesService.getScriptProperties().getProperty(DT_PROP)) {
    ui.alert('Não há dados de teste registrados nesta planilha.');
    return;
  }
  const ok = ui.alert('Apagar dados de teste',
    'Vou apagar SÓ as linhas criadas pelo "Gerar dados de teste" (e a pasta de arquivos de teste no Drive). ' +
    'O que foi cadastrado à mão continua. Continuar?', ui.ButtonSet.YES_NO);
  if (ok !== ui.Button.YES) return;
  const r = apagarDadosTeste_();
  ui.alert('Dados de teste apagados', r.linhas + ' linhas removidas de ' + r.abas + ' abas.', ui.ButtonSet.OK);
}

function dtTextoResumo_(r) {
  const n = k => (r.contagem[k] || 0);
  const linhas = [
    n('PROJETOS') + ' projetos, ' + n('RUBRICAS') + ' rubricas no orçamento',
    n('PROCESSOS_COTACAO') + ' processos de cotação (' + n('COTACOES') + ' cotações)',
    n('CONTRATACOES') + ' contratações (' + r.compras + ' compras, com ' + n('ITENS_COMPRA') + ' itens)',
    n('PARCELAS') + ' parcelas, ' + n('NOTAS_FISCAIS') + ' notas e ' + n('PAGAMENTOS') + ' pagamentos',
    r.prestadores + ' prestadores/fornecedores' + (r.formConectado ? ' (menu Prestadores ligado à aba ' + DT_ABA_FORM + ')' : '')
  ];
  if (r.beneficiarios) {
    linhas.push(n('BENEFICIARIOS') + ' crianças, ' + n('OFICINAS') + ' oficinas, ' + n('BEN_VINCULOS') + ' vínculos');
    linhas.push(n('BEN_CHAMADAS') + ' chamadas com ' + n('BEN_PRESENCAS') + ' presenças/faltas');
  }
  if (r.avisos.length) linhas.push('', 'Avisos:', r.avisos.join('\n'));
  return linhas.join('\n');
}

// ───────────────────────── sorteio repetível ─────────────────────────

function dtSorteio_(semente) {
  let a = semente >>> 0;
  const rnd = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  rnd.int = (min, max) => min + Math.floor(rnd() * (max - min + 1));
  rnd.um = lista => lista[Math.floor(rnd() * lista.length)];
  rnd.chance = p => rnd() < p;
  return rnd;
}

// ───────────────────────── documentos fictícios ─────────────────────────

function dtDigitos_(rnd, n) { let s = ''; for (let i = 0; i < n; i++) s += rnd.int(0, 9); return s; }
function dtCpf_(rnd) {
  const b = dtDigitos_(rnd, 9).split('').map(Number);
  const dv = base => { let s = 0; base.forEach((x, i) => { s += x * (base.length + 1 - i); }); const r = (s * 10) % 11; return r === 10 ? 0 : r; };
  b.push(dv(b)); b.push(dv(b));
  const s = b.join('');
  return s.slice(0, 3) + '.' + s.slice(3, 6) + '.' + s.slice(6, 9) + '-' + s.slice(9);
}
function dtCnpj_(rnd) {
  const b = (dtDigitos_(rnd, 8) + '0001').split('').map(Number);
  const dv = base => {
    const pesos = base.length === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const s = base.reduce((t, x, i) => t + x * pesos[i], 0) % 11;
    return s < 2 ? 0 : 11 - s;
  };
  b.push(dv(b)); b.push(dv(b));
  const s = b.join('');
  return s.slice(0, 2) + '.' + s.slice(2, 5) + '.' + s.slice(5, 8) + '/' + s.slice(8, 12) + '-' + s.slice(12);
}
function dtTelefone_(rnd) { return '(41) 9' + dtDigitos_(rnd, 4) + '-' + dtDigitos_(rnd, 4); }
function dtCep_(rnd) { return '8' + dtDigitos_(rnd, 4) + '-' + dtDigitos_(rnd, 3); }
function dtSemAcento_(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, ''); }
function dtEmail_(nome, dominio) {
  const p = dtSemAcento_(nome).toLowerCase().replace(/[^a-z ]/g, '').split(' ').filter(Boolean);
  return p[0] + '.' + p[p.length - 1] + '@' + (dominio || 'exemplo.com.br');
}

// ───────────────────────── datas ─────────────────────────

function dtData_(s) { const p = String(s).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2] || 1); }
function dtHoje_() { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
function dtMais_(d, dias) { const x = new Date(d); x.setDate(x.getDate() + dias); return x; }
function dtMes_(d, n) { return new Date(d.getFullYear(), d.getMonth() + (n || 0), 1); }
function dtYm_(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
function dtDifMeses_(a, b) { return (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth(); }
function dtNaFaixa_(rnd, ini, fim) { return dtMais_(ini, rnd.int(0, Math.max(0, Math.round((fim - ini) / 864e5)))); }

// ───────────────────────── gravação em lote ─────────────────────────

/** Contexto: IDs reservados por aba (faixas contínuas, para apagar depois) e linhas a gravar. */
function dtContexto_() {
  return { prox: {}, faixas: {}, linhas: {}, ordem: [], arquivos: [], pasta: null, pdf: null, usuario: '', avisos: [] };
}

function dtId_(ctx, aba) {
  if (ctx.prox[aba] === undefined) {
    const props = PropertiesService.getScriptProperties();
    const base = Math.max(Number(props.getProperty('seq_' + aba) || 0), maiorIdNaAba_(aba));
    ctx.prox[aba] = base;
    ctx.faixas[aba] = [base + 1, base];
  }
  ctx.prox[aba]++;
  ctx.faixas[aba][1] = ctx.prox[aba];
  return PREFIXOS[aba] + '-' + String(ctx.prox[aba]).padStart(4, '0');
}

function dtAdd_(ctx, aba, obj) {
  const chave = ESTRUTURA[aba][0];
  if (!obj[chave]) obj[chave] = dtId_(ctx, aba);
  if (!ctx.linhas[aba]) { ctx.linhas[aba] = []; ctx.ordem.push(aba); }
  ctx.linhas[aba].push(obj);
  return obj;
}

/** Grava tudo: uma escrita por aba. Colunas que faltarem são criadas. */
function dtGravar_(ctx) {
  const props = PropertiesService.getScriptProperties();
  ctx.ordem.forEach(aba => {
    const objs = ctx.linhas[aba];
    if (!objs || !objs.length) return;
    const sh = aba_(aba);
    const chaves = [];
    objs.forEach(o => Object.keys(o).forEach(k => { if (chaves.indexOf(k) === -1) chaves.push(k); }));
    const cab = garantirColunas_(sh, ESTRUTURA[aba].concat(chaves));
    relaxarValidacoes_(sh);
    const linhas = objs.map(o => cab.map(c => (o[c] === undefined || o[c] === null ? '' : o[c])));
    const ini = linhaLivre_(sh, linhas.length);
    sh.getRange(ini, 1, linhas.length, cab.length).clearDataValidations().setValues(linhas);
    invalidar_(aba);
    // contador de IDs do sistema continua depois dos IDs de teste
    if (ctx.faixas[aba]) {
      const atual = Number(props.getProperty('seq_' + aba) || 0);
      if (ctx.faixas[aba][1] > atual) props.setProperty('seq_' + aba, String(ctx.faixas[aba][1]));
    }
  });
}

/** Arquivo PDF de exemplo (um por documento, para poder renomear/excluir sem afetar os outros). */
function dtArquivo_(ctx, idProjeto, idContratacao, tipo, nome, extra) {
  if (!ctx.pasta) {
    ctx.pasta = DriveApp.createFolder('Dados de teste – Sistema IBK (pode apagar)');
    const html = '<html><body style="font-family:Arial;padding:40px"><h1>DOCUMENTO DE TESTE</h1>' +
      '<p>Arquivo fictício criado pelo "Gerar dados de teste" do Sistema IBK.</p><p>Não tem valor nenhum.</p></body></html>';
    ctx.pdf = Utilities.newBlob(html, 'text/html', 'teste.html').getAs('application/pdf');
  }
  const arq = ctx.pasta.createFile(ctx.pdf.copyBlob().setName(nome + '.pdf'));
  ctx.arquivos.push(arq.getId());
  return dtAdd_(ctx, 'DOCUMENTOS', Object.assign({
    id_projeto: idProjeto, id_contratacao: idContratacao || '', tipo: tipo, nome_arquivo: nome + '.pdf',
    drive_file_id: arq.getId(), url: arq.getUrl(), mime_type: 'application/pdf',
    enviado_por: ctx.usuario, enviado_em: new Date(), nome_original: nome + '.pdf'
  }, extra || {}));
}

// ───────────────────────── cadastros fictícios ─────────────────────────

const DT_NOMES_F = ['Ana', 'Beatriz', 'Camila', 'Daniela', 'Eduarda', 'Fernanda', 'Gabriela', 'Helena', 'Isabela', 'Júlia', 'Larissa',
  'Manuela', 'Mariana', 'Nicole', 'Olívia', 'Rafaela', 'Sofia', 'Valentina', 'Yasmin', 'Lívia', 'Alice', 'Lara', 'Heloísa', 'Clara'];
const DT_NOMES_M = ['Arthur', 'Bernardo', 'Caio', 'Davi', 'Enzo', 'Felipe', 'Gabriel', 'Heitor', 'Igor', 'João Pedro', 'Kauã', 'Lucas',
  'Matheus', 'Miguel', 'Nicolas', 'Otávio', 'Pedro Henrique', 'Rafael', 'Samuel', 'Theo', 'Vinícius', 'Pietro', 'Lorenzo', 'Breno'];
const DT_SOBRENOMES = ['Almeida', 'Barbosa', 'Cardoso', 'Carvalho', 'Costa', 'Dias', 'Ferreira', 'Gomes', 'Lima', 'Martins', 'Melo',
  'Moreira', 'Nascimento', 'Oliveira', 'Pereira', 'Ribeiro', 'Rocha', 'Santos', 'Silva', 'Souza', 'Teixeira', 'Vieira', 'Moraes', 'Freitas'];
const DT_ADULTOS_F = ['Adriana', 'Cláudia', 'Elaine', 'Josiane', 'Kátia', 'Luciana', 'Márcia', 'Patrícia', 'Rosana', 'Simone', 'Tatiane', 'Vanessa'];
const DT_ADULTOS_M = ['Anderson', 'Carlos', 'Edson', 'Fábio', 'José', 'Leandro', 'Marcelo', 'Paulo', 'Ricardo', 'Rodrigo', 'Sérgio', 'Wagner'];
const DT_RUAS = ['Rua das Acácias', 'Rua dos Ipês', 'Rua Esperança', 'Rua Sabiá', 'Rua das Hortênsias', 'Avenida Central', 'Rua Beija-Flor',
  'Rua dos Girassóis', 'Rua Nova Aurora', 'Travessa do Sol', 'Rua Jasmim', 'Rua Bem-te-vi'];
const DT_BAIRROS = ['Jardim Esperança', 'Vila Nova', 'Parque das Flores', 'Jardim Aurora', 'Vila Feliz', 'Conjunto Sol Nascente'];
const DT_ESCOLAS = ['Escola Municipal Jardim Esperança', 'Escola Municipal Vila Nova', 'Colégio Estadual Parque das Flores',
  'Escola Municipal Aurora', 'Colégio Estadual Sol Nascente'];
const DT_BANCOS = ['001 - Banco do Brasil', '104 - Caixa Econômica Federal', '260 - Nu Pagamentos', '077 - Banco Inter', '341 - Itaú', '237 - Bradesco'];

function dtPessoa_(rnd, feminino) {
  return rnd.um(feminino ? DT_ADULTOS_F : DT_ADULTOS_M) + ' ' + rnd.um(DT_SOBRENOMES) + ' ' + rnd.um(DT_SOBRENOMES);
}

/**
 * Prestador/fornecedor fictício. tipo: 'MEI' (CNPJ + pessoa responsável), 'PF' (só CPF) ou 'PJ' (empresa).
 * Devolve os campos no formato da aba FORNECEDORES (cadastro interno das contratações).
 */
function dtPrestador_(rnd, tipo, dados) {
  const fem = dados.feminino !== undefined ? dados.feminino : rnd.chance(0.5);
  const nome = dados.nome || dtPessoa_(rnd, fem);
  const cpf = dtCpf_(rnd);
  const f = {
    nome_completo: nome, cpf: cpf, rg: dtDigitos_(rnd, 1) + '.' + dtDigitos_(rnd, 3) + '.' + dtDigitos_(rnd, 3) + '-' + dtDigitos_(rnd, 1),
    nacionalidade: fem ? 'Brasileira' : 'Brasileiro', estado_civil: rnd.um(fem ? ['Solteira', 'Casada', 'Divorciada'] : ['Solteiro', 'Casado', 'Divorciado']),
    profissao: dados.profissao || '', endereco: rnd.um(DT_RUAS), numero: String(rnd.int(10, 2400)), complemento: rnd.chance(0.3) ? 'Casa ' + rnd.int(1, 3) : '',
    bairro: rnd.um(DT_BAIRROS), cidade: 'Curitiba', uf: 'PR', cep: dtCep_(rnd), telefone: dtTelefone_(rnd),
    representante_genero: fem ? 'Feminino' : 'Masculino', banco: rnd.um(DT_BANCOS), agencia: String(rnd.int(1000, 4999)),
    conta: dtDigitos_(rnd, 5) + '-' + rnd.int(0, 9)
  };
  if (tipo === 'PJ') {
    f.cnpj = dtCnpj_(rnd);
    f.razao_social = dados.razao_social;
    f.nome_fantasia = dados.nome_fantasia || '';
    f.email = dados.email || ('contato@' + dtSemAcento_(dados.nome_fantasia || dados.razao_social).toLowerCase().replace(/[^a-z]/g, '').slice(0, 16) + '.com.br');
    f.representante_cargo = 'Sócio(a) administrador(a)';
    f.chave_pix = f.cnpj;
  } else if (tipo === 'MEI') {
    f.cnpj = dtCnpj_(rnd);
    f.razao_social = f.cnpj.slice(0, 10) + ' ' + dtSemAcento_(nome).toUpperCase();
    f.email = dtEmail_(nome);
    f.representante_cargo = 'Titular';
    f.chave_pix = f.email;
  } else {
    f.razao_social = nome;
    f.email = dtEmail_(nome);
    f.chave_pix = cpf;
  }
  f.cnpj_cpf = f.cnpj || cpf;
  if (f.cnpj) { f.representante_nome = nome; f.representante_cpf = cpf; }
  return f;
}

/** Linha da aba FORNECEDORES (texto_ evita que a planilha transforme agência/conta/CEP em número ou data). */
function dtLinhaFornecedor_(f) {
  const o = { tipo_pessoa: f.cnpj ? 'Pessoa jurídica' : 'Pessoa física', criado_em: new Date() };
  CAMPOS_FORNECEDOR.forEach(c => { if (f[c] !== undefined) o[c] = texto_(f[c]); });
  return o;
}

// ───────────────────────── geração ─────────────────────────

function gerarDadosTeste_() {
  registrarModulos_();
  prepararAbaExecucoes_();
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty(DT_PROP)) throw new Error('Os dados de teste já foram gerados. Apague-os antes de gerar de novo.');

  const ctx = dtContexto_();
  const rnd = dtSorteio_(20261213);
  const hoje = dtHoje_();
  const admin = ler_('USUARIOS').find(x => x.perfil === 'ADMIN' && x.ativo !== false);
  ctx.usuario = admin ? admin.id_usuario : '';
  const resumo = { contagem: {}, compras: 0, prestadores: 0, formConectado: false, beneficiarios: false, avisos: ctx.avisos };

  // Instituição: a que já existe (IBK é uma só); se não houver, uma de teste
  let inst = ler_('INSTITUICOES').find(i => i.ativo !== false);
  if (!inst) {
    inst = dtAdd_(ctx, 'INSTITUICOES', {
      sigla: 'IBK', razao_social: 'INSTITUTO IBK (TESTE)', cnpj: texto_(dtCnpj_(rnd)), endereco: 'Rua das Acácias', numero: '100',
      bairro: 'Jardim Esperança', cidade: 'Curitiba', uf: 'PR', cep: texto_('81000-000'), email_contato: 'contato@ibk-teste.org.br',
      telefone: texto_('(41) 3333-0000'), representante_nome: 'Maria Aparecida Teste', representante_cpf: texto_(dtCpf_(rnd)),
      representante_cargo: 'Presidente', representante_nacionalidade: 'Brasileira', representante_estado_civil: 'Casada',
      representante_genero: 'Feminino', foro_cidade_uf: 'Curitiba/PR', ativo: true, criado_em: new Date(), criado_por: ctx.usuario
    });
    ctx.avisos.push('Nenhuma instituição cadastrada: criei "INSTITUTO IBK (TESTE)".');
  }

  const projetos = dtProjetos_(ctx, rnd, inst.id_instituicao);
  const pessoas = dtFinanceiro_(ctx, rnd, projetos, hoje, resumo);
  if (typeof moduloBeneficiarios_ === 'function') {
    dtBeneficiarios_(ctx, rnd, projetos, pessoas, hoje);
    resumo.beneficiarios = true;
  }

  // Registra o que vai ser criado ANTES de gravar: se der erro no meio, dá para apagar
  const registro = { versao: DT_VERSAO, criado_em: new Date().toISOString(), faixas: {}, pasta: ctx.pasta ? ctx.pasta.getId() : '',
    form: '', config_forn: null };
  Object.keys(ctx.faixas).forEach(a => { if (ctx.faixas[a][1] >= ctx.faixas[a][0]) registro.faixas[a] = ctx.faixas[a]; });
  props.setProperty(DT_PROP, JSON.stringify(registro));

  dtGravar_(ctx);
  const form = dtFormularioPrestadores_(pessoas.todos, registro);
  resumo.formConectado = form.conectado;
  props.setProperty(DT_PROP, JSON.stringify(registro));

  invalidar_();
  Object.keys(ctx.linhas).forEach(a => { resumo.contagem[a] = ctx.linhas[a].length; });
  resumo.compras = (ctx.linhas.CONTRATACOES || []).filter(c => c.eh_compra === true).length;
  resumo.prestadores = pessoas.todos.length;
  registrarAuditoria_(ctx.usuario, 'DADOS_TESTE', '', 'gerar', null, resumo.contagem);
  return resumo;
}

// ── projetos e orçamento ──

/** Rubricas: [descrição, tipo, classificação, unidade, quantidade, valor unitário, meses, carga horária, chave interna] */
const DT_PROJETOS = [
  { chave: 'JIU', sigla: 'JIU', nome: 'Jiu-jitsu Cidadão (teste)', status: 'Em execução', inicio: '2026-03-02', fim: '2027-02-26',
    edital: '012/2025', proposta: '2051', termo: '045/2026', celebracao: '2026-02-10', recurso: '2026-02-20',
    rubricas: [
      ['Coordenador(a) de projeto', 'Prestação de serviço', '3.3.90.39 - Outros Serviços de Terceiros – PJ', 'mês', 1, 2500, 12, 40, 'coord'],
      ['Educador(a) de jiu-jitsu', 'Prestação de serviço', '3.3.90.39 - Outros Serviços de Terceiros – PJ', 'mês', 2, 1800, 12, 32, 'educ'],
      ['Psicólogo(a)', 'Prestação de serviço', '3.3.90.39 - Outros Serviços de Terceiros – PJ', 'mês', 1, 1600, 12, 20, 'psico'],
      ['Assistente administrativo-financeiro', 'Prestação de serviço', '3.3.90.36 - Outros Serviços de Terceiros – PF', 'mês', 1, 1500, 12, 30, 'adm'],
      ['Palestrante convidado', 'Prestação de serviço', '3.3.90.39 - Outros Serviços de Terceiros – PJ', 'palestra', 8, 400, '', '', 'palestra'],
      ['Transporte para campeonatos', 'Prestação de serviço', '3.3.90.39 - Outros Serviços de Terceiros – PJ', 'diária', 4, 650, '', '', 'transp'],
      ['Kimonos infantis e juvenis', 'Compra de bens', '3.3.90.30 - Material de Consumo', 'und', 60, 189.9, '', '', 'kimono'],
      ['Tatames de EVA', 'Compra de bens', '3.3.90.30 - Material de Consumo', 'und', 40, 95, '', '', 'tatame'],
      ['Camisetas do projeto', 'Compra de bens', '3.3.90.30 - Material de Consumo', 'und', 80, 35, '', '', 'camiseta'],
      ['Lanche para as crianças', 'Compra de consumo', '3.3.90.30 - Material de Consumo', 'mês', 1, 1200, 12, '', 'lanche'],
      ['Material de escritório', 'Compra de consumo', '3.3.90.30 - Material de Consumo', 'kit', 1, 1000, '', '', 'escritorio'],
      ['Notebook', 'Ativo imobilizado', '4.4.90.52 - Equipamentos e Material Permanente', 'und', 1, 3800, '', '', 'notebook']
    ] },
  { chave: 'ART', sigla: 'ART', nome: 'Arte e Movimento no Bairro (teste)', status: 'Em execução', inicio: '2026-05-04', fim: '2027-10-29',
    edital: '015/2025', proposta: '2077', termo: '061/2026', celebracao: '2026-04-15', recurso: '2026-04-28',
    rubricas: [
      ['Coordenador(a) pedagógico(a)', 'Prestação de serviço', '3.3.90.39 - Outros Serviços de Terceiros – PJ', 'mês', 1, 2300, 18, 40, 'coord'],
      ['Arte-educador(a)', 'Prestação de serviço', '3.3.90.39 - Outros Serviços de Terceiros – PJ', 'mês', 1, 1700, 18, 24, 'arte'],
      ['Professor(a) de dança', 'Prestação de serviço', '3.3.90.39 - Outros Serviços de Terceiros – PJ', 'mês', 1, 1600, 18, 16, 'danca'],
      ['Assistente social', 'Prestação de serviço', '3.3.90.36 - Outros Serviços de Terceiros – PF', 'mês', 1, 1500, 18, 20, 'social'],
      ['Oficineiro(a) convidado(a)', 'Prestação de serviço', '3.3.90.39 - Outros Serviços de Terceiros – PJ', 'oficina', 12, 350, '', '', 'oficineiro'],
      ['Materiais de artes', 'Compra de consumo', '3.3.90.30 - Material de Consumo', 'kit', 1, 6000, '', '', 'artes'],
      ['Figurinos', 'Compra de bens', '3.3.90.30 - Material de Consumo', 'und', 40, 120, '', '', 'figurino'],
      ['Caixa de som amplificada', 'Ativo imobilizado', '4.4.90.52 - Equipamentos e Material Permanente', 'und', 1, 2200, '', '', 'som'],
      ['Lanche para as crianças', 'Compra de consumo', '3.3.90.30 - Material de Consumo', 'mês', 1, 900, 18, '', 'lanche']
    ] },
  { chave: 'REF', sigla: 'REF', nome: 'Reforço Escolar Saber Mais (teste)', status: 'Em implantação', inicio: '2027-02-01', fim: '2028-01-31',
    edital: '003/2026', proposta: '3012', termo: '009/2027', celebracao: '2026-12-01', recurso: '',
    rubricas: [
      ['Coordenador(a) de projeto', 'Prestação de serviço', '3.3.90.39 - Outros Serviços de Terceiros – PJ', 'mês', 1, 2400, 12, 40, 'coord'],
      ['Professor(a) de reforço escolar', 'Prestação de serviço', '3.3.90.39 - Outros Serviços de Terceiros – PJ', 'mês', 2, 1700, 12, 24, 'prof'],
      ['Pedagogo(a)', 'Prestação de serviço', '3.3.90.39 - Outros Serviços de Terceiros – PJ', 'mês', 1, 1900, 12, 30, 'pedag'],
      ['Material didático', 'Compra de consumo', '3.3.90.30 - Material de Consumo', 'kit', 50, 85, '', '', 'didatico'],
      ['Lanche para as crianças', 'Compra de consumo', '3.3.90.30 - Material de Consumo', 'mês', 1, 1000, 12, '', 'lanche']
    ] }
];

function dtProjetos_(ctx, rnd, idInst) {
  const out = {};
  DT_PROJETOS.forEach((d, k) => {
    const rubs = {};
    let total = 0;
    const linhasRub = d.rubricas.map((r, i) => {
      const meses = r[6] === '' ? '' : r[6];
      const valor = Math.round(r[4] * r[5] * (meses || 1) * 100) / 100;
      total += valor;
      return { r: r, meses: meses, valor: valor, i: i };
    });
    const p = dtAdd_(ctx, 'PROJETOS', {
      id_instituicao: idInst, sigla: d.sigla, nome_projeto: d.nome, num_edital: texto_(d.edital),
      data_publicacao_edital: dtMais_(dtData_(d.celebracao), -120), num_proposta: texto_(d.proposta), termo_fomento_cit: texto_(d.termo),
      data_celebracao: dtData_(d.celebracao), inicio_vigencia: dtData_(d.inicio), fim_vigencia: dtData_(d.fim),
      data_recebimento_recurso: d.recurso ? dtData_(d.recurso) : '', valor_total: Math.round(total * 100) / 100,
      banco: 'BANCO DO BRASIL', agencia: texto_(String(3000 + k * 111) + '-' + k), conta_corrente: texto_(String(45000 + k * 1234) + '-' + (k + 3)),
      status: d.status, observacoes: 'Projeto fictício criado pelo "Gerar dados de teste".', criado_em: new Date(), criado_por: ctx.usuario,
      orgao: 'Prefeitura Municipal de Curitiba – FMDCA', cnpj_concedente: texto_('11.222.333/0001-81')
    });
    linhasRub.forEach(x => {
      const r = x.r;
      const rub = dtAdd_(ctx, 'RUBRICAS', {
        id_projeto: p.id_projeto, codigo: String(x.i + 1), descricao: r[0], tipo_despesa: r[1], classificacao_contabil: r[2],
        unidade: r[3], quantidade: r[4], valor_unitario_max: r[5], meses: x.meses, valor_total_orcado: x.valor,
        observacoes: '', carga_horaria: r[7]
      });
      rubs[r[8]] = rub;
    });
    out[d.chave] = { p: p, d: d, rub: rubs, inicio: dtData_(d.inicio), fim: dtData_(d.fim) };
  });
  return out;
}

// ── prestadores, cotações, contratações, compras e pagamentos ──

function dtFinanceiro_(ctx, rnd, P, hoje, resumo) {
  const todos = [];       // todos os prestadores/fornecedores (vão para a aba de formulário)
  const porDoc = {};      // CNPJ/CPF -> id_fornecedor (cadastro interno)
  const fornecedor = f => {
    const doc = soDigitos_(f.cnpj_cpf);
    if (!porDoc[doc]) porDoc[doc] = dtAdd_(ctx, 'FORNECEDORES', dtLinhaFornecedor_(f)).id_fornecedor;
    return porDoc[doc];
  };
  const novo = (tipo, dados) => { const f = dtPrestador_(rnd, tipo, dados || {}); todos.push(f); return f; };
  const educadores = {};  // para as oficinas

  // Contratações mensais com processo de cotação. [projeto, rubrica, profissão, tipo, feminino, valor mensal, mês de início (0 = início do projeto), nº parcelas]
  const servicos = [
    ['JIU', 'coord', 'Coordenadora de projetos', 'MEI', true, 2500, 0, 12],
    ['JIU', 'educ', 'Professor de jiu-jitsu', 'MEI', false, 1800, 0, 12],
    ['JIU', 'educ', 'Professora de jiu-jitsu', 'MEI', true, 1800, 0, 12],
    ['JIU', 'psico', 'Psicóloga', 'MEI', true, 1600, 1, 11],
    ['JIU', 'adm', 'Assistente administrativo', 'PF', false, 1500, 0, 12],
    ['ART', 'coord', 'Pedagoga', 'MEI', true, 2300, 0, 18],
    ['ART', 'arte', 'Arte-educador', 'MEI', false, 1700, 0, 18],
    ['ART', 'danca', 'Professora de dança', 'MEI', true, 1600, 0, 18],
    ['ART', 'social', 'Assistente social', 'PF', true, 1500, 3, 15]
  ];
  const contratos = [];
  servicos.forEach((s, i) => {
    const pr = P[s[0]], rub = pr.rub[s[1]];
    const venc = novo(s[3], { profissao: s[2], feminino: s[4] });
    const outros = [novo(rnd.chance(0.5) ? 'MEI' : 'PF', { profissao: s[2] }), novo('MEI', { profissao: s[2] })];
    const inicio = dtMes_(pr.inicio, s[6]);
    const dataCot = dtMais_(inicio, -rnd.int(20, 30));
    const ctr = dtContratacaoMensal_(ctx, pr, rub, fornecedor(venc), venc, s[5], inicio, s[7], dataCot, rub.descricao);
    dtProcessoCotacao_(ctx, rnd, pr, rub, rub.descricao, s[5], Number(rub.carga_horaria) || 20, s[7], dataCot, [venc].concat(outros), ctr.id_contratacao);
    contratos.push({ ctr: ctr, f: venc });
    if (s[1] === 'educ' || s[1] === 'arte' || s[1] === 'danca') (educadores[s[0]] = educadores[s[0]] || []).push(venc.nome_completo);
    if (s[1] === 'coord') (educadores[s[0] + '_coord'] = venc.nome_completo);
  });

  // Transporte (prestação pontual, 1 parcela) – empresa
  const transp = novo('PJ', { razao_social: 'TRANSPORTES ROTA SUL LTDA', nome_fantasia: 'Rota Sul Turismo' });
  const ctrTransp = dtContratacaoMensal_(ctx, P.JIU, P.JIU.rub.transp, fornecedor(transp), transp, 1300, dtData_('2026-09-01'), 1,
    dtData_('2026-08-18'), 'Transporte de 40 crianças para o Campeonato Paranaense Infantil (2 diárias)');
  ctrTransp.status = 'Encerrada';
  ctrTransp.fim_execucao = dtData_('2026-09-30');
  dtProcessoCotacao_(ctx, rnd, P.JIU, P.JIU.rub.transp, 'Transporte para campeonato', 1300, '', 1, dtData_('2026-08-18'),
    [transp, novo('PJ', { razao_social: 'VIAÇÃO BOA VIAGEM LTDA', nome_fantasia: 'Boa Viagem' }), novo('PJ', { razao_social: 'EXPRESSO CURITIBANO TRANSPORTES LTDA' })],
    ctrTransp.id_contratacao);
  contratos.push({ ctr: ctrTransp, f: transp });

  // Por demanda: palestrantes (JIU) e oficineiros (ART), com execuções; parte delas já faturada
  const demandas = [
    ['JIU', 'palestra', 'palestra', 400, 4, ['Palestra: bullying e respeito no esporte', 'Palestra: alimentação saudável', 'Roda de conversa com atleta convidado', 'Palestra: autoestima e disciplina', 'Palestra: prevenção às drogas']],
    ['ART', 'oficineiro', 'oficina', 350, 6, ['Oficina de grafite', 'Oficina de percussão corporal', 'Oficina de máscaras', 'Oficina de circo', 'Oficina de fotografia com celular', 'Oficina de stop motion']],
    ['ART', 'oficineiro', 'oficina', 350, 4, ['Oficina de dança afro', 'Oficina de capoeira', 'Oficina de teatro de sombras', 'Oficina de contação de histórias']]
  ];
  demandas.forEach(dm => {
    const pr = P[dm[0]], rub = pr.rub[dm[1]];
    const f = novo('MEI', { profissao: dm[2] === 'palestra' ? 'Palestrante' : 'Oficineiro(a)' });
    const ctr = dtAdd_(ctx, 'CONTRATACOES', {
      id_projeto: pr.p.id_projeto, id_rubrica: rub.id_rubrica, id_fornecedor: fornecedor(f), objeto: rub.descricao + ' – ' + f.nome_completo,
      tipo_despesa: rub.tipo_despesa, data_cotacao: dtMais_(pr.inicio, 10), data_assinatura_contrato: dtMais_(pr.inicio, 20),
      inicio_execucao: '', fim_execucao: '', num_parcelas: 0, valor_parcela: dm[3], valor_ultima_parcela: '',
      valor_total_contratado: dm[3] * dm[4], status: 'Em execução', observacoes: '', criado_em: new Date(), criado_por: ctx.usuario,
      carga_horaria_mensal: '', descricao_nf: 'Prestação de serviço de ' + dm[2] + ' no projeto ' + pr.p.nome_projeto,
      modalidade: MODALIDADE_DEMANDA, unidade_execucao: dm[2], valor_unitario: dm[3], quantidade_contratada: dm[4]
    });
    dtContrato_(ctx, pr, ctr, f);
    const temas = dm[5].slice(0, dm[4]);
    const execs = [];
    temas.forEach((t, i) => {
      const data = dtMais_(dtMes_(pr.inicio, 1 + i * 2), rnd.int(3, 20));
      if (data >= hoje) return;
      execs.push(dtAdd_(ctx, 'EXECUCOES', {
        id_projeto: pr.p.id_projeto, id_rubrica: rub.id_rubrica, id_contratacao: ctr.id_contratacao, data: data, quantidade: 1,
        valor_unitario: dm[3], valor_total: dm[3], descricao: t, id_documento: '', id_parcela: '', criado_em: new Date(),
        criado_por: ctx.usuario, competencia: dtYm_(data)
      }));
    });
    // fatura de 2 em 2 (as 2 últimas ficam sem faturar, para testar o "Faturar")
    let num = 0;
    for (let i = 0; i + 1 < execs.length - 1; i += 2) {
      const grupo = [execs[i], execs[i + 1]];
      num++;
      const comp = dtMes_(grupo[1].data);
      const parc = dtAdd_(ctx, 'PARCELAS', {
        id_contratacao: ctr.id_contratacao, id_projeto: pr.p.id_projeto, num_parcela: num, competencia: comp,
        valor_previsto: dm[3] * 2, primeiro_pagamento: num === 1, status: 'Prevista',
        observacoes: '2 ' + dm[2] + 's realizadas em ' + [mesTitulo_(dtYm_(grupo[0].data)), mesTitulo_(dtYm_(grupo[1].data))]
          .filter((x, j, a) => a.indexOf(x) === j).join(', '),
        descricao_servico: grupo.map(e => e.descricao).join('; ')
      });
      grupo.forEach(e => { e.id_parcela = parc.id_parcela; });
      dtAndamentoParcela_(ctx, rnd, pr, ctr, f, parc, hoje);
    }
    ctr.num_parcelas = num;
  });

  // Compras (contratação "eh_compra" + itens), já pagas ou em andamento
  const lojas = {
    kimono: novo('PJ', { razao_social: 'KIMONO FORTE ARTIGOS ESPORTIVOS LTDA', nome_fantasia: 'Kimono Forte' }),
    tatame: novo('PJ', { razao_social: 'TATAMEMAX COMERCIO DE EVA LTDA', nome_fantasia: 'TatameMax' }),
    malharia: novo('PJ', { razao_social: 'MALHARIA TECER LTDA', nome_fantasia: 'Tecer Uniformes' }),
    padaria: novo('PJ', { razao_social: 'PANIFICADORA BOM GOSTO LTDA', nome_fantasia: 'Padaria Bom Gosto' }),
    papelaria: novo('PJ', { razao_social: 'PAPELARIA AQUARELA LTDA', nome_fantasia: 'Papelaria Aquarela' }),
    som: novo('PJ', { razao_social: 'SOM E LUZ EQUIPAMENTOS LTDA', nome_fantasia: 'Som & Luz' }),
    costura: novo('PJ', { razao_social: 'ATELIE AGULHA DE OURO CONFECCOES LTDA', nome_fantasia: 'Agulha de Ouro' })
  };
  const concorrentes = [novo('PJ', { razao_social: 'CASA DO ESPORTE COMERCIO LTDA' }), novo('PJ', { razao_social: 'MEGA SUPRIMENTOS LTDA' })];
  // [projeto, rubrica, loja, data da compra, nº parcelas, itens [descrição, unidade, qtd, valor]]
  const compras = [
    ['JIU', 'kimono', 'kimono', '2026-03-10', 1, [['Kimono infantil branco M1–M3', 'und', 35, 179.9], ['Kimono juvenil branco A0–A2', 'und', 25, 199.9]]],
    ['JIU', 'tatame', 'tatame', '2026-03-05', 3, [['Tatame EVA 1 m × 1 m × 30 mm', 'und', 40, 92.5]]],
    ['JIU', 'camiseta', 'malharia', '2026-04-14', 1, [['Camiseta algodão com logo do projeto (P ao GG)', 'und', 80, 34]]],
    ['JIU', 'escritorio', 'papelaria', '2026-03-20', 1, [['Papel A4 (resma)', 'resma', 10, 29.9], ['Caneta esferográfica (caixa)', 'cx', 4, 32], ['Pasta catálogo', 'und', 12, 14.5], ['Toner para impressora', 'und', 2, 189]]],
    ['JIU', 'lanche', 'padaria', '2026-04-01', 1, [['Kit lanche (pão, fruta e suco) – abril', 'kit', 260, 4.5]]],
    ['JIU', 'lanche', 'padaria', '2026-05-01', 1, [['Kit lanche (pão, fruta e suco) – maio', 'kit', 260, 4.5]]],
    ['JIU', 'lanche', 'padaria', dtYm_(dtMes_(hoje, -1)) + '-02', 1, [['Kit lanche (pão, fruta e suco) – mês anterior', 'kit', 250, 4.6]]],
    ['ART', 'artes', 'papelaria', '2026-05-08', 2, [['Tinta guache 250 ml', 'und', 120, 6.9], ['Pincel chato nº 12', 'und', 80, 4.5], ['Papel canson A3 (bloco)', 'bloco', 40, 21], ['Argila 1 kg', 'pct', 30, 12.9]]],
    ['ART', 'figurino', 'costura', '2026-09-15', 1, [['Figurino para apresentação de fim de ano', 'und', 40, 115]]],
    ['ART', 'som', 'som', dtYm_(hoje) + '-02', 1, [['Caixa de som amplificada 400 W com microfone', 'und', 1, 2150]]]
  ];
  compras.forEach(cp => {
    const pr = P[cp[0]], rub = pr.rub[cp[1]], loja = lojas[cp[2]];
    const data = dtData_(cp[3]);
    if (data > hoje) return;
    const itens = cp[5].map((it, i) => ({ ordem: i + 1, descricao: it[0], unidade: it[1], quantidade: it[2], valor_unitario: it[3],
      valor_total: Math.round(it[2] * it[3] * 100) / 100 }));
    const total = Math.round(itens.reduce((s, i) => s + i.valor_total, 0) * 100) / 100;
    const dataCot = dtMais_(data, -rnd.int(5, 12));
    const n = cp[4];
    const dv = dividirTotal_(total, n);
    const ctr = dtAdd_(ctx, 'CONTRATACOES', {
      id_projeto: pr.p.id_projeto, id_rubrica: rub.id_rubrica, id_fornecedor: fornecedor(loja),
      objeto: 'Aquisição de ' + itens.map(i => String(i.quantidade).replace('.', ',') + ' ' + i.unidade + ' de ' + i.descricao).join(', '),
      tipo_despesa: rub.tipo_despesa === 'Prestação de serviço' ? 'Compra de bens' : rub.tipo_despesa, data_cotacao: dataCot,
      data_assinatura_contrato: dataCot, inicio_execucao: data, fim_execucao: data, num_parcelas: n, valor_parcela: dv.valor,
      valor_ultima_parcela: dv.ultima, valor_total_contratado: total, status: 'Em execução', observacoes: '', criado_em: new Date(),
      criado_por: ctx.usuario, carga_horaria_mensal: '', descricao_nf: '', modalidade: 'Mensal', unidade_execucao: '', valor_unitario: '',
      quantidade_contratada: '', eh_compra: true
    });
    itens.forEach(i => dtAdd_(ctx, 'ITENS_COMPRA', Object.assign({ id_contratacao: ctr.id_contratacao, id_projeto: pr.p.id_projeto }, i)));
    // 3 orçamentos da compra (o vencedor é a loja)
    dtProcessoCotacao_(ctx, rnd, pr, rub, rub.descricao, total, '', 1, dataCot, [loja].concat(concorrentes), ctr.id_contratacao);
    const parcelas = [];
    for (let k = 1; k <= n; k++) {
      parcelas.push(dtAdd_(ctx, 'PARCELAS', {
        id_contratacao: ctr.id_contratacao, id_projeto: pr.p.id_projeto, num_parcela: k, competencia: dtMes_(data, k - 1),
        valor_previsto: valorDaParcela_(k, n, dv.valor, dv.ultima), primeiro_pagamento: k === 1, status: 'Prevista'
      }));
    }
    parcelas.forEach(x => dtAndamentoParcela_(ctx, rnd, pr, ctr, loja, x, hoje));
    if (parcelas.every(x => x.status === 'Conferida')) ctr.status = 'Encerrada';
  });

  // Parcelas e andamento das contratações mensais
  contratos.forEach(x => {
    const c = x.ctr;
    const pr = c.id_projeto === P.JIU.p.id_projeto ? P.JIU : P.ART;
    for (let k = 1; k <= Number(c.num_parcelas); k++) {
      const parc = dtAdd_(ctx, 'PARCELAS', {
        id_contratacao: c.id_contratacao, id_projeto: c.id_projeto, num_parcela: k, competencia: dtMes_(c.inicio_execucao, k - 1),
        valor_previsto: valorDaParcela_(k, c.num_parcelas, c.valor_parcela, c.valor_ultima_parcela), primeiro_pagamento: k === 1, status: 'Prevista'
      });
      dtAndamentoParcela_(ctx, rnd, pr, c, x.f, parc, hoje);
    }
  });

  // Projeto em implantação (REF): só cotações, em vários estágios (nada contratado ainda)
  const ref = P.REF;
  [['coord', 2400, 'Aguardando assinaturas'], ['prof', 1700, 'Aguardando assinaturas'], ['pedag', 1900, 'Concluído']].forEach(s => {
    const rub = ref.rub[s[0]];
    const ps = [novo('MEI', { profissao: rub.descricao }), novo('MEI', { profissao: rub.descricao }), novo('PF', { profissao: rub.descricao })];
    dtProcessoCotacao_(ctx, rnd, ref, rub, rub.descricao, s[1], Number(rub.carga_horaria) || 20, 12, dtMais_(hoje, -rnd.int(3, 15)), ps, '', s[2]);
  });

  // Prestadores que só preencheram o formulário (ainda sem contratação)
  for (let i = 0; i < 4; i++) novo(rnd.chance(0.6) ? 'MEI' : 'PF', { profissao: rnd.um(['Professor(a) de música', 'Monitor(a)', 'Fotógrafo(a)', 'Nutricionista']) });

  return { todos: todos, educadores: educadores };
}

/** Contratação mensal (prestação de serviço) com o contrato (PDF de teste). As parcelas são criadas depois. */
function dtContratacaoMensal_(ctx, pr, rub, idForn, f, valorMes, inicio, n, dataCot, objeto) {
  const ctr = dtAdd_(ctx, 'CONTRATACOES', {
    id_projeto: pr.p.id_projeto, id_rubrica: rub.id_rubrica, id_fornecedor: idForn, objeto: objeto, tipo_despesa: rub.tipo_despesa,
    data_cotacao: dataCot, data_assinatura_contrato: dtMais_(dataCot, 7), inicio_execucao: inicio, fim_execucao: new Date(inicio.getFullYear(), inicio.getMonth() + n, 0),
    num_parcelas: n, valor_parcela: valorMes, valor_ultima_parcela: '', valor_total_contratado: Math.round(valorMes * n * 100) / 100,
    status: 'Em execução', observacoes: '', criado_em: new Date(), criado_por: ctx.usuario,
    carga_horaria_mensal: Number(rub.carga_horaria) || '', descricao_nf: 'Prestação de serviço de ' + objeto.toLowerCase() + ' no projeto ' + pr.p.nome_projeto,
    modalidade: 'Mensal', unidade_execucao: '', valor_unitario: '', quantidade_contratada: ''
  });
  dtContrato_(ctx, pr, ctr, f);
  return ctr;
}

function dtContrato_(ctx, pr, ctr, f) {
  const doc = dtArquivo_(ctx, pr.p.id_projeto, ctr.id_contratacao, 'Contrato', 'Contrato - ' + ctr.objeto.slice(0, 60) + ' - ' + (f.nome_completo || f.razao_social));
  ctr.id_doc_contrato = doc.id_documento;
}

/**
 * Processo de cotação com 3 cotações. pessoas[0] é a vencedora (menor valor).
 * idContratacao preenchido = processo "Contratado"; vazio = status informado (Aguardando assinaturas / Concluído).
 */
function dtProcessoCotacao_(ctx, rnd, pr, rub, funcao, valorMes, horas, meses, dataCot, pessoas, idContratacao, status) {
  status = idContratacao ? 'Contratado' : (status || 'Aguardando assinaturas');
  const proc = dtAdd_(ctx, 'PROCESSOS_COTACAO', {
    id_projeto: pr.p.id_projeto, id_rubrica: rub.id_rubrica, funcao: funcao, horas_mensais: horas, dias_mes: horas ? Math.round(horas / 4) : '',
    meses: meses, descricao_atividades: 'Atividades de ' + funcao.toLowerCase() + ' previstas no plano de trabalho do projeto ' + pr.p.nome_projeto + '.',
    data_cotacao: dataCot, status: status, id_contratacao: idContratacao || '', criado_em: new Date(), criado_por: ctx.usuario, id_modelo: ''
  });
  pessoas.forEach((f, i) => {
    const fator = i === 0 ? 1 : 1 + 0.04 * i + rnd() * 0.06;
    const vMes = Math.round(valorMes * fator * 100) / 100;
    const assinada = status !== 'Aguardando assinaturas' || i === 0;
    const doc = dtArquivo_(ctx, pr.p.id_projeto, idContratacao, 'Cotação', 'Cotação ' + (i + 1) + ' - ' + funcao + ' - ' + f.razao_social);
    dtAdd_(ctx, 'COTACOES', {
      id_contratacao: idContratacao || '', id_projeto: pr.p.id_projeto, razao_social: f.razao_social, cnpj: texto_(f.cnpj || f.cpf),
      valor: Math.round(vMes * meses * 100) / 100, data_cotacao: dataCot, vencedora: (idContratacao || status === 'Concluído') ? i === 0 : false,
      id_documento: doc.id_documento, id_processo: proc.id_processo, id_rubrica: rub.id_rubrica, resp_nome: f.nome_completo,
      resp_cpf: texto_(f.cpf), resp_endereco: f.endereco + ', ' + f.numero + ', ' + f.bairro + ', ' + f.cidade + '/' + f.uf + ', CEP ' + f.cep,
      resp_telefone: texto_(f.telefone), resp_email: f.email, valor_hora: horas ? Math.round(vMes / horas * 100) / 100 : '',
      valor_unitario_mensal: vMes, status: assinada ? 'Assinada' : 'Gerada – aguardando assinatura',
      id_documento_assinado: assinada ? doc.id_documento : ''
    });
  });
  return proc;
}

/**
 * Leva a parcela até a etapa que faria sentido hoje (pagamento no mês seguinte à competência):
 * competência há 3+ meses = Conferida; há 2 meses = Paga; mês passado = NF recebida/liberada/NF solicitada; depois = Prevista.
 */
function dtAndamentoParcela_(ctx, rnd, pr, ctr, f, parc, hoje) {
  const atraso = dtDifMeses_(parc.competencia, dtMes_(hoje));     // meses entre a competência e o mês atual
  if (atraso < 1) return;
  const mesPg = dtYm_(dtMes_(parc.competencia, 1));
  const pedidoNF = diaUtil_(mesPg, 1);
  let status;
  if (atraso >= 3) status = 'Conferida';
  else if (atraso === 2) status = rnd.chance(0.75) ? 'Paga' : 'Liberada para pagamento';
  else status = ['NF solicitada', 'NF recebida', 'Liberada para pagamento', 'NF recebida'][(ctx.ciclo = (ctx.ciclo || 0) + 1) % 4];
  if (pedidoNF > hoje) status = 'Prevista';
  if (status === 'Prevista') return;
  parc.status = status;
  parc.nf_solicitada_em = pedidoNF;
  parc.nf_solicitada_por = ctx.usuario;
  if (status === 'NF solicitada') return;

  const valor = Number(parc.valor_previsto);
  const eh = ehCompra_(ctr);
  const emissao = eh ? dtMais_(ctr.inicio_execucao, 0) : diaUtil_(mesPg, 2);
  const nome = (eh ? 'NF ' : 'NF e comprovante ') + mesTitulo_(dtYm_(parc.competencia)) + ' - ' + (f.razao_social || '').slice(0, 40);
  const doc = dtArquivo_(ctx, pr.p.id_projeto, ctr.id_contratacao, 'Nota fiscal', nome, { competencia: dtYm_(parc.competencia) });
  const conferida = status === 'Conferida';
  // Uma nota com valor diferente do previsto, para testar o aviso de divergência
  const divergente = conferida && rnd.chance(0.04);
  const valorNF = divergente ? Math.round((valor - 50) * 100) / 100 : valor;
  dtAdd_(ctx, 'NOTAS_FISCAIS', {
    id_parcela: parc.id_parcela, id_projeto: pr.p.id_projeto, tipo_documento: f.cnpj ? 'Nota fiscal' : 'Recibo',
    numero: conferida || rnd.chance(0.5) ? String(rnd.int(10, 999)) : '', data_emissao: conferida ? emissao : '',
    valor: conferida ? valorNF : '', descricao: ctr.descricao_nf ? ctr.descricao_nf + ' – ' + mesTitulo_(dtYm_(parc.competencia)) : ctr.objeto.slice(0, 120),
    cnpj_emitente: texto_(f.cnpj_cpf), razao_social_emitente: f.razao_social, id_documento: doc.id_documento,
    conferida: '', conferida_por: conferida ? ctx.usuario : '', conferida_em: conferida ? dtMais_(diaUtil_(mesPg, 5), 3) : '',
    divergencias: divergente ? 'valor da nota diferente do previsto (' + brl_(valor) + ')' : '', enviada_em: emissao, enviada_por: ctx.usuario
  });
  if (status === 'NF recebida') return;
  parc.liberada_em = diaUtil_(mesPg, 4);
  parc.liberada_por = ctx.usuario;
  if (status === 'Liberada para pagamento') return;
  const dataPg = diaUtil_(mesPg, 5);
  const forma = f.cnpj && !/^\d/.test(f.razao_social) ? 'Transferência' : 'PIX';
  dtAdd_(ctx, 'PAGAMENTOS', {
    id_parcela: parc.id_parcela, id_projeto: pr.p.id_projeto, forma_pagamento: forma,
    num_identificacao_pix: conferida ? texto_(dtDigitos_(rnd, 6)) : '', data_pagamento: dataPg, data_debito_conta: dataPg,
    valor: conferida ? valor : '', id_documento_comprovante: doc.id_documento, id_lancamento_extrato: '', conciliado: false,
    pago_por: ctx.usuario, registrado_em: dataPg
  });
}

// ── aba de formulário de prestadores (menu Prestadores de serviço) ──

const DT_FORM_CAB = ['Carimbo de data/hora', 'CNPJ', 'Razão social', 'Nome fantasia', 'Nome completo', 'CPF', 'RG', 'Rua', 'Número',
  'Complemento', 'Bairro', 'Cidade', 'Estado', 'CEP', 'Gênero', 'E-mail', 'Celular (WhatsApp)', 'Chave PIX', 'Banco', 'Agência',
  'Conta com dígito', 'Nacionalidade', 'Estado civil', 'Profissão', 'Cargo', 'Validade da certidão de antecedentes criminais'];

/**
 * Cria a aba TESTE_FORM_PRESTADORES (no formato das respostas do formulário) e, se o menu Prestadores
 * ainda não estiver ligado a nenhuma planilha, liga nesta aba. Se já estiver ligado, não mexe.
 */
function dtFormularioPrestadores_(todos, registro) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(DT_ABA_FORM);
  if (!sh) sh = ss.insertSheet(DT_ABA_FORM);
  sh.clear();
  const hoje = dtHoje_();
  const rnd = dtSorteio_(77);
  const linhas = todos.map((f, i) => {
    const val = dtMais_(hoje, rnd.int(-40, 170));        // alguns vencidos, outros perto de vencer
    return [dtMais_(hoje, -200 + i), f.cnpj || '', f.cnpj ? f.razao_social : '', f.nome_fantasia || '', f.nome_completo, f.cpf, f.rg,
      f.endereco, f.numero, f.complemento, f.bairro, f.cidade, f.uf, f.cep, f.representante_genero, f.email, f.telefone, f.chave_pix,
      f.banco, f.agencia, f.conta, f.nacionalidade, f.estado_civil, f.profissao, f.representante_cargo || '', val];
  });
  sh.getRange(1, 1, 1, DT_FORM_CAB.length).setValues([DT_FORM_CAB]).setFontWeight('bold');
  if (linhas.length) {
    const fmt = linhas.map(() => DT_FORM_CAB.map((h, j) => (j === 0 ? 'dd/MM/yyyy HH:mm:ss' : (j === DT_FORM_CAB.length - 1 ? 'dd/MM/yyyy' : '@'))));
    sh.getRange(2, 1, linhas.length, DT_FORM_CAB.length).setNumberFormats(fmt)
      .setValues(linhas.map(l => l.map((v, j) => (j === 0 || j === DT_FORM_CAB.length - 1 ? v : String(v === undefined ? '' : v)))));
  }
  sh.setFrozenRows(1);
  registro.form = DT_ABA_FORM;
  const cfg = configBaseForn_();
  if (cfg.id) return { conectado: false };
  registro.config_forn = { id: cfg.id || '', aba: cfg.aba || '', mapa: config_('forn_mapa') || '' };
  definirConfig_('forn_planilha_id', ss.getId(), 'Planilha do formulário de fornecedores');
  definirConfig_('forn_aba', DT_ABA_FORM, 'Aba de respostas do formulário de fornecedores');
  definirConfig_('forn_mapa', JSON.stringify(sugerirMapa_(DT_FORM_CAB)), 'Colunas do formulário de fornecedores');
  return { conectado: true };
}

// ── beneficiários, oficinas e presença ──

function dtBeneficiarios_(ctx, rnd, P, pessoas, hoje) {
  const recessos = [];
  [P.JIU, P.ART].forEach(pr => {
    [['Férias de julho', '2026-07-13', '2026-07-24'], ['Recesso de fim de ano', '2026-12-21', '2027-01-08']].forEach(r => {
      recessos.push(dtAdd_(ctx, 'BEN_RECESSOS', { id_projeto: pr.p.id_projeto, descricao: r[0], data_inicio: dtData_(r[1]), data_fim: dtData_(r[2]),
        criado_em: new Date(), criado_por: ctx.usuario }));
    });
  });
  const emRecesso = (idProj, d) => recessos.some(r => r.id_projeto === idProj && d >= r.data_inicio && d <= r.data_fim);

  const edu = k => (pessoas.educadores[k] || []);
  const ofDef = [
    ['JIU', 'Jiu-jitsu – Turma infantil', 'Fundamentos, quedas seguras, coordenação e brincadeiras de luta.', edu('JIU')[0], 'Seg, Qua', '14:00', '15:30', 'Tatame do IBK', 6, 10, 20, '2026-03-09'],
    ['JIU', 'Jiu-jitsu – Turma juvenil', 'Técnicas de solo, defesa pessoal e preparação para campeonatos.', edu('JIU')[1] || edu('JIU')[0], 'Ter, Qui', '15:30', '17:00', 'Tatame do IBK', 11, 17, 20, '2026-03-10'],
    ['ART', 'Dança urbana', 'Hip hop, break e criação coreográfica.', edu('ART')[1] || edu('ART')[0], 'Seg, Qua', '09:00', '10:30', 'Salão comunitário', 7, 14, 15, '2026-05-11'],
    ['ART', 'Artes visuais', 'Desenho, pintura, colagem e modelagem.', edu('ART')[0], 'Ter, Qui', '09:00', '10:30', 'Sala de artes', 6, 12, 15, '2026-05-12'],
    ['ART', 'Teatro', 'Jogos teatrais, expressão corporal e montagem de cena.', edu('ART')[0], 'Sex', '14:00', '16:00', 'Salão comunitário', 10, 17, 15, '2026-05-15']
  ];
  const oficinas = ofDef.map(o => {
    const pr = P[o[0]];
    const of = dtAdd_(ctx, 'OFICINAS', {
      id_projeto: pr.p.id_projeto, nome_oficina: o[1], descricao: o[2], educador_nome: o[3] || '', dias_semana: o[4],
      horario_inicio: o[5], horario_fim: o[6], local: o[7], idade_min: o[8], idade_max: o[9], vagas: o[10],
      data_inicio: dtData_(o[11]), data_fim: pr.fim, status: 'Em andamento', criado_em: new Date(), criado_por: ctx.usuario
    });
    return { of: of, pr: pr, ativos: [] };
  });
  // Oficina planejada do projeto em implantação (sem chamadas)
  dtAdd_(ctx, 'OFICINAS', { id_projeto: P.REF.p.id_projeto, nome_oficina: 'Reforço escolar – Turma A', descricao: 'Português e matemática (1º ao 5º ano).',
    educador_nome: '', dias_semana: 'Ter, Qui', horario_inicio: '14:00', horario_fim: '16:00', local: 'Sala 2', idade_min: 6, idade_max: 11,
    vagas: 20, data_inicio: P.REF.inicio, data_fim: P.REF.fim, status: 'Planejada', criado_em: new Date(), criado_por: ctx.usuario });

  // Crianças
  const tiposTermo = benTiposConsentimento_();
  const usados = {};
  const criancas = [];
  const seqPorAno = {};
  const N = 64;
  for (let i = 0; i < N; i++) {
    const fem = rnd.chance(0.5);
    let nome;
    do { nome = rnd.um(fem ? DT_NOMES_F : DT_NOMES_M) + ' ' + rnd.um(DT_SOBRENOMES) + ' ' + rnd.um(DT_SOBRENOMES); } while (usados[nome]);
    usados[nome] = true;
    const idade = rnd.int(6, 17);
    const nasc = dtMais_(dtData_('2026-03-01'), -(idade * 365 + rnd.int(0, 364)));
    const dataMat = dtNaFaixa_(rnd, dtData_('2026-02-16'), new Date(Math.min(hoje, dtData_('2026-11-30'))));
    let status = 'Matriculado';
    if (i >= N - 3) status = 'Pré-inscrito';
    else if (i >= N - 8) status = 'Lista de espera';
    else if (i >= N - 12) status = 'Desligado';
    const ano = dataMat.getFullYear();
    seqPorAno[ano] = (seqPorAno[ano] || 0) + 1;
    const mae = rnd.chance(0.8);
    const resp1 = dtPessoa_(rnd, mae).split(' ').slice(0, 1).concat(nome.split(' ').slice(-2)).join(' ');
    const deficiencia = rnd.chance(0.08);
    const diag = deficiencia || rnd.chance(0.07);
    const b = dtAdd_(ctx, 'BENEFICIARIOS', {
      id_instituicao: P.JIU.p.id_instituicao, num_matricula: texto_(ano + '-' + String(seqPorAno[ano]).padStart(4, '0')),
      data_matricula: dataMat, status: status, nome_completo: nome, nome_social: '', data_nascimento: nasc,
      sexo: rnd.chance(0.02) ? 'Prefere não informar' : (fem ? 'Feminino' : 'Masculino'),
      cor_raca: rnd.um(['Parda', 'Parda', 'Branca', 'Branca', 'Preta', 'Preta', 'Amarela', 'Indígena', 'Não declarada']),
      cpf: texto_(dtCpf_(rnd)), rg: '', certidao_nascimento: '', nis: rnd.chance(0.5) ? texto_(dtDigitos_(rnd, 11)) : '',
      cartao_sus: rnd.chance(0.6) ? texto_(dtDigitos_(rnd, 15)) : '', naturalidade: rnd.chance(0.85) ? 'Curitiba/PR' : rnd.um(['Ponta Grossa/PR', 'São Paulo/SP', 'Caracas/Venezuela', 'Porto Príncipe/Haiti']),
      nacionalidade: 'Brasileira', endereco: rnd.um(DT_RUAS), numero: String(rnd.int(10, 1800)), complemento: '', bairro: rnd.um(DT_BAIRROS),
      cidade: 'Curitiba', uf: 'PR', cep: texto_(dtCep_(rnd)), ponto_referencia: rnd.chance(0.3) ? 'Perto do mercado' : '',
      escola: rnd.um(DT_ESCOLAS), serie_ano: idade <= 14 ? (idade - 5) + 'º ano' : (idade - 14) + 'ª série EM', turno_escolar: rnd.um(['Manhã', 'Tarde']),
      condicoes_saude: rnd.chance(0.12) ? rnd.um(['Asma leve, usa bombinha quando necessário', 'Bronquite', 'Usa óculos']) : '',
      possui_diagnostico: diag, diagnostico_descricao: diag ? rnd.um(['TDAH', 'TEA nível 1 (autismo)', 'Dislexia']) : '',
      possui_deficiencia: deficiencia, deficiencia_descricao: deficiencia ? rnd.um(['Deficiência auditiva leve', 'Baixa visão']) : '',
      cid: diag && rnd.chance(0.5) ? rnd.um(['F90.0', 'F84.0', 'F81.0']) : '',
      alergias: rnd.chance(0.1) ? rnd.um(['Dipirona', 'Amendoim', 'Lactose', 'Picada de inseto']) : '',
      medicamentos: rnd.chance(0.05) ? 'Ritalina 10 mg (manhã)' : '', restricoes_alimentares: rnd.chance(0.06) ? 'Sem lactose' : '',
      contato_emergencia_nome: dtPessoa_(rnd, rnd.chance(0.6)), contato_emergencia_telefone: texto_(dtTelefone_(rnd)),
      resp1_nome: resp1, resp1_parentesco: mae ? 'Mãe' : 'Pai', resp1_cpf: texto_(dtCpf_(rnd)), resp1_rg: '',
      resp1_telefone: texto_(dtTelefone_(rnd)), resp1_email: rnd.chance(0.6) ? dtEmail_(resp1, 'email-teste.com.br') : '',
      resp1_profissao: rnd.um(['Diarista', 'Auxiliar de produção', 'Motorista', 'Do lar', 'Vendedora', 'Pedreiro', 'Cozinheira', 'Desempregado(a)']),
      resp2_nome: rnd.chance(0.4) ? dtPessoa_(rnd, !mae) : '', resp2_parentesco: '', resp2_cpf: '', resp2_telefone: '',
      pessoas_autorizadas_buscar: rnd.chance(0.5) ? dtPessoa_(rnd, true) + ' (avó)' : '', autoriza_saida_sozinho: idade >= 12 && rnd.chance(0.6),
      qtd_pessoas_casa: rnd.int(2, 7), renda_familiar: rnd.um(['Até 1/2 salário mínimo', 'De 1/2 a 1 salário', 'De 1/2 a 1 salário', 'De 1 a 2 salários', 'De 2 a 3 salários', 'Não informada']),
      beneficio_social: rnd.chance(0.55) ? rnd.um(['Bolsa Família', 'Bolsa Família', 'BPC']) : '',
      como_conheceu: rnd.um(['Indicação de vizinhos', 'Escola', 'CRAS', 'Redes sociais', 'Já participava de outro projeto']),
      observacoes: '', data_desligamento: status === 'Desligado' ? dtNaFaixa_(rnd, dtMais_(dataMat, 30), hoje) : '',
      motivo_desligamento: status === 'Desligado' ? rnd.um(['Mudou de cidade', 'Horário conflita com a escola', 'Família pediu o desligamento']) : '',
      criado_em: dataMat, criado_por: ctx.usuario
    });
    if (b.data_desligamento && b.data_desligamento > hoje) b.data_desligamento = hoje;
    if (status === 'Matriculado' || status === 'Desligado') {
      tiposTermo.forEach((t, k) => {
        const naoImagem = k === 0 && rnd.chance(0.12);
        dtAdd_(ctx, 'BEN_CONSENTIMENTOS', { id_beneficiario: b.id_beneficiario, tipo: t, resposta: naoImagem ? 'Não autoriza' : 'Autoriza',
          data: dataMat, responsavel_nome: resp1, observacao: '', criado_em: dataMat, criado_por: ctx.usuario });
      });
    }
    // perfil de frequência: a maioria vai bem; alguns faltam muito; 2 “somem” no fim (alerta de evasão)
    const perfil = i < 4 ? 'evasao' : rnd.um(['otimo', 'otimo', 'otimo', 'bom', 'bom', 'bom', 'regular', 'regular', 'baixo']);
    criancas.push({ b: b, idade: idade, status: status, perfil: perfil, dataMat: dataMat });
  }

  // Vínculos: oficina da faixa de idade; ~1/3 em duas oficinas (uma de cada projeto)
  criancas.forEach(c => {
    if (c.status === 'Pré-inscrito') return;
    const cabem = oficinas.filter(o => c.idade >= o.of.idade_min && c.idade <= o.of.idade_max);
    if (!cabem.length) return;
    const escolhidas = [rnd.um(cabem)];
    const outra = cabem.filter(o => o.pr !== escolhidas[0].pr);
    if (outra.length && rnd.chance(0.35)) escolhidas.push(rnd.um(outra));
    escolhidas.forEach(o => {
      const entrada = new Date(Math.max(c.dataMat, o.of.data_inicio));
      if (entrada > hoje) return;
      if (c.status === 'Desligado' && (!c.b.data_desligamento || c.b.data_desligamento <= entrada)) return;
      let status = c.status === 'Lista de espera' ? 'Lista de espera' : (c.status === 'Desligado' ? 'Encerrado' : 'Ativo');
      if (status === 'Ativo' && o.ativos.filter(a => a.v.status === 'Ativo').length >= Number(o.of.vagas)) status = 'Lista de espera';
      const v = dtAdd_(ctx, 'BEN_VINCULOS', {
        id_beneficiario: c.b.id_beneficiario, id_projeto: o.pr.p.id_projeto, id_oficina: o.of.id_oficina, data_entrada: entrada,
        data_saida: status === 'Encerrado' ? c.b.data_desligamento : '', status: status,
        motivo_saida: status === 'Encerrado' ? c.b.motivo_desligamento : '', observacoes: '', criado_em: entrada, criado_por: ctx.usuario
      });
      if (status === 'Ativo' || status === 'Encerrado') o.ativos.push({ c: c, v: v });
    });
  });

  // Chamadas: todas as datas da oficina até ontem, menos férias/recesso
  const ontem = dtMais_(hoje, -1);
  const pPres = { otimo: 0.96, bom: 0.9, regular: 0.84, baixo: 0.55, evasao: 0.85 };
  const atividades = {
    'Jiu-jitsu – Turma infantil': ['Aquecimento lúdico e rolamentos', 'Quedas para trás e para os lados', 'Jogo do pega-faixa', 'Posição de montada e saída', 'Raspagem básica da guarda', 'Circuito de coordenação'],
    'Jiu-jitsu – Turma juvenil': ['Passagem de guarda', 'Defesa pessoal: saída de agarrão', 'Treino de finalizações', 'Rola técnico', 'Preparação física', 'Regras de competição'],
    'Dança urbana': ['Aquecimento e grooves básicos', 'Top rock e footwork', 'Criação de sequência em grupo', 'Ensaio da coreografia', 'Batalha amistosa'],
    'Artes visuais': ['Desenho de observação', 'Pintura com guache', 'Colagem com revistas', 'Modelagem em argila', 'Exposição dos trabalhos'],
    'Teatro': ['Jogos de confiança', 'Improviso em duplas', 'Leitura do texto', 'Ensaio de cena', 'Expressão corporal']
  };
  const justificativas = ['Consulta médica', 'Estava doente', 'Viagem com a família', 'Atividade da escola', 'Chuva forte'];
  oficinas.forEach(o => {
    const fim = new Date(Math.min(ontem, o.of.data_fim));
    const datas = benDiasDaOficina_(o.of.dias_semana, o.of.data_inicio, fim).map(dtData_).filter(d => !emRecesso(o.of.id_projeto, d));
    datas.forEach((d, k) => {
      const lista = o.ativos.filter(a => a.v.data_entrada <= d && (!a.v.data_saida || a.v.data_saida >= d));
      if (!lista.length) return;
      const ch = dtAdd_(ctx, 'BEN_CHAMADAS', {
        id_projeto: o.of.id_projeto, id_oficina: o.of.id_oficina, data: d, educador_nome: o.of.educador_nome,
        atividade_realizada: atividades[o.of.nome_oficina][k % atividades[o.of.nome_oficina].length],
        total_presentes: 0, total_faltas: 0, total_justificadas: 0, criado_em: d, criado_por: ctx.usuario
      });
      const finalEvasao = dtDifMeses_(d, hoje) === 0 || (hoje - d) < 21 * 864e5;
      lista.forEach(a => {
        let sit;
        if (a.c.perfil === 'evasao' && finalEvasao) sit = 'Falta';
        else sit = rnd.chance(pPres[a.c.perfil]) ? 'Presente' : (rnd.chance(0.35) ? 'Falta justificada' : 'Falta');
        if (sit === 'Presente') ch.total_presentes++; else if (sit === 'Falta') ch.total_faltas++; else ch.total_justificadas++;
        dtAdd_(ctx, 'BEN_PRESENCAS', { id_chamada: ch.id_chamada, id_beneficiario: a.c.b.id_beneficiario, id_projeto: o.of.id_projeto,
          id_oficina: o.of.id_oficina, data: d, situacao: sit, justificativa: sit === 'Falta justificada' ? rnd.um(justificativas) : '',
          criado_em: d, criado_por: ctx.usuario });
      });
    });
  });

  // Ocorrências, encaminhamentos e acompanhamentos (alguns, para testar a ficha)
  const ativas = criancas.filter(c => c.status === 'Matriculado');
  const oco = [
    ['Conflito entre crianças', 'Baixa', 'Discussão durante a atividade em grupo; conversamos com as duas crianças.', 'Mediação do conflito e combinados da turma.', false],
    ['Saúde / acidente', 'Média', 'Torceu o tornozelo durante o aquecimento.', 'Gelo no local, responsável buscou a criança.', false],
    ['Faltas recorrentes', 'Média', 'Faltou às últimas aulas sem justificativa.', 'Contato telefônico com a família.', false],
    ['Comportamento', 'Baixa', 'Dificuldade de seguir as regras do jogo.', 'Conversa individual e acompanhamento do educador.', false],
    ['Questão familiar', 'Média', 'Relatou mudança recente na família e está mais quieta.', 'Encaminhado para conversa com a equipe técnica.', true],
    ['Suspeita de violação de direitos', 'Alta', 'Criança chegou com marcas no braço e relatou situação em casa.', 'Comunicado à coordenação; encaminhamento ao Conselho Tutelar.', true],
    ['Faltas recorrentes', 'Baixa', 'Três faltas seguidas.', 'Mensagem para a responsável.', false],
    ['Saúde / acidente', 'Baixa', 'Sangramento no nariz durante a aula.', 'Primeiros socorros; família avisada.', false]
  ];
  const ocorrencias = oco.map((x, i) => {
    const c = i < 4 ? criancas[i] : ativas[(i * 7) % ativas.length];
    const vin = ctx.linhas.BEN_VINCULOS.find(v => v.id_beneficiario === c.b.id_beneficiario);
    const data = dtNaFaixa_(rnd, dtMais_(hoje, -90), dtMais_(hoje, -2));
    return dtAdd_(ctx, 'BEN_OCORRENCIAS', { id_beneficiario: c.b.id_beneficiario, id_projeto: vin ? vin.id_projeto : '', id_oficina: vin ? vin.id_oficina : '',
      data: data, tipo: x[0], gravidade: x[1], descricao: x[2], providencias: x[3], responsavel_comunicado: true, data_comunicacao: data,
      status: i % 3 === 0 ? 'Encerrada' : (i % 3 === 1 ? 'Em acompanhamento' : 'Aberta'), sigiloso: x[4], criado_em: data, criado_por: ctx.usuario });
  });
  const enc = [
    [5, 'Conselho Tutelar', 'Conselho Tutelar – Regional Bairro Novo', 'Suspeita de violação de direitos relatada pela criança.', 'Em atendimento'],
    [4, 'CRAS', 'CRAS Vila Nova – PAIF', 'Família em situação de vulnerabilidade após mudança na composição familiar.', 'Recebido pelo serviço'],
    [2, 'Escola', 'Escola Municipal Jardim Esperança', 'Alinhar acompanhamento das faltas com a escola.', 'Concluído'],
    [-1, 'UBS / Saúde', 'UBS Parque das Flores', 'Avaliação oftalmológica (dificuldade para enxergar o quadro).', 'Sem retorno']
  ];
  enc.forEach(x => {
    const o = x[0] >= 0 ? ocorrencias[x[0]] : null;
    const idBen = o ? o.id_beneficiario : ativas[3].b.id_beneficiario;
    const data = o ? dtMais_(o.data, 1) : dtMais_(hoje, -40);
    dtAdd_(ctx, 'BEN_ENCAMINHAMENTOS', { id_beneficiario: idBen, id_ocorrencia: o ? o.id_ocorrencia : '', data: data, servico_destino: x[1],
      orgao_nome: x[2], contato_nome: dtPessoa_(rnd, true), contato_telefone: texto_('(41) 3' + dtDigitos_(rnd, 3) + '-' + dtDigitos_(rnd, 4)),
      motivo: x[3], status: x[4], data_retorno: x[4] === 'Concluído' ? dtMais_(data, 12) : '',
      retorno_descricao: x[4] === 'Concluído' ? 'Escola vai acompanhar a frequência e avisar o IBK.' : '', criado_em: data, criado_por: ctx.usuario });
  });
  const acp = [
    ['Atendimento à família', 'Social', 'Conversa com a mãe sobre a rotina da criança e acesso a benefícios.'],
    ['Visita domiciliar', 'Social', 'Visita para entender a situação da família após faltas.'],
    ['Atendimento individual', 'Psicológica', 'Escuta individual; criança relatou ansiedade com a escola.'],
    ['Contato com a escola', 'Pedagógica', 'Conversa com a pedagoga da escola sobre o desempenho.'],
    ['Evolução pedagógica', 'Pedagógica', 'Melhorou a concentração e a participação nas atividades.'],
    ['Reunião de equipe', 'Social', 'Estudo de caso com a equipe técnica.'],
    ['Atendimento individual', 'Psicológica', 'Segundo atendimento; combinados para a próxima semana.'],
    ['Atendimento à família', 'Saúde', 'Orientação sobre consulta na UBS.'],
    ['Evolução pedagógica', 'Pedagógica', 'Participou da apresentação de fim de semestre.'],
    ['Visita domiciliar', 'Social', 'Família recebeu bem a equipe; situação estável.']
  ];
  acp.forEach((x, i) => {
    const c = ativas[(i * 5 + 1) % ativas.length];
    const data = dtNaFaixa_(rnd, dtMais_(hoje, -120), dtMais_(hoje, -1));
    dtAdd_(ctx, 'BEN_ACOMPANHAMENTOS', { id_beneficiario: c.b.id_beneficiario, data: data, tipo: x[0], area: x[1],
      profissional: x[1] === 'Psicológica' ? 'Psicóloga do projeto' : (x[1] === 'Pedagógica' ? 'Coordenação pedagógica' : 'Assistente social'),
      descricao: x[2], proximos_passos: i % 2 ? 'Novo contato em 15 dias.' : '', data_proximo: i % 2 ? dtMais_(data, 15) : '',
      criado_em: data, criado_por: ctx.usuario });
  });
}

// ───────────────────────── apagar ─────────────────────────

function apagarDadosTeste_() {
  registrarModulos_();
  prepararAbaExecucoes_();
  const props = PropertiesService.getScriptProperties();
  const txt = props.getProperty(DT_PROP);
  if (!txt) throw new Error('Não há dados de teste registrados.');
  const reg = JSON.parse(txt);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  // Abas com registros (ID na coluna A). Usuários, auditoria, lixeira e modelos nunca são mexidos.
  const fora = ['USUARIOS', 'AUDITORIA', 'LIXEIRA', 'MODELOS_CONTRATO'];
  const abasDados = Object.keys(PREFIXOS).filter(a => fora.indexOf(a) === -1 && ss.getSheetByName(a));
  const tabelas = {};
  abasDados.forEach(aba => {
    const sh = ss.getSheetByName(aba);
    if (sh.getLastRow() < 2) return;
    const ncol = sh.getLastColumn();
    const vals = sh.getRange(1, 1, sh.getLastRow(), ncol).getValues();
    tabelas[aba] = { sh: sh, cab: vals.shift().map(String), vals: vals, sai: vals.map(() => false), ncol: ncol };
  });
  // 1) as linhas criadas pelo gerador (faixas de IDs reservadas)
  const removidos = {};
  Object.keys(tabelas).forEach(aba => {
    const t = tabelas[aba], fx = (reg.faixas || {})[aba], pref = PREFIXOS[aba] + '-';
    if (!fx) return;
    t.vals.forEach((l, i) => {
      const id = String(l[0] || '');
      const num = id.indexOf(pref) === 0 ? Number(id.slice(pref.length)) : NaN;
      if (num >= fx[0] && num <= fx[1]) { t.sai[i] = true; removidos[id] = true; }
    });
  });
  // 2) o que foi feito depois em cima dos dados de teste (ex.: uma chamada ou compra lançada num projeto de teste)
  const refs = ['id_projeto', 'id_contratacao', 'id_parcela', 'id_processo', 'id_beneficiario', 'id_oficina', 'id_chamada', 'id_ocorrencia'];
  for (let volta = 0; volta < 5; volta++) {
    let mudou = false;
    Object.keys(tabelas).forEach(aba => {
      const t = tabelas[aba];
      const cols = refs.map(r => t.cab.indexOf(r)).filter(i => i > 0);
      t.vals.forEach((l, i) => {
        if (t.sai[i] || !cols.some(c => removidos[String(l[c])])) return;
        t.sai[i] = true; removidos[String(l[0])] = true; mudou = true;
      });
    });
    if (!mudou) break;
  }
  let linhas = 0, abas = 0;
  Object.keys(tabelas).forEach(aba => {
    const t = tabelas[aba];
    const ficam = t.vals.filter((l, i) => !t.sai[i]);
    if (ficam.length === t.vals.length) return;
    linhas += t.vals.length - ficam.length;
    abas++;
    t.sh.getRange(2, 1, t.vals.length, t.ncol).clearContent();
    if (ficam.length) t.sh.getRange(2, 1, ficam.length, t.ncol).setValues(ficam);
    invalidar_(aba);
  });
  if (reg.form) {
    const sh = ss.getSheetByName(reg.form);
    if (sh) ss.deleteSheet(sh);
  }
  if (reg.config_forn) {
    definirConfig_('forn_planilha_id', reg.config_forn.id, 'Planilha do formulário de fornecedores');
    definirConfig_('forn_aba', reg.config_forn.aba, 'Aba de respostas do formulário de fornecedores');
    definirConfig_('forn_mapa', reg.config_forn.mapa, 'Colunas do formulário de fornecedores');
  }
  if (reg.pasta) { try { DriveApp.getFolderById(reg.pasta).setTrashed(true); } catch (e) {} }
  props.deleteProperty(DT_PROP);
  invalidar_();
  registrarAuditoria_('', 'DADOS_TESTE', '', 'apagar', null, { linhas: linhas });
  return { linhas: linhas, abas: abas };
}
