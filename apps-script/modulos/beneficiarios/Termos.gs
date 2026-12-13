/**
 * Termos.gs – termos de autorização da matrícula (Módulo BENEFICIÁRIOS · Sistema IBK)
 *
 * Três modelos: Uso de imagem e voz · Tratamento de dados pessoais (LGPD) · Passeios e atividades externas.
 *
 * Como funciona
 *  1. Na primeira vez, o sistema cria os três modelos como Google Docs, na pasta "Modelos de termos" do Drive,
 *     a partir dos textos abaixo, e guarda o ID de cada um em CONFIG (termo_modelo_imagem_id, …).
 *     Depois disso, quem manda é o Google Docs: para mudar um termo, edite o documento modelo (pela ficha →
 *     Termos e autorizações → Modelos dos termos). Os textos deste arquivo só servem para criar os modelos.
 *  2. Na ficha da criança, "Gerar termos para assinatura" copia os modelos escolhidos para um documento só,
 *     troca os campos {{…}} pelos dados da ficha, transforma em PDF e abre para imprimir.
 *     O documento temporário vai para a lixeira; nenhuma cópia sem assinatura fica guardada.
 *  3. A família assina, a equipe marca a resposta na aba Termos e anexa o termo assinado na aba Documentos.
 *
 * Campos que o sistema preenche (pode usar qualquer um no Google Docs, entre chaves duplas):
 *  instituicao_nome, instituicao_cnpj, instituicao_endereco, instituicao_municipio, instituicao_email,
 *  instituicao_telefone, instituicao_cmdca, cmdca_nome, encarregado_nome, encarregado_contato, representante_nome,
 *  crianca_nome, crianca_nome_social, crianca_nascimento, crianca_idade, crianca_documento, num_matricula,
 *  responsavel_nome, responsavel_cpf, responsavel_rg, responsavel_parentesco, responsavel_telefone,
 *  responsavel_email, responsavel_endereco, responsavel2_nome, responsavel2_cpf, projetos, contato_emergencia,
 *  alergias, medicamentos, restricoes_alimentares, condicoes_saude, pessoas_autorizadas_buscar,
 *  saida_sozinho, local_data, data_hoje, versao_termo.
 *  Campo vazio na ficha sai como linha em branco (____), para preencher à mão.
 *
 * Formato dos textos abaixo (só para criar os modelos):
 *  "# " título · "## " seção · "- " item · "| a | b |" linha de tabela (a 1ª é o cabeçalho) · "> " nota pequena
 *  "@assinatura Rótulo" linha de assinatura · "===" quebra de página · **negrito** · demais linhas = parágrafo.
 *  O arquivo ferramentas/gerar_termos_docx.py lê estes mesmos textos e gera as versões .docx para revisão.
 *
 * ⚠ Os textos seguem a legislação federal vigente em dez/2026 (ECA, LGPD, Código Civil, Res. CNJ 295/2019,
 *   CTB, Lei 13.019/2014) e as normas de Curitiba (Lei 7.829/1991 – COMTIBA; fretamento cadastrado na URBS;
 *   Lei 11.328/2004 – transporte escolar). Para outro cliente, troque as referências de Curitiba no modelo.
 *   Devem ser revistos por advogado(a) antes do uso.
 */

const TERMOS_VERSAO = '1.2 (dez/2026)';
const TERMOS_PASTA_MODELOS = 'Modelos de termos';

/** chave → tipo de consentimento (o mesmo nome da lista da aba Termos) e chave em CONFIG. */
const TERMOS_TIPOS = [
  { chave: 'imagem',   tipo: 'Uso de imagem e voz',                  config: 'termo_modelo_imagem_id',
    nome: 'Modelo – Termo de autorização de uso de imagem e voz' },
  { chave: 'lgpd',     tipo: 'Tratamento de dados pessoais (LGPD)',  config: 'termo_modelo_lgpd_id',
    nome: 'Modelo – Termo de tratamento de dados pessoais (LGPD)' },
  { chave: 'passeios', tipo: 'Passeios e atividades externas',       config: 'termo_modelo_passeios_id',
    nome: 'Modelo – Termo de autorização para passeios e atividades externas' }
];

/** Chaves de CONFIG que o módulo cria (entram em moduloBeneficiarios_().config). */
const TERMOS_CONFIG = [
  ['termo_modelo_imagem_id', '', 'Google Docs modelo do termo de uso de imagem e voz (criado sozinho na 1ª vez)'],
  ['termo_modelo_lgpd_id', '', 'Google Docs modelo do termo de tratamento de dados (LGPD) (criado sozinho na 1ª vez)'],
  ['termo_modelo_passeios_id', '', 'Google Docs modelo do termo de passeios e atividades externas (criado sozinho na 1ª vez)'],
  ['lgpd_encarregado_nome', '', 'Encarregado(a) de dados pessoais (LGPD art. 41) – nome ou setor'],
  ['lgpd_encarregado_contato', '', 'Encarregado(a) de dados pessoais – e-mail/telefone para a família'],
  ['cmdca_inscricao', '', 'Nº de inscrição da instituição no CMDCA (sai nos termos)'],
  ['cmdca_nome', 'Conselho Municipal dos Direitos da Criança e do Adolescente de Curitiba (COMTIBA)', 'Nome do CMDCA do município da instituição (sai nos termos)']
];

// ───────────────────────── textos dos modelos ─────────────────────────

const TERMOS_TEXTOS = {

imagem: `
# TERMO DE AUTORIZAÇÃO DE USO DE IMAGEM E VOZ DE CRIANÇA OU ADOLESCENTE
> Versão {{versao_termo}} · Matrícula nº {{num_matricula}}
## 1. Identificação
**Instituição:** {{instituicao_nome}}, CNPJ {{instituicao_cnpj}}, com sede em {{instituicao_endereco}}, inscrita no {{cmdca_nome}} sob o nº {{instituicao_cmdca}}.
**Criança ou adolescente:** {{crianca_nome}}, nascido(a) em {{crianca_nascimento}} ({{crianca_idade}}), documento {{crianca_documento}}.
**Responsável legal:** {{responsavel_nome}}, CPF {{responsavel_cpf}}, RG {{responsavel_rg}}, {{responsavel_parentesco}}, residente em {{responsavel_endereco}}, telefone {{responsavel_telefone}}, e-mail {{responsavel_email}}.
## 2. O que este termo autoriza
Eu, responsável legal acima identificado(a), no exercício do poder familiar, da guarda ou da tutela, decido sobre a captação e o uso da imagem (fotografias e vídeos) e da voz da criança ou adolescente acima, registradas durante as oficinas, aulas, eventos, apresentações, passeios e demais atividades da instituição, conforme as opções que marquei abaixo:
| Uso da imagem e da voz | Autorizo | Não autorizo |
| **a) Registro interno e pedagógico:** fotos e vídeos para acompanhar as atividades, o planejamento pedagógico e o arquivo interno da instituição. | ☐ | ☐ |
| **b) Prestação de contas:** relatórios e comprovação das atividades entregues à Prefeitura, aos conselhos de direitos, aos órgãos de controle e aos financiadores e parceiros do projeto. | ☐ | ☐ |
| **c) Divulgação nos canais da instituição:** site, redes sociais, informativos, murais e materiais impressos da instituição. | ☐ | ☐ |
| **d) Imprensa e campanhas:** reportagens, exposições, campanhas de captação de recursos e materiais de parceiros, sempre sobre o trabalho da instituição. | ☐ | ☐ |
| **e) Voz e depoimentos:** gravação da voz, entrevistas e depoimentos da criança ou adolescente. | ☐ | ☐ |
Quando um uso não for autorizado, a instituição só usará registros em que a criança ou o adolescente não possa ser identificado(a) (por exemplo, de costas, à distância ou com o rosto desfocado).
## 3. Compromissos da instituição
- A autorização é **gratuita**. A instituição não vende nem cede a imagem ou a voz para fins comerciais.
- A criança ou o adolescente será identificado(a), quando necessário, apenas pelo primeiro nome ou nome social. Nunca será divulgado o nome completo junto com endereço, escola, rotina ou localização em tempo real.
- Não serão divulgadas imagens que exponham a criança ou o adolescente a situação vexatória ou constrangedora, com nudez ou trajes de banho, nem imagens que revelem condição de saúde, deficiência, situação socioeconômica, violência sofrida, medida de proteção, acolhimento ou ato infracional.
- A imagem e a voz não serão usadas em montagens, edições que mudem o sentido, conteúdos gerados ou alterados por inteligência artificial, nem para treinar sistemas de inteligência artificial.
- A vontade da criança ou do adolescente será respeitada: quem demonstrar que não quer ser fotografado(a) ou gravado(a) não será.
- Os arquivos ficam guardados com acesso restrito à equipe e só são repassados a terceiros dentro das finalidades marcadas acima.
## 4. Recusa e cancelamento
A recusa, total ou parcial, **não impede** a matrícula nem a participação em nenhuma atividade. Posso cancelar ou mudar esta autorização a qualquer momento, por escrito. A partir do pedido, a instituição deixa de fazer novos usos e retira de seus próprios canais (site e redes sociais), em até 10 dias úteis, as publicações em que a criança ou o adolescente apareça. Materiais impressos já distribuídos e documentos de prestação de contas já entregues a órgãos públicos não podem ser recolhidos.
## 5. Prazo
Esta autorização vale enquanto a criança ou o adolescente participar das atividades da instituição. Depois do desligamento não haverá novas divulgações. Os registros já feitos permanecem no arquivo da instituição pelo prazo exigido na prestação de contas (Lei nº 13.019/2014, art. 68) e, depois disso, são eliminados ou mantidos apenas como memória institucional, sem nova divulgação. A instituição poderá pedir a renovação deste termo a cada ano ou quando mudar o responsável legal.
## 6. Fundamento legal
> Constituição Federal, arts. 5º, X e XXVIII, "a", e 227; Código Civil, arts. 11, 12, 20 e 1.634; Estatuto da Criança e do Adolescente (Lei nº 8.069/1990), arts. 15 a 18, 100, parágrafo único, V e XII, 143, 240, 241-A a 241-E e 247; Lei Geral de Proteção de Dados (Lei nº 13.709/2018), art. 14; Convenção sobre os Direitos da Criança (Decreto nº 99.710/1990), arts. 12 e 16; Lei Municipal de Curitiba nº 7.829/1991 (COMTIBA); e demais normas do Estado do Paraná e do Município de {{instituicao_municipio}} aplicáveis.
{{local_data}}
@assinatura {{responsavel_nome}} – Responsável legal
@assinatura Segundo(a) responsável (opcional): {{responsavel2_nome}}
**Manifestação da criança ou do adolescente:** fui informado(a), com palavras que entendi, sobre o uso das minhas fotos, vídeos e voz, e concordo.
@assinatura {{crianca_nome}} (a partir de 12 anos, ou quando puder se manifestar)
@assinatura Representante da instituição (nome e cargo)
`,

lgpd: `
# TERMO DE CIÊNCIA E CONSENTIMENTO PARA TRATAMENTO DE DADOS PESSOAIS (LGPD)
> Versão {{versao_termo}} · Matrícula nº {{num_matricula}}
## 1. Identificação
**Instituição (controladora dos dados):** {{instituicao_nome}}, CNPJ {{instituicao_cnpj}}, com sede em {{instituicao_endereco}}, e-mail {{instituicao_email}}, telefone {{instituicao_telefone}}.
**Encarregado(a) pelo tratamento de dados:** {{encarregado_nome}}, contato {{encarregado_contato}}.
**Criança ou adolescente (titular dos dados):** {{crianca_nome}}, nascido(a) em {{crianca_nascimento}}, documento {{crianca_documento}}.
**Responsável legal:** {{responsavel_nome}}, CPF {{responsavel_cpf}}, {{responsavel_parentesco}}, telefone {{responsavel_telefone}}, e-mail {{responsavel_email}}.
Este termo explica, de forma simples, quais dados a instituição coleta, para que usa, com quem compartilha, por quanto tempo guarda e quais são os seus direitos, conforme a Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018). Todo tratamento de dados da criança ou do adolescente é feito no seu **melhor interesse**.
## 2. Quais dados coletamos
- **Da criança ou do adolescente:** nome, nome social, data de nascimento, sexo, documentos (certidão, RG, CPF, NIS, Cartão SUS), naturalidade, endereço, escola, série e turno, frequência, participação nas oficinas e registros pedagógicos.
- **Dados sensíveis (tratados com cuidado especial):** cor ou raça, informações de saúde (condições, diagnósticos, deficiência, CID, alergias, medicamentos e restrições alimentares) e, quando houver, registros de acompanhamento social.
- **Dos responsáveis e da família:** nome, documentos, parentesco, telefone, e-mail, profissão, composição familiar, faixa de renda e benefícios sociais.
## 3. Para que usamos os dados
| Finalidade | Base legal (LGPD) |
| Matrícula, organização das turmas, chamada, frequência e acompanhamento pedagógico | Execução das atividades contratadas pela família (art. 7º, V) |
| Prestação de contas à Prefeitura, aos conselhos de direitos, aos órgãos de controle e aos financiadores dos projetos (relatórios, listas de presença e metas) | Cumprimento de obrigação legal ou regulatória (art. 7º, II, e art. 11, II, "a"), Lei nº 13.019/2014 e termos de fomento ou colaboração |
| Registros exigidos pelo {{cmdca_nome}} e pela rede de assistência social | Obrigação legal (art. 7º, II, e art. 11, II, "a"); ECA, arts. 90 e 91 |
| Cuidado com a saúde e a segurança nas atividades (alergias, medicamentos, contato de emergência) | Proteção da vida e da integridade física (art. 7º, VII, e art. 11, II, "e") |
| Comunicação ao Conselho Tutelar e às autoridades em caso de suspeita ou confirmação de violência | Obrigação legal (ECA, arts. 13 e 70-B; Lei nº 13.431/2017; Lei nº 14.344/2022) |
| Contato com a família sobre as atividades | Execução das atividades (art. 7º, V, e art. 14, § 3º) |
| Indicadores e relatórios de resultados | Dados agregados ou anonimizados, sem identificar a criança (art. 12) |
| Usos que dependem do seu consentimento (item 7) | Consentimento específico e em destaque do responsável (art. 14, § 1º) |
Os dados das finalidades acima, exceto as do item 7, são necessários para a matrícula, por exigência legal e para a segurança da criança ou do adolescente.
## 4. Com quem compartilhamos
- Prefeitura, {{cmdca_nome}} e outros conselhos de direitos, Tribunal de Contas, Ministério Público, Poder Judiciário e Conselho Tutelar, somente quando a lei ou o termo do projeto exigir.
- Financiadores e parceiros dos projetos, preferencialmente com dados agregados ou anonimizados.
- Serviços da rede de proteção (CRAS, CREAS, UBS, escola e outros), quando a lei exigir ou com o seu consentimento (item 7).
- Empresas que prestam serviço de tecnologia à instituição (por exemplo, armazenamento em nuvem e e-mail), que só podem usar os dados para prestar esse serviço. Esses dados podem ficar em servidores fora do Brasil, com as garantias previstas no art. 33 da LGPD.
A instituição **não vende** dados pessoais e não os usa para publicidade.
## 5. Por quanto tempo guardamos
Os dados ficam guardados enquanto a criança ou o adolescente participar das atividades e, depois, pelo prazo exigido na prestação de contas dos projetos (10 anos, conforme a Lei nº 13.019/2014, art. 68) ou outro prazo legal. Depois disso, são eliminados ou anonimizados (LGPD, art. 16).
## 6. Como protegemos
- Acesso ao sistema por usuário e senha individuais, com permissões por função. Dados sensíveis e registros sigilosos só são vistos pela equipe técnica.
- Registro de quem consulta e altera os dados, e documentos guardados em pastas de acesso restrito.
- Os funcionários e voluntários assumem o dever de sigilo.
- Em caso de incidente de segurança que possa causar risco ou dano relevante, a família e a Autoridade Nacional de Proteção de Dados (ANPD) serão avisadas (LGPD, art. 48).
## 7. Consentimentos específicos (marque cada item)
| Uso | Autorizo | Não autorizo |
| Encaminhar dados da criança ou do adolescente para serviços da rede (CRAS, CREAS, UBS, escola e outros) quando a equipe avaliar que é para o bem dele(a), fora dos casos em que a lei já obriga | ☐ | ☐ |
| Receber comunicados da instituição por WhatsApp, SMS ou e-mail | ☐ | ☐ |
| Participar de grupo de WhatsApp de responsáveis da turma (o número fica visível para os outros participantes) | ☐ | ☐ |
| Manter meus dados de contato depois do desligamento, para convites para novas atividades | ☐ | ☐ |
A recusa de qualquer item acima **não impede** a matrícula. O uso de imagem e voz é tratado em termo próprio.
## 8. Seus direitos
Você pode, a qualquer momento e sem custo, pedir à instituição: confirmação de que tratamos os dados; acesso aos dados; correção de dados incompletos ou errados; anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em desacordo com a lei; informação sobre com quem compartilhamos; eliminação dos dados tratados com consentimento; e cancelamento dos consentimentos do item 7 (LGPD, art. 18). Os pedidos são feitos ao(à) encarregado(a) indicado(a) no item 1, que responderá em até 15 dias. Você também pode reclamar à ANPD (www.gov.br/anpd).
## 9. Declaração
Declaro que li ou ouvi a leitura deste termo, tirei minhas dúvidas, que as informações da ficha de matrícula são verdadeiras e que avisarei a instituição sobre qualquer mudança. Recebi uma cópia deste termo.
> Fundamento legal: Lei nº 13.709/2018 (LGPD), arts. 5º, 6º, 7º, 11, 12, 14, 16, 18, 33, 41, 46 e 48; Enunciado CD/ANPD nº 1/2023; Constituição Federal, arts. 5º, X e LXXIX, e 227; Estatuto da Criança e do Adolescente (Lei nº 8.069/1990), arts. 13, 17, 70-B, 90, 91 e 100; Lei nº 13.019/2014; Lei nº 13.431/2017; Lei Municipal de Curitiba nº 7.829/1991 (COMTIBA); e demais normas do Estado do Paraná e do Município de {{instituicao_municipio}} aplicáveis.
{{local_data}}
@assinatura {{responsavel_nome}} – Responsável legal
@assinatura Representante da instituição (nome e cargo)
`,

passeios: `
# TERMO DE AUTORIZAÇÃO PARA PASSEIOS E ATIVIDADES EXTERNAS
> Versão {{versao_termo}} · Matrícula nº {{num_matricula}}
## 1. Identificação
**Instituição:** {{instituicao_nome}}, CNPJ {{instituicao_cnpj}}, com sede em {{instituicao_endereco}}, telefone {{instituicao_telefone}}.
**Criança ou adolescente:** {{crianca_nome}}, nascido(a) em {{crianca_nascimento}} ({{crianca_idade}}), documento {{crianca_documento}}. Projetos e oficinas: {{projetos}}.
**Responsável legal:** {{responsavel_nome}}, CPF {{responsavel_cpf}}, RG {{responsavel_rg}}, {{responsavel_parentesco}}, telefone {{responsavel_telefone}}.
## 2. O que este termo autoriza
Autorizo a criança ou o adolescente acima a participar das atividades fora da sede da instituição que fazem parte dos projetos, como passeios culturais, esportivos, educativos e de lazer, visitas, apresentações e competições, acompanhado(a) pela equipe da instituição, conforme as opções que marquei:
| Tipo de atividade | Autorizo | Não autorizo |
| **a)** Atividades a pé nas proximidades da sede (praças, quadras, bibliotecas, escolas), durante o horário da oficina | ☐ | ☐ |
| **b)** Passeios dentro do Município de {{instituicao_municipio}}, com transporte organizado pela instituição, com aviso prévio | ☐ | ☐ |
| **c)** Passeios em municípios vizinhos do Paraná ou da mesma região metropolitana, com aviso prévio | ☐ | ☐ |
| **d)** Atividades com piscina, rio, lago, mar ou cachoeira, sempre com supervisão | ☐ | ☐ |
Viagens para outros municípios e atividades com pernoite **não estão cobertas** por este termo: cada uma depende da autorização específica da página seguinte.
Para entrar em cinemas, teatros, museus e espetáculos (ECA, art. 75), autorizo que a criança seja acompanhada pelos educadores da instituição, respeitada a classificação indicativa.
## 3. Compromissos da instituição
- Avisar a família com pelo menos 2 dias úteis de antecedência, informando destino, data, horários de saída e retorno, transporte, acompanhantes, custo (se houver) e o que levar.
- Garantir acompanhamento por educadores maiores de 18 anos, em número adequado à idade e ao tipo de atividade, com no mínimo 2 adultos por grupo, além do motorista.
- Usar somente veículos regularizados no órgão de transporte competente (em Curitiba, a URBS; para outras cidades, o DER/PR ou a ANTT), com motorista habilitado na categoria exigida, cinto de segurança para todos e, para crianças com menos de 10 anos ou menos de 1,45 m de altura, banco traseiro e dispositivo de retenção (Código de Trânsito Brasileiro, arts. 64 e 65).
- Levar lista de participantes com os contatos de emergência e as informações de saúde do item 4.
- Escolher locais seguros e adequados à idade, e fazer as adaptações necessárias para a participação de crianças e adolescentes com deficiência (Lei nº 13.146/2015).
- Informar no aviso se a atividade tem seguro de acidentes pessoais.
- No retorno, entregar a criança ou o adolescente somente ao responsável ou às pessoas autorizadas na ficha ({{pessoas_autorizadas_buscar}}). Saída sozinho(a) autorizada na ficha: {{saida_sozinho}}.
- Não levar a criança ou o adolescente que apresentar sintomas de doença ou outra condição de risco no dia, avisando a família.
## 4. Saúde e emergências
Informações da ficha (confira e corrija à mão se preciso): alergias: {{alergias}}; medicamentos de uso contínuo: {{medicamentos}}; restrições alimentares: {{restricoes_alimentares}}; condições de saúde: {{condicoes_saude}}. Contato de emergência: {{contato_emergencia}}.
Em caso de acidente ou mal-estar, autorizo a equipe a prestar os primeiros socorros, chamar o SAMU (192) ou o Corpo de Bombeiros (193) e levar a criança ou o adolescente ao serviço de saúde mais próximo, acompanhando-o(a) até a chegada do responsável, que será avisado imediatamente. Medicamentos só serão dados com receita médica e orientação escrita do responsável.
## 5. Compromissos do responsável
- Manter atualizados os telefones e as informações de saúde.
- Avisar a instituição se não quiser que a criança ou o adolescente participe de um passeio específico. A não participação não traz nenhum prejuízo.
- Respeitar os horários de saída e de retorno informados.
## 6. Prazo e cancelamento
Esta autorização vale enquanto a criança ou o adolescente participar das atividades da instituição e pode ser cancelada ou alterada a qualquer momento, por escrito. A instituição poderá pedir a renovação a cada ano.
> Fundamento legal: Constituição Federal, art. 227; Estatuto da Criança e do Adolescente (Lei nº 8.069/1990), arts. 4º, 5º, 15 a 18, 70, 74, 75, 82 a 85; Resolução CNJ nº 295/2019; Código de Trânsito Brasileiro (Lei nº 9.503/1997), arts. 64 e 65; Lei nº 13.146/2015; Lei Municipal de Curitiba nº 11.328/2004 (transporte escolar), no que couber; e demais normas do Estado do Paraná e do Município de {{instituicao_municipio}} aplicáveis.
{{local_data}}
@assinatura {{responsavel_nome}} – Responsável legal
@assinatura Representante da instituição (nome e cargo)
===
# AUTORIZAÇÃO ESPECÍFICA PARA PASSEIO OU VIAGEM
> Preencher uma para cada viagem a outro município ou atividade com pernoite. Criança ou adolescente: {{crianca_nome}} · Matrícula nº {{num_matricula}}
| Informação | Preenchimento |
| Atividade | |
| Destino (local, cidade e UF) | |
| Data e horário de saída (local) | |
| Data e horário de retorno (local) | |
| Transporte (empresa, veículo e placa) | |
| Hospedagem (se houver pernoite) | |
| Adulto(a) responsável pelo grupo (nome e CPF) | |
| Outros acompanhantes | |
| Custo para a família (se houver) | |
Eu, {{responsavel_nome}}, CPF {{responsavel_cpf}}, responsável legal, ☐ **autorizo** ☐ **não autorizo** a criança ou o adolescente acima a participar desta atividade, acompanhado(a) pelo(a) adulto(a) responsável pelo grupo indicado(a) acima.
> **Atenção:** se a criança ou o adolescente tiver **menos de 16 anos** e o destino for fora do município de residência e não for município vizinho no Paraná nem da mesma região metropolitana, esta autorização precisa ter **firma reconhecida em cartório** (por semelhança ou autenticidade) ou ser feita pela **Autorização Eletrônica de Viagem** do cartório (e-Notariado), com o nome do(a) adulto(a) acompanhante (ECA, art. 83; Resolução CNJ nº 295/2019). Em hospedagem, a criança ou o adolescente deve estar acompanhado(a) ou autorizado(a) pelo responsável (ECA, art. 82).
{{local_data}}
@assinatura {{responsavel_nome}} – Responsável legal
`
};

// ───────────────────────── dados dos termos (editáveis pela tela) ─────────────────────────

const TERMOS_DADOS = [
  ['cmdca_nome', 'Nome do conselho (CMDCA)'],
  ['cmdca_inscricao', 'Nº de inscrição no conselho'],
  ['lgpd_encarregado_nome', 'Encarregado(a) de dados (LGPD) – nome e cargo'],
  ['lgpd_encarregado_contato', 'Encarregado(a) de dados – contato para as famílias']
];

/** Valores atuais e o que sai no termo quando o campo está vazio. */
function benDadosTermos_() {
  const insts = ler_('INSTITUICOES').filter(i => i.ativo !== false), inst = insts.length === 1 ? insts[0] : {};
  const v = {}; TERMOS_DADOS.forEach(d => { v[d[0]] = config_(d[0]); });
  return { valores: v, padrao: {
    cmdca_nome: 'Conselho Municipal dos Direitos da Criança e do Adolescente de Curitiba (COMTIBA)',
    cmdca_inscricao: '(linha em branco)',
    lgpd_encarregado_nome: inst.representante_nome || '(linha em branco)',
    lgpd_encarregado_contato: inst.email_contato || '(linha em branco)' } };
}

/** Ação salvarDadosTermos: quem edita matrículas pode mudar o CMDCA e o encarregado da LGPD que saem nos termos. */
function benSalvarDadosTermos_(u, d) {
  benExigir_(u, 'beneficiarios', 'editar');
  const antes = {}, depois = {};
  TERMOS_DADOS.forEach(x => {
    if (!(x[0] in (d || {}))) return;
    const novo = String(d[x[0]] || '').trim().slice(0, 300);
    if (/\{\{|\}\}/.test(novo)) throw new Error('Não use chaves duplas em ' + x[1] + '.');
    const atual = config_(x[0]);
    if (novo === atual) return;
    antes[x[0]] = atual; depois[x[0]] = novo;
    definirConfig_(x[0], novo, x[1] + ' (sai nos termos da matrícula)');
  });
  if (Object.keys(depois).length) registrarAuditoria_(u.id_usuario, 'CONFIG', 'dados_termos', 'edicao', antes, depois);
  return benDadosTermos_();
}

// ───────────────────────── modelos (Google Docs) ─────────────────────────

/** Lista para a tela: chave, tipo, nome, se o modelo já existe e o link para editar (só para ADMIN). */
function benTermosLista_(u) {
  return TERMOS_TIPOS.map(t => {
    const id = config_(t.config);
    return { chave: t.chave, tipo: t.tipo, nome: t.nome, criado: !!id,
      url: id && u && u.perfil === 'ADMIN' ? 'https://docs.google.com/document/d/' + id + '/edit' : '' };
  });
}

/** Ação obterModelosTermos (ADMIN): cria os modelos que faltam e devolve os links para editar. d.recriar = [chaves] recria do texto padrão. */
function benModelosTermos_(u, d) {
  exigirPerfil_(u, PERFIS_ADMIN);
  const recriar = (d && d.recriar) || [];
  TERMOS_TIPOS.forEach(t => {
    if (recriar.indexOf(t.chave) > -1 && config_(t.config)) {
      try { DriveApp.getFileById(config_(t.config)).setTrashed(true); } catch (e) { console.warn('Termo: ' + e.message); }
      definirConfig_(t.config, '', 'Google Docs modelo do termo');
    }
  });
  benGarantirModelos_();
  registrarAuditoria_(u.id_usuario, 'CONFIG', 'termos_modelos', recriar.length ? 'recriar' : 'consulta', null, { recriar: recriar.join(',') });
  return benTermosLista_(u);
}

/** Cria (uma vez) os modelos que ainda não existem ou foram apagados. */
function benGarantirModelos_() {
  TERMOS_TIPOS.forEach(t => {
    const id = config_(t.config);
    if (id) {
      try { if (!DriveApp.getFileById(id).isTrashed()) return; } catch (e) { /* apagado: cria de novo */ }
    }
    const doc = DocumentApp.create(t.nome);
    benEscreverModelo_(doc.getBody(), TERMOS_TEXTOS[t.chave]);
    doc.saveAndClose();
    const file = DriveApp.getFileById(doc.getId());
    file.moveTo(benPastaModelos_());
    definirConfig_(t.config, doc.getId(), 'Google Docs modelo: ' + t.tipo + ' (edite o documento para mudar o termo)');
  });
}

function benPastaModelos_() {
  const pai = config_('pasta_raiz_drive_id') ? DriveApp.getFolderById(config_('pasta_raiz_drive_id')) : DriveApp.getRootFolder();
  const it = pai.getFoldersByName(TERMOS_PASTA_MODELOS);
  return it.hasNext() ? it.next() : pai.createFolder(TERMOS_PASTA_MODELOS);
}

/** Escreve o texto no formato simples (ver o cabeçalho) num corpo de Google Docs. */
function benEscreverModelo_(body, texto) {
  body.clear();
  body.setPageWidth(595.3).setPageHeight(841.9) // A4
    .setMarginTop(50).setMarginBottom(50).setMarginLeft(57).setMarginRight(57);
  const base = {};
  base[DocumentApp.Attribute.FONT_FAMILY] = 'Arial';
  base[DocumentApp.Attribute.FONT_SIZE] = 10;
  const P = DocumentApp.ParagraphHeading, A = DocumentApp.HorizontalAlignment;
  let tabela = null, primeiro = true;
  const novoPar = txt => {
    let p;
    if (primeiro) { p = body.getParagraphs()[0]; primeiro = false; } else p = body.appendParagraph('');
    benTextoComNegrito_(p, txt);
    p.setAttributes(base).setSpacingAfter(4).setSpacingBefore(0).setLineSpacing(1.1);
    return p;
  };
  const fecharTabela = () => { if (tabela) { tabela = null; novoPar('').setSpacingAfter(0); } };
  String(texto).trim().split('\n').forEach(linha => {
    const l = linha.trim();
    if (!l) return;
    if (l.charAt(0) !== '|') fecharTabela();
    if (l === '===') { body.appendPageBreak(); return; }
    if (l.indexOf('# ') === 0) {
      const p = novoPar(l.slice(2)); p.setAlignment(A.CENTER).setSpacingAfter(2); p.editAsText().setBold(true).setFontSize(12);
      return;
    }
    if (l.indexOf('## ') === 0) {
      const p = novoPar(l.slice(3)); p.setSpacingBefore(8).setSpacingAfter(3); p.editAsText().setBold(true).setFontSize(10.5);
      return;
    }
    if (l.indexOf('> ') === 0) {
      const p = novoPar(l.slice(2)); p.setAlignment(A.JUSTIFY); p.editAsText().setItalic(true).setFontSize(8.5);
      if (/^Versão/.test(l.slice(2))) p.setAlignment(A.CENTER).setSpacingAfter(8);
      return;
    }
    if (l.indexOf('- ') === 0) {
      if (primeiro) novoPar('');
      // o Docs não aceita item de lista vazio: já cria com o texto
      const li = body.appendListItem(l.slice(2).split('**').join('') || ' ');
      benTextoComNegrito_(li, l.slice(2));
      li.setGlyphType(DocumentApp.GlyphType.BULLET).setAttributes(base).setSpacingAfter(2).setAlignment(A.JUSTIFY);
      return;
    }
    if (l.indexOf('@assinatura') === 0) {
      const rot = l.replace('@assinatura', '').trim();
      const p1 = novoPar(''); p1.setSpacingBefore(18);
      const p2 = novoPar('_______________________________________________'); p2.setAlignment(A.CENTER).setSpacingAfter(0);
      const p3 = novoPar(rot); p3.setAlignment(A.CENTER); p3.editAsText().setFontSize(9);
      return;
    }
    if (l.charAt(0) === '|') {
      const cel = l.replace(/^\|/, '').replace(/\|$/, '').split('|').map(s => s.trim());
      if (primeiro) novoPar('');
      if (!tabela) {
        // a tabela já nasce com a linha de cabeçalho (o Docs não aceita tabela sem linhas)
        tabela = body.appendTable([cel.map(c => c.replace(/\*\*/g, '') || ' ')]);
        tabela.setBorderColor('#999999');
        const r = tabela.getRow(0);
        for (let j = 0; j < r.getNumCells(); j++) r.getCell(j).setBackgroundColor('#eeeeee');
        r.editAsText().setBold(true);
      } else {
        const r = tabela.appendTableRow();
        // célula vazia (para preencher à mão) recebe um espaço: o Docs não aceita texto vazio
        cel.forEach(c => { const tc = r.appendTableCell(c.split('**').join('') || ' '); benTextoComNegrito_(tc.getChild(0).asParagraph(), c || ' '); });
      }
      benFormatarTabela_(tabela, base);
      return;
    }
    const p = novoPar(l); p.setAlignment(A.JUSTIFY);
  });
}

function benFormatarTabela_(t, base) {
  const larguras = t.getRow(0).getNumCells() === 3 ? [330, 70, 80] : [220, 260];
  for (let i = 0; i < t.getNumRows(); i++) {
    const r = t.getRow(i);
    for (let j = 0; j < r.getNumCells(); j++) {
      const c = r.getCell(j);
      c.setPaddingTop(3).setPaddingBottom(3).setPaddingLeft(4).setPaddingRight(4);
      if (larguras[j]) c.setWidth(larguras[j]);
      const p = c.getChild(0).asParagraph();
      p.setAttributes(base).setSpacingAfter(0);
      if (j > 0 && r.getNumCells() === 3) p.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    }
  }
}

/** Põe o texto no parágrafo, transformando **trecho** em negrito. */
function benTextoComNegrito_(p, texto) {
  const partes = String(texto).split('**');
  const limpo = partes.join('');
  if (!limpo) return p;   // nada a escrever (o Docs não aceita texto vazio)
  p.setText(limpo);
  const t = p.editAsText();
  t.setBold(false);
  let pos = 0;
  partes.forEach((s, i) => {
    if (i % 2 === 1 && s.length) t.setBold(pos, pos + s.length - 1, true);
    pos += s.length;
  });
  return p;
}

// ───────────────────────── gerar os termos de uma criança ─────────────────────────

/**
 * Ação gerarTermosBen. d = { id_beneficiario, chaves: ['imagem','lgpd','passeios'] }.
 * Junta os modelos escolhidos num documento, preenche com a ficha e devolve o PDF (base64) para imprimir.
 */
function benGerarTermos_(u, d) {
  benExigir_(u, 'beneficiarios', 'editar');
  const b = benCrianca_(u, d.id_beneficiario);
  const escolhidos = TERMOS_TIPOS.filter(t => !d.chaves || !d.chaves.length || d.chaves.indexOf(t.chave) > -1);
  if (!escolhidos.length) throw new Error('Escolha pelo menos um termo.');
  benGarantirModelos_();

  const nome = 'Termos para assinatura – ' + benSemBarra_(b.nome_completo) + ' – ' + benIso_(benHoje_());
  const novo = DocumentApp.create(nome);
  const corpo = novo.getBody();
  const modelo0 = DocumentApp.openById(config_(escolhidos[0].config)).getBody();
  corpo.setPageWidth(modelo0.getPageWidth()).setPageHeight(modelo0.getPageHeight())
    .setMarginTop(modelo0.getMarginTop()).setMarginBottom(modelo0.getMarginBottom())
    .setMarginLeft(modelo0.getMarginLeft()).setMarginRight(modelo0.getMarginRight());

  escolhidos.forEach((t, i) => {
    if (i > 0) corpo.appendPageBreak();
    benCopiarCorpo_(DocumentApp.openById(config_(t.config)).getBody(), corpo);
  });
  // o documento novo começa com um parágrafo vazio: tira
  if (corpo.getNumChildren() > 1 && corpo.getChild(0).getType() === DocumentApp.ElementType.PARAGRAPH &&
      !corpo.getChild(0).asParagraph().getText()) corpo.getChild(0).removeFromParent();

  benPreencherCampos_(corpo, benCamposTermo_(b));
  novo.saveAndClose();

  const arq = DriveApp.getFileById(novo.getId());
  const pdf = arq.getAs('application/pdf');
  arq.setTrashed(true);
  registrarAuditoria_(u.id_usuario, 'BENEFICIARIOS', b.id_beneficiario, 'gerar_termos', null,
    { termos: escolhidos.map(t => t.tipo).join(' | ') });
  return { nome: nome + '.pdf', mime: 'application/pdf', base64: Utilities.base64Encode(pdf.getBytes()) };
}

function benCopiarCorpo_(de, para) {
  const T = DocumentApp.ElementType;
  for (let i = 0; i < de.getNumChildren(); i++) {
    const el = de.getChild(i).copy(), tipo = el.getType();
    if (tipo === T.PARAGRAPH) para.appendParagraph(el);
    else if (tipo === T.LIST_ITEM) para.appendListItem(el);
    else if (tipo === T.TABLE) para.appendTable(el);
    else if (tipo === T.HORIZONTAL_RULE) para.appendHorizontalRule();
    else if (tipo === T.PAGE_BREAK) para.appendPageBreak();
  }
}

/** Troca cada {{campo}} pelo valor; campo vazio vira linha para preencher à mão; campo desconhecido fica como está. */
function benPreencherCampos_(corpo, campos) {
  const padrao = '\\{\\{[a-z0-9_]+\\}\\}';
  const desconhecidos = {};
  let r = corpo.findText(padrao);
  while (r) {
    const el = r.getElement().asText(), ini = r.getStartOffset(), fim = r.getEndOffsetInclusive();
    const chave = el.getText().slice(ini + 2, fim - 1);
    if (!(chave in campos)) { desconhecidos[chave] = true; r = corpo.findText(padrao, r); continue; }
    const v = String(campos[chave] || '').replace(/\{\{|\}\}/g, '') || '____________________';
    el.deleteText(ini, fim);
    el.insertText(ini, v);
    r = corpo.findText(padrao);
  }
  if (Object.keys(desconhecidos).length) console.warn('Termos: campos desconhecidos ' + Object.keys(desconhecidos).join(', '));
}

/** Valores dos campos {{…}} a partir da ficha, da instituição e de CONFIG. */
function benCamposTermo_(b) {
  const inst = ler_('INSTITUICOES').find(i => String(i.id_instituicao) === String(b.id_instituicao)) ||
    (ler_('INSTITUICOES').filter(i => i.ativo !== false).length === 1 ? ler_('INSTITUICOES').filter(i => i.ativo !== false)[0] : {});
  const junta = (partes, sep) => partes.map(x => String(x || '').trim()).filter(String).join(sep || ', ');
  const endereco = o => junta([junta([o.endereco, o.numero], ', '), o.complemento, o.bairro,
    junta([o.cidade, o.uf], '/'), o.cep ? 'CEP ' + o.cep : '']);
  const municipio = junta([inst.cidade, inst.uf], '/');
  const hoje = benHoje_();
  const idade = benIdade_(b.data_nascimento);

  const projetos = {}; ler_('PROJETOS').forEach(p => { projetos[String(p.id_projeto)] = p.nome_projeto || p.sigla || p.id_projeto; });
  const oficinas = {}; ler_('OFICINAS').forEach(o => { oficinas[o.id_oficina] = o.nome_oficina; });
  const vinc = ler_('BEN_VINCULOS').filter(v => v.id_beneficiario === b.id_beneficiario && v.status === 'Ativo')
    .map(v => (projetos[String(v.id_projeto)] || v.id_projeto) + (v.id_oficina && oficinas[v.id_oficina] ? ' – ' + oficinas[v.id_oficina] : ''));

  const sim = v => v === true || String(v).toLowerCase() === 'true' || v === 'Sim';
  const nao = v => v === false || String(v).toLowerCase() === 'false' || v === 'Não';
  return {
    instituicao_nome: inst.razao_social || inst.nome_fantasia || '',
    instituicao_cnpj: inst.cnpj || '',
    instituicao_endereco: endereco(inst),
    instituicao_municipio: municipio,
    instituicao_email: inst.email_contato || '',
    instituicao_telefone: inst.telefone || '',
    instituicao_cmdca: config_('cmdca_inscricao'),
    cmdca_nome: config_('cmdca_nome') || 'Conselho Municipal dos Direitos da Criança e do Adolescente de Curitiba (COMTIBA)',
    representante_nome: inst.representante_nome || '',
    encarregado_nome: config_('lgpd_encarregado_nome') || inst.representante_nome || '',  // vazio: representante legal
    encarregado_contato: config_('lgpd_encarregado_contato') || inst.email_contato || '',
    crianca_nome: b.nome_completo || '',
    crianca_nome_social: b.nome_social || '',
    crianca_nascimento: benBr_(b.data_nascimento),
    crianca_idade: idade === '' ? '' : idade + (idade === 1 ? ' ano' : ' anos'),
    crianca_documento: b.cpf ? 'CPF ' + b.cpf : (b.certidao_nascimento ? 'certidão de nascimento ' + b.certidao_nascimento : (b.rg ? 'RG ' + b.rg : '')),
    num_matricula: b.num_matricula || '',
    responsavel_nome: b.resp1_nome || '',
    responsavel_cpf: b.resp1_cpf || '',
    responsavel_rg: b.resp1_rg || '',
    responsavel_parentesco: b.resp1_parentesco || '',
    responsavel_telefone: b.resp1_telefone || '',
    responsavel_email: b.resp1_email || '',
    responsavel_endereco: endereco(b),
    responsavel2_nome: b.resp2_nome || '',
    responsavel2_cpf: b.resp2_cpf || '',
    projetos: vinc.join('; '),
    contato_emergencia: junta([b.contato_emergencia_nome, b.contato_emergencia_telefone], ' – '),
    alergias: b.alergias || 'nenhuma informada',
    medicamentos: b.medicamentos || 'nenhum informado',
    restricoes_alimentares: b.restricoes_alimentares || 'nenhuma informada',
    condicoes_saude: b.condicoes_saude || 'nenhuma informada',
    pessoas_autorizadas_buscar: String(b.pessoas_autorizadas_buscar || '').replace(/\s*\n\s*/g, '; ') || 'somente o responsável legal',
    saida_sozinho: sim(b.autoriza_saida_sozinho) ? 'sim' : (nao(b.autoriza_saida_sozinho) ? 'não' : ''),
    local_data: junta([inst.cidade || '', benDataExtenso_(hoje)], ', ') + '.',
    data_hoje: benBr_(hoje),
    versao_termo: TERMOS_VERSAO
  };
}

function benDataExtenso_(d) {
  const m = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  return d.getDate() + ' de ' + m[d.getMonth()] + ' de ' + d.getFullYear();
}
