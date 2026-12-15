// Banco autoral de Informática, Conhecimentos Gerais e Ética e Cidadania.
// Questões no estilo de concursos, sem reprodução de provas ou atribuição a bancas.
// Famílias dimensionadas para evitar repetição excessiva de um mesmo modelo.

export default function build(h) {
  const pools = {
    'Informática': [],
    'Conhecimentos Gerais': [],
    'Ética e Cidadania': [],
  };
  const seenStatements = new Set();

  const fmt = (n) => {
    const s = Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.?0+$/, '');
    return s.replace('.', ',');
  };
  const money = (n) => `R$ ${fmt(Math.round(n * 100) / 100)}`;

  function add(subject, statement, correct, wrongs, explanation, difficulty = 'Intermediária') {
    const cleanWrongs = [...new Set(wrongs.map(String))].filter((w) => w !== String(correct));
    if (cleanWrongs.length < 4) throw new Error(`Alternativas insuficientes: ${statement}`);
    if (seenStatements.has(statement)) throw new Error(`Enunciado duplicado: ${statement}`);
    seenStatements.add(statement);
    pools[subject].push({
      subject,
      statement,
      correct: String(correct),
      wrongs: cleanWrongs.slice(0, 4),
      explanation,
      difficulty,
    });
  }

  function otherIndexes(length, index, count = 4) {
    const step = [5, 3, 7, 11, 13].find((s) => {
      let a = s;
      let b = length;
      while (b) [a, b] = [b, a % b];
      return a === 1;
    }) || 1;
    const out = [];
    for (let k = 1; out.length < count && k < length * 2; k++) {
      const idx = (index + k * step) % length;
      if (idx !== index && !out.includes(idx)) out.push(idx);
    }
    return out;
  }

  // Pares termo/definição geram duas direções de cobrança, sem repetir o enunciado.
  function addDefinitions(subject, pairs, context, difficulty = 'Básica') {
    pairs.forEach(([term, definition], i) => {
      const others = otherIndexes(pairs.length, i);
      add(
        subject,
        `No contexto de ${context}, o que é ${term}?`,
        definition,
        others.map((j) => pairs[j][1]),
        `${term}: ${definition}`,
        difficulty,
      );
      add(
        subject,
        `Em ${context}, qual conceito corresponde a esta definição: “${definition}”?`,
        term,
        others.map((j) => pairs[j][0]),
        `A definição apresentada corresponde a ${term}.`,
        difficulty === 'Básica' ? 'Intermediária' : difficulty,
      );
    });
  }

  function addPairs(subject, pairs, makeQuestion, difficulty = 'Básica') {
    pairs.forEach((pair, i) => {
      const others = otherIndexes(pairs.length, i).map((j) => pairs[j]);
      const q = makeQuestion(pair, others, i);
      add(subject, q.statement, q.correct, q.wrongs, q.explanation, q.difficulty || difficulty);
    });
  }

  /* ============================ INFORMÁTICA ============================ */
  const INFO = 'Informática';

  // Família: hardware (36)
  addDefinitions(INFO, [
    ['a CPU (processador)', 'o componente que executa instruções e coordena o processamento de dados'],
    ['a memória RAM', 'a memória volátil de trabalho, cujo conteúdo se perde ao desligar o computador'],
    ['o SSD', 'o dispositivo de armazenamento sem partes móveis, geralmente mais rápido que o HD tradicional'],
    ['o HD (disco rígido)', 'o dispositivo de armazenamento magnético com pratos giratórios'],
    ['a placa-mãe', 'a placa principal que interliga processador, memória e demais componentes'],
    ['a fonte de alimentação', 'o componente que converte a energia da tomada para as tensões usadas pelo computador'],
    ['a placa de vídeo (GPU)', 'o componente especializado no processamento e na exibição de imagens'],
    ['a memória cache', 'a memória pequena e muito rápida que guarda dados frequentemente usados pelo processador'],
    ['a BIOS/UEFI', 'o firmware que inicializa o hardware e prepara o carregamento do sistema operacional'],
    ['o nobreak', 'o equipamento que mantém o computador ligado por algum tempo durante uma queda de energia'],
    ['o scanner', 'o periférico que digitaliza documentos e imagens impressas'],
    ['a impressora', 'o periférico de saída que transfere documentos digitais para o papel'],
    ['o pendrive', 'o dispositivo portátil de armazenamento conectado, em geral, a uma porta USB'],
    ['o monitor', 'o periférico de saída que exibe textos e imagens gerados pelo computador'],
    ['o teclado', 'o periférico de entrada usado para digitar textos e comandos'],
    ['o mouse', 'o periférico de entrada usado para apontar, selecionar e arrastar elementos na tela'],
    ['a webcam', 'a câmera usada para capturar imagens e vídeos, comum em videoconferências'],
    ['o cooler', 'o conjunto de dissipador e ventoinha que ajuda a resfriar componentes como o processador'],
  ], 'hardware de computadores');

  // Família: software e sistemas operacionais (36)
  addDefinitions(INFO, [
    ['o sistema operacional', 'o software básico que gerencia hardware, arquivos, usuários e programas'],
    ['o Windows', 'o sistema operacional proprietário da Microsoft, muito usado em computadores pessoais'],
    ['o Linux', 'o núcleo de sistema operacional de código aberto usado em diversas distribuições'],
    ['o Android', 'o sistema operacional móvel baseado em Linux, usado em muitos smartphones'],
    ['o navegador (browser)', 'o programa usado para acessar e exibir páginas e serviços da web'],
    ['o editor de textos', 'o programa para criar e formatar documentos, como Word e Writer'],
    ['a planilha eletrônica', 'o programa para organizar dados em células e realizar cálculos, como Excel e Calc'],
    ['o programa de apresentações', 'o programa para montar slides, como PowerPoint e Impress'],
    ['o compactador de arquivos', 'o programa que reduz o tamanho de arquivos e os reúne em formatos como ZIP'],
    ['o leitor de PDF', 'o programa usado para abrir e visualizar documentos no formato PDF'],
    ['o software livre', 'o software que pode ser usado, estudado, modificado e redistribuído conforme sua licença'],
    ['o código aberto (open source)', 'o modelo em que o código-fonte fica disponível para estudo e colaboração'],
    ['a licença proprietária', 'a licença que restringe cópia, modificação ou redistribuição do software'],
    ['o driver', 'o programa que permite ao sistema operacional se comunicar com um dispositivo'],
    ['o firmware', 'o software gravado em um equipamento para controlar seu funcionamento básico'],
    ['a atualização (patch)', 'a correção ou melhoria distribuída para um programa já instalado'],
    ['a interface gráfica', 'o ambiente visual com janelas, ícones e menus para interação com o usuário'],
    ['a multitarefa', 'a capacidade de executar vários programas aparentemente ao mesmo tempo'],
  ], 'software e sistemas operacionais');

  // Família: internet e redes (34)
  addDefinitions(INFO, [
    ['a internet', 'a rede mundial que interliga computadores e redes por protocolos padronizados'],
    ['a intranet', 'a rede interna de uma organização, com acesso restrito aos seus usuários'],
    ['a extranet', 'a extensão controlada da rede interna para parceiros ou usuários externos autorizados'],
    ['a URL', 'o endereço que localiza um recurso, como uma página, na web'],
    ['o domínio', 'o nome que identifica um site ou serviço na internet, como exemplo.gov.br'],
    ['o DNS', 'o sistema que traduz nomes de domínio em endereços IP'],
    ['o endereço IP', 'o identificador numérico de um dispositivo em uma rede'],
    ['o IPv4', 'a versão do protocolo IP com endereços de 32 bits, escritos como 192.168.0.1'],
    ['o IPv6', 'a versão do protocolo IP com endereços de 128 bits, criada para ampliar a quantidade de endereços'],
    ['o HTTP', 'o protocolo usado para transferir páginas e recursos na web'],
    ['o HTTPS', 'a versão do HTTP protegida por criptografia TLS'],
    ['o Wi-Fi', 'a tecnologia de rede local sem fio baseada nos padrões IEEE 802.11'],
    ['o download', 'a transferência de dados de um servidor ou da internet para o dispositivo do usuário'],
    ['o upload', 'o envio de dados do dispositivo do usuário para um servidor ou para a internet'],
    ['o servidor', 'o computador ou programa que fornece serviços e recursos a outros dispositivos'],
    ['a computação em nuvem', 'o uso de recursos de computação e armazenamento acessados pela internet sob demanda'],
    ['o streaming', 'a transmissão de áudio ou vídeo executada enquanto os dados são recebidos'],
  ], 'internet e redes');

  // Família: segurança da informação e LGPD (34)
  addDefinitions(INFO, [
    ['o malware', 'o termo geral para programas maliciosos criados para causar dano ou obter acesso indevido'],
    ['o vírus de computador', 'o programa malicioso que se anexa a arquivos ou programas e se propaga com sua execução'],
    ['o worm', 'o programa malicioso capaz de se propagar por redes sem precisar anexar-se a um arquivo hospedeiro'],
    ['o cavalo de Troia (trojan)', 'o programa malicioso disfarçado de aplicativo legítimo ou útil'],
    ['o ransomware', 'o malware que bloqueia ou criptografa dados e exige pagamento para liberá-los'],
    ['o spyware', 'o programa que coleta informações do usuário sem seu conhecimento adequado'],
    ['o phishing', 'a fraude que simula mensagens ou sites confiáveis para roubar dados'],
    ['o spam', 'a mensagem eletrônica indesejada enviada em massa, geralmente com fins publicitários ou fraudulentos'],
    ['a autenticação em dois fatores (2FA)', 'a confirmação de identidade por dois meios distintos, como senha e código temporário'],
    ['a criptografia', 'a técnica que transforma informações para que só destinatários autorizados consigam lê-las'],
    ['o certificado digital', 'o documento eletrônico que vincula uma chave pública à identidade de uma pessoa ou organização'],
    ['o backup', 'a cópia de segurança de dados feita para recuperação em caso de perda ou dano'],
    ['o firewall', 'o recurso que filtra o tráfego de rede conforme regras de segurança'],
    ['a engenharia social', 'a manipulação de pessoas para obter informações ou acesso indevido'],
    ['a LGPD', 'a Lei Geral de Proteção de Dados Pessoais brasileira, Lei nº 13.709/2018'],
    ['o dado pessoal', 'a informação relacionada a uma pessoa natural identificada ou identificável'],
    ['o dado pessoal sensível', 'o dado sobre origem racial, convicção religiosa, saúde, biometria e outros temas especialmente protegidos pela LGPD'],
  ], 'segurança da informação');

  // Família: atalhos de teclado (48)
  const shortcuts = [
    ['Ctrl + C', 'copiar o item selecionado'], ['Ctrl + V', 'colar o conteúdo copiado'],
    ['Ctrl + X', 'recortar o item selecionado'], ['Ctrl + Z', 'desfazer a última ação'],
    ['Ctrl + Y', 'refazer uma ação desfeita'], ['Ctrl + T', 'selecionar tudo em editores em português'],
    ['Ctrl + B', 'salvar o documento em editores em português'], ['Ctrl + P', 'abrir a impressão'],
    ['Ctrl + L', 'localizar texto em editores em português'], ['Ctrl + O', 'criar um novo documento em editores em português'],
    ['Ctrl + A', 'abrir um arquivo em editores em português'], ['Ctrl + N', 'aplicar ou remover negrito em editores em português'],
    ['Ctrl + I', 'aplicar ou remover itálico'], ['Ctrl + S', 'aplicar ou remover sublinhado em editores em português'],
    ['Ctrl + K', 'inserir um hiperlink em muitos editores'], ['Alt + Tab', 'alternar entre janelas abertas'],
    ['Windows + D', 'mostrar ou ocultar a área de trabalho'], ['Windows + E', 'abrir o Explorador de Arquivos'],
    ['Windows + L', 'bloquear o computador'], ['F5', 'atualizar a página ou iniciar a apresentação desde o começo'],
    ['Ctrl + Shift + Esc', 'abrir diretamente o Gerenciador de Tarefas do Windows'],
    ['Shift + Delete', 'excluir permanentemente, sem enviar para a Lixeira'],
    ['Ctrl + Home', 'ir para o início do documento'], ['Ctrl + End', 'ir para o fim do documento'],
  ];
  addPairs(INFO, shortcuts, ([key, action], others) => ({
    statement: `Em programas do Windows e do pacote Office em português, qual é a função do atalho ${key}?`,
    correct: action,
    wrongs: others.map((o) => o[1]),
    explanation: `${key} serve para ${action}.`,
  }));
  addPairs(INFO, shortcuts, ([key, action], others) => ({
    statement: `Em programas em português, qual atalho de teclado é usado para ${action}?`,
    correct: key,
    wrongs: others.map((o) => o[0]),
    explanation: `O atalho para ${action} é ${key}.`,
  }));

  // Família: extensões de arquivo (40)
  const extensions = [
    ['.pdf', 'documento portátil, muito usado para leitura e compartilhamento'],
    ['.docx', 'documento de texto do Microsoft Word'],
    ['.xlsx', 'planilha eletrônica do Microsoft Excel'],
    ['.pptx', 'apresentação de slides do Microsoft PowerPoint'],
    ['.odt', 'documento de texto do LibreOffice Writer'],
    ['.ods', 'planilha eletrônica do LibreOffice Calc'],
    ['.odp', 'apresentação do LibreOffice Impress'],
    ['.jpg', 'imagem fotográfica compactada'],
    ['.png', 'imagem com suporte a transparência'],
    ['.gif', 'imagem que pode conter animação simples'],
    ['.mp3', 'áudio compactado'],
    ['.mp4', 'vídeo digital'],
    ['.zip', 'arquivo compactado que pode reunir vários arquivos'],
    ['.rar', 'arquivo compactado no formato RAR'],
    ['.exe', 'programa executável no Windows'],
    ['.txt', 'texto simples, sem formatação rica'],
    ['.csv', 'dados tabulares separados por vírgulas ou ponto e vírgula'],
    ['.html', 'página da web em linguagem de marcação'],
    ['.iso', 'imagem de disco, como a cópia de um CD, DVD ou instalador'],
    ['.svg', 'imagem vetorial escalável'],
  ];
  addPairs(INFO, extensions, ([ext, desc], others) => ({
    statement: `Um arquivo com a extensão ${ext} normalmente contém:`,
    correct: desc,
    wrongs: others.map((o) => o[1]),
    explanation: `Arquivos ${ext} correspondem a ${desc}.`,
  }));
  addPairs(INFO, extensions, ([ext, desc], others) => ({
    statement: `Qual extensão é típica de ${desc}?`,
    correct: ext,
    wrongs: others.map((o) => o[0]),
    explanation: `A extensão típica é ${ext}.`,
  }));

  // Família: protocolos e portas (36)
  const ports = [
    ['HTTP', '80'], ['HTTPS', '443'], ['FTP', '21'], ['SSH', '22'],
    ['Telnet', '23'], ['SMTP', '25'], ['DNS', '53'], ['TFTP', '69'],
    ['POP3', '110'], ['NTP', '123'], ['IMAP', '143'], ['SNMP', '161'],
    ['LDAP', '389'], ['SMB', '445'], ['MySQL', '3306'], ['RDP', '3389'],
    ['PostgreSQL', '5432'], ['Kerberos', '88'],
  ];
  addPairs(INFO, ports, ([proto, port], others) => ({
    statement: `Qual é a porta padrão associada ao protocolo ${proto}?`,
    correct: port,
    wrongs: others.map((o) => o[1]),
    explanation: `A porta padrão do ${proto} é ${port}.`,
    difficulty: 'Intermediária',
  }));
  addPairs(INFO, ports, ([proto, port], others) => ({
    statement: `A porta ${port} é a porta padrão de qual protocolo ou serviço?`,
    correct: proto,
    wrongs: others.map((o) => o[0]),
    explanation: `A porta ${port} é associada ao ${proto}.`,
    difficulty: 'Intermediária',
  }));

  // Família: Excel/Calc — SOMA (36)
  for (let i = 0; i < 36; i++) {
    const a = 7 + i * 3;
    const b = 11 + i * 5;
    const c = 4 + i * 2;
    const total = a + b + c;
    add(INFO,
      `Em uma planilha, A1=${a}, A2=${b} e A3=${c}. Qual é o resultado da fórmula =SOMA(A1:A3)?`,
      String(total),
      [String(total + a + 1), String(total - c), String(a * b + c), String(total + 10)],
      `SOMA adiciona os três valores: ${a} + ${b} + ${c} = ${total}.`);
  }

  // Família: Excel/Calc — MÉDIA (40)
  for (let i = 0; i < 40; i++) {
    const mean = 18 + i * 2;
    const d = 2 + (i % 9);
    const values = [mean - d, mean, mean + d];
    add(INFO,
      `Em uma planilha, B1=${values[0]}, B2=${values[1]} e B3=${values[2]}. Qual é o resultado de =MÉDIA(B1:B3)?`,
      String(mean),
      [String(mean + d), String(mean - d), String(values[0] + values[1] + values[2]), String(mean + 1)],
      `A média é (${values.join(' + ')}) ÷ 3 = ${mean}.`);
  }

  // Família: Excel/Calc — MÁXIMO, MÍNIMO e contagens (40)
  for (let i = 0; i < 40; i++) {
    const base = 5 + i;
    const values = [base, base + 17, base + 4, base + 29, base + 11];
    const kind = i % 4;
    if (kind === 0) {
      add(INFO, `Em uma planilha, o intervalo C1:C5 contém ${values.join(', ')}. Qual é o resultado de =MÁXIMO(C1:C5)?`,
        String(base + 29), [String(base + 17), String(base + 11), String(base), String(base + 30)],
        `MÁXIMO retorna o maior valor do intervalo: ${base + 29}.`);
    } else if (kind === 1) {
      add(INFO, `Em uma planilha, o intervalo C1:C5 contém ${values.join(', ')}. Qual é o resultado de =MÍNIMO(C1:C5)?`,
        String(base), [String(base + 4), String(base + 11), String(base + 29), String(base - 1)],
        `MÍNIMO retorna o menor valor do intervalo: ${base}.`);
    } else if (kind === 2) {
      const limit = base + 10;
      const count = values.filter((v) => v > limit).length;
      add(INFO, `Em uma planilha, o intervalo C1:C5 contém ${values.join(', ')}. Qual é o resultado de =CONT.SE(C1:C5;">${limit}")?`,
        String(count), [String(count + 1), String(count - 1), '5', '0'],
        `CONT.SE conta quantos valores são maiores que ${limit}: ${count}.`, 'Avançada');
    } else {
      add(INFO, `Em uma planilha, D1=${base}, D2 está vazia, D3=${base + 2}, D4="texto" e D5=${base + 4}. Qual é o resultado de =CONT.NÚM(D1:D5)?`,
        '3', ['5', '4', '2', '1'],
        'CONT.NÚM conta apenas células com números; a célula vazia e o texto não entram na contagem.', 'Avançada');
    }
  }

  // Família: Excel/Calc — função SE com cálculo (40)
  for (let i = 0; i < 40; i++) {
    const value = 620 + i * 47;
    const rate = value >= 1000 ? 0.1 : 0.05;
    const otherRate = value >= 1000 ? 0.05 : 0.1;
    const bonus = value * rate;
    add(INFO,
      `Em uma planilha, A1=${money(value)}. Qual é o resultado da fórmula =SE(A1>=1000;A1*10%;A1*5%)?`,
      money(bonus),
      [money(value * otherRate), money(value + bonus), money(value * 0.15), money(1000 * rate)],
      `Como A1 ${value >= 1000 ? 'é maior ou igual a' : 'é menor que'} R$ 1.000, aplica-se ${rate * 100}% sobre ${money(value)}, resultando em ${money(bonus)}.`,
      'Avançada');
  }

  // Família: Excel/Calc — PROCV (30)
  const products = ['caderno', 'caneta', 'mochila', 'régua', 'lápis', 'borracha', 'apontador', 'cola', 'tesoura', 'pasta'];
  for (let i = 0; i < 30; i++) {
    const rows = products.map((p, j) => [101 + j, p, 6 + j * 4 + i]);
    const target = rows[i % rows.length];
    const table = rows.map((r) => `${r[0]}=${r[1]} (${money(r[2])})`).join('; ');
    const others = otherIndexes(rows.length, i % rows.length, 4).map((j) => money(rows[j][2]));
    add(INFO,
      `Uma tabela de produtos tem: ${table}. Usando PROCV para localizar o código ${target[0]} e retornar a terceira coluna (preço), qual valor será encontrado?`,
      money(target[2]),
      others,
      `O código ${target[0]} corresponde a ${target[1]}, cujo preço na tabela é ${money(target[2])}.`,
      'Avançada');
  }

  // Família: Excel/Calc — percentuais e referências (40)
  for (let i = 0; i < 30; i++) {
    const price = 80 + i * 15;
    const pct = [10, 15, 20, 25, 30][i % 5];
    const increase = i % 2 === 1;
    const result = increase ? price * (1 + pct / 100) : price * (1 - pct / 100);
    const opposite = increase ? price * (1 - pct / 100) : price * (1 + pct / 100);
    add(INFO,
      `Um produto de ${money(price)} sofreu ${increase ? 'um aumento' : 'um desconto'} de ${pct}%. Qual é o novo preço, calculado em uma planilha?`,
      money(result),
      [money(opposite), money(price - pct), money(price + pct), money(price * pct / 100)],
      `${increase ? 'Aumento' : 'Desconto'} de ${pct}% sobre ${money(price)} resulta em ${money(result)}.`);
  }
  const refTypes = [
    ['$A$1', 'referência absoluta, com coluna e linha fixas'],
    ['A1', 'referência relativa, com coluna e linha ajustáveis ao copiar'],
    ['$A1', 'referência mista, com coluna fixa e linha ajustável'],
    ['A$1', 'referência mista, com coluna ajustável e linha fixa'],
  ];
  for (let i = 0; i < 10; i++) {
    const col = String.fromCharCode(65 + (i % 8));
    const row = 2 + i;
    const [pattern, desc] = refTypes[i % 4];
    const ref = pattern.replace('A', col).replace('1', String(row));
    add(INFO,
      `Em uma fórmula de planilha, como é classificada a referência ${ref}?`,
      desc,
      refTypes.filter((r) => r[1] !== desc).map((r) => r[1]).concat(['referência externa a outro arquivo, obrigatoriamente']),
      `A referência ${ref} é uma ${desc}.`, 'Avançada');
  }

  // Família: unidades e conversões (60)
  for (let i = 0; i < 60; i++) {
    const kind = i % 6;
    if (kind === 0) {
      const bytes = 12 + i * 4;
      add(INFO, `Quantos bits há em ${bytes} bytes?`, String(bytes * 8),
        [String(bytes * 4), String(bytes * 10), String(bytes + 8), String(bytes * 16)],
        `Cada byte tem 8 bits: ${bytes} × 8 = ${bytes * 8} bits.`);
    } else if (kind === 1) {
      const kb = 3 + i;
      add(INFO, `Considerando 1 KB = 1024 bytes, quantos bytes há em ${kb} KB?`, String(kb * 1024),
        [String(kb * 1000), String(kb * 512), String(kb * 2048), String(kb + 1024)],
        `${kb} × 1024 = ${kb * 1024} bytes.`);
    } else if (kind === 2) {
      const mb = 2 + i;
      add(INFO, `Considerando 1 MB = 1024 KB, quantos KB há em ${mb} MB?`, String(mb * 1024),
        [String(mb * 1000), String(mb * 100), String(mb * 2048), String(mb + 1024)],
        `${mb} × 1024 = ${mb * 1024} KB.`);
    } else if (kind === 3) {
      const gb = 2 + (i % 20);
      add(INFO, `Considerando 1 GB = 1024 MB, quantos MB há em ${gb} GB?`, String(gb * 1024),
        [String(gb * 1000), String(gb * 512), String(gb * 100), String(gb + 1024)],
        `${gb} × 1024 = ${gb * 1024} MB.`);
    } else if (kind === 4) {
      const size = 40 + i * 10;
      const speed = [5, 10, 20, 25][i % 4];
      const seconds = size / speed;
      add(INFO, `Um arquivo de ${size} MB é baixado a uma taxa constante de ${speed} MB por segundo. Em quantos segundos o download termina?`,
        fmt(seconds), [fmt(seconds * 2), fmt(seconds / 2), fmt(size - speed), fmt(size + speed)],
        `Tempo = tamanho ÷ taxa = ${size} ÷ ${speed} = ${fmt(seconds)} segundos.`, 'Avançada');
    } else {
      const occurrence = Math.floor(i / 6);
      const capacity = 48 + occurrence * 32;
      const fileSize = [2, 4, 8, 16][occurrence % 4];
      const count = capacity / fileSize;
      add(INFO, `Um pendrive de ${capacity} GB está vazio. Quantos arquivos de ${fileSize} GB cabem nele, sem considerar espaço de formatação?`,
        String(count), [String(count * 2), String(count / 2), String(capacity - fileSize), String(capacity + fileSize)],
        `${capacity} ÷ ${fileSize} = ${count} arquivos.`);
    }
  }

  // Família: sistema binário (40)
  for (let i = 0; i < 20; i++) {
    const n = 5 + i * 3;
    const bin = n.toString(2);
    add(INFO, `Qual é a representação binária do número decimal ${n}?`, bin,
      [(n + 1).toString(2), (n + 2).toString(2), (n - 1).toString(2), (n * 2).toString(2)],
      `${n} em decimal corresponde a ${bin} em binário.`, 'Avançada');
  }
  for (let i = 0; i < 20; i++) {
    const n = 9 + i * 4;
    const bin = n.toString(2);
    add(INFO, `Qual é o valor decimal do número binário ${bin}?`, String(n),
      [String(n + 1), String(n - 1), String(n + 4), String(n * 2)],
      `Convertendo ${bin} da base 2 para a base 10, obtém-se ${n}.`, 'Avançada');
  }

  // Família: situações de segurança (15 contextos × 4 enfoques = 60)
  const securityCases = [
    ['Um servidor recebe e-mail dizendo que sua conta será bloqueada e pedindo clique imediato em um link para “confirmar a senha”.',
      'phishing', 'não clicar no link e verificar a conta pelo canal oficial', 'informar a senha na página indicada pelo e-mail',
      'verificação por canal oficial e cautela com urgência artificial'],
    ['Um colega pede a senha do sistema “só por cinco minutos” para terminar uma tarefa.',
      'compartilhamento indevido de credencial', 'recusar e orientar que cada usuário use sua própria conta', 'emprestar a senha e trocar depois',
      'responsabilidade individual e controle de acesso'],
    ['Um pendrive desconhecido é encontrado no estacionamento do órgão.',
      'mídia removível de origem desconhecida', 'não conectá-lo ao computador e entregá-lo ao setor responsável', 'abrir os arquivos para descobrir o dono',
      'prevenção contra malware e cautela com dispositivos desconhecidos'],
    ['Uma pessoa precisa acessar o banco usando o Wi-Fi público de um aeroporto.',
      'risco em rede pública', 'evitar a operação ou usar rede confiável e autenticação em dois fatores', 'desativar a autenticação em dois fatores para facilitar o acesso',
      'proteção de credenciais em redes não confiáveis'],
    ['Os únicos arquivos de um setor estão em um único computador, sem cópias.',
      'ausência de backup', 'criar cópias de segurança periódicas e testar a restauração', 'apagar arquivos antigos para liberar espaço sem copiar nada',
      'disponibilidade e recuperação de dados'],
    ['O sistema avisa que há uma atualização de segurança pendente há semanas.',
      'vulnerabilidade por falta de atualização', 'instalar a atualização por fonte oficial o quanto antes', 'adiar indefinidamente para não reiniciar o computador',
      'correção de vulnerabilidades conhecidas'],
    ['Chega um anexo inesperado chamado “fatura-urgente.exe” de um remetente desconhecido.',
      'anexo malicioso', 'não executar o anexo e confirmar a origem por outro canal', 'executar o arquivo para verificar o conteúdo',
      'cautela com anexos executáveis'],
    ['Um aplicativo oferece login só com senha, mas permite ativar código por aplicativo autenticador.',
      'autenticação fraca de um único fator', 'ativar a autenticação em dois fatores', 'usar a mesma senha do e-mail para facilitar',
      'defesa em profundidade no acesso à conta'],
    ['Um servidor sai para almoçar e deixa o computador desbloqueado com processos abertos.',
      'sessão aberta sem supervisão', 'bloquear a tela ao se afastar do computador', 'deixar a tela aberta porque o setor é conhecido',
      'proteção da sessão e dos dados em uso'],
    ['Uma planilha com CPF e telefones de cidadãos será enviada a vários setores sem necessidade.',
      'exposição excessiva de dados pessoais', 'compartilhar apenas os dados necessários, com acesso restrito', 'enviar a planilha completa para todos os contatos',
      'minimização de dados e privacidade'],
    ['Uma mensagem em rede social promete prêmio e traz um link encurtado pedindo dados bancários.',
      'golpe por engenharia social', 'desconfiar da promessa e não informar dados bancários', 'preencher o formulário para garantir o prêmio',
      'cautela com promessas vantajosas demais'],
    ['Um programa caro é oferecido “grátis” em site desconhecido, com instruções para desativar o antivírus.',
      'software pirata com provável malware', 'não instalar e buscar a versão oficial ou alternativa legítima', 'desativar o antivírus e instalar mesmo assim',
      'uso de software legítimo e íntegro'],
    ['Um aplicativo de lanterna pede acesso a contatos, microfone e localização sem necessidade.',
      'permissões excessivas', 'negar permissões desnecessárias e revisar os acessos do aplicativo', 'aceitar todas as permissões para o aplicativo funcionar',
      'princípio do menor privilégio'],
    ['Documentos impressos com dados pessoais serão descartados no lixo comum.',
      'descarte inseguro de informações', 'fragmentar ou descartar por meio seguro antes da eliminação', 'jogar os documentos inteiros no lixo comum',
      'proteção de dados também em meio físico'],
    ['Um visitante sem crachá pede para entrar na sala de servidores dizendo ser técnico.',
      'acesso físico não autorizado', 'confirmar a identidade e a autorização antes de permitir a entrada', 'abrir a porta para não atrasar o serviço',
      'controle de acesso físico'],
  ];
  securityCases.forEach(([situation, concept, good, bad, principle], i) => {
    const others = otherIndexes(securityCases.length, i).map((j) => securityCases[j]);
    add(INFO, `Situação: ${situation} Essa situação está mais diretamente associada a qual risco ou conceito?`,
      concept, others.map((o) => o[1]),
      `A situação descreve ${concept}.`, 'Intermediária');
    add(INFO, `Situação: ${situation} Qual é a conduta mais adequada?`,
      good, others.map((o) => o[2]),
      `A conduta adequada é ${good}.`, 'Intermediária');
    add(INFO, `Situação: ${situation} Qual conduta deve ser evitada?`,
      bad, others.map((o) => o[2]),
      `Deve-se evitar ${bad}.`, 'Intermediária');
    add(INFO, `Situação: ${situation} Qual ideia de segurança essa situação reforça?`,
      principle, others.map((o) => o[4]),
      `A situação reforça ${principle}.`, 'Avançada');
  });

  /* ====================== CONHECIMENTOS GERAIS ====================== */
  const CG = 'Conhecimentos Gerais';

  // Famílias: estados, capitais e regiões (27 + 27 + 27 = 81)
  const states = [
    ['Acre', 'Rio Branco', 'Norte'], ['Alagoas', 'Maceió', 'Nordeste'],
    ['Amapá', 'Macapá', 'Norte'], ['Amazonas', 'Manaus', 'Norte'],
    ['Bahia', 'Salvador', 'Nordeste'], ['Ceará', 'Fortaleza', 'Nordeste'],
    ['Espírito Santo', 'Vitória', 'Sudeste'], ['Goiás', 'Goiânia', 'Centro-Oeste'],
    ['Maranhão', 'São Luís', 'Nordeste'], ['Mato Grosso', 'Cuiabá', 'Centro-Oeste'],
    ['Mato Grosso do Sul', 'Campo Grande', 'Centro-Oeste'], ['Minas Gerais', 'Belo Horizonte', 'Sudeste'],
    ['Pará', 'Belém', 'Norte'], ['Paraíba', 'João Pessoa', 'Nordeste'],
    ['Paraná', 'Curitiba', 'Sul'], ['Pernambuco', 'Recife', 'Nordeste'],
    ['Piauí', 'Teresina', 'Nordeste'], ['Rio de Janeiro', 'Rio de Janeiro', 'Sudeste'],
    ['Rio Grande do Norte', 'Natal', 'Nordeste'], ['Rio Grande do Sul', 'Porto Alegre', 'Sul'],
    ['Rondônia', 'Porto Velho', 'Norte'], ['Roraima', 'Boa Vista', 'Norte'],
    ['Santa Catarina', 'Florianópolis', 'Sul'], ['São Paulo', 'São Paulo', 'Sudeste'],
    ['Sergipe', 'Aracaju', 'Nordeste'], ['Tocantins', 'Palmas', 'Norte'],
    ['Distrito Federal', 'Brasília', 'Centro-Oeste'],
  ];
  addPairs(CG, states, ([state, capital], others) => ({
    statement: `Qual é a capital do estado ${state === 'Distrito Federal' ? 'do Distrito Federal' : `de ${state}`}?`,
    correct: capital,
    wrongs: others.map((o) => o[1]),
    explanation: `A capital ${state === 'Distrito Federal' ? 'do Distrito Federal' : `de ${state}`} é ${capital}.`,
  }));
  addPairs(CG, states, ([state, capital], others) => ({
    statement: `${capital} é a capital de qual unidade da federação brasileira?`,
    correct: state,
    wrongs: others.map((o) => o[0]),
    explanation: `${capital} é a capital ${state === 'Distrito Federal' ? 'do Distrito Federal' : `de ${state}`}.`,
  }));
  const regionNames = ['Norte', 'Nordeste', 'Centro-Oeste', 'Sudeste', 'Sul'];
  states.forEach(([state, , region]) => {
    add(CG, `Em qual região do Brasil fica ${state === 'Distrito Federal' ? 'o Distrito Federal' : `o estado de ${state}`}?`,
      region, regionNames.filter((r) => r !== region),
      `${state} fica na região ${region} do Brasil.`);
  });

  // Família: geografia física e biomas (35 pares × 2 = 70)
  addDefinitions(CG, [
    ['a Amazônia', 'o maior bioma brasileiro, caracterizado pela floresta equatorial úmida'],
    ['o Cerrado', 'o bioma de savana do Brasil central, com árvores de troncos retorcidos e estação seca marcada'],
    ['a Caatinga', 'o bioma semiárido exclusivo do Brasil, com vegetação adaptada à escassez de água'],
    ['a Mata Atlântica', 'o bioma florestal que acompanhava grande parte do litoral brasileiro e foi muito desmatado'],
    ['o Pantanal', 'a maior planície alagável do mundo, localizada principalmente em Mato Grosso e Mato Grosso do Sul'],
    ['o Pampa', 'o bioma de campos naturais predominante no Rio Grande do Sul'],
    ['o rio Amazonas', 'o rio de maior vazão do mundo, que atravessa a região Norte até o oceano Atlântico'],
    ['o rio São Francisco', 'o rio que nasce em Minas Gerais, atravessa o Nordeste e é conhecido como “rio da integração nacional”'],
    ['o rio Paraná', 'o grande rio da bacia do Prata, formado pela junção dos rios Paranaíba e Grande'],
    ['o rio Tocantins', 'o rio que atravessa o Centro-Oeste e o Norte e deságua próximo à foz do Amazonas'],
    ['o Pico da Neblina', 'o ponto mais alto do Brasil, localizado no Amazonas, próximo à fronteira com a Venezuela'],
    ['o clima equatorial', 'o clima quente e úmido, com chuvas abundantes, típico da Amazônia'],
    ['o clima semiárido', 'o clima seco, com chuvas escassas e irregulares, típico do sertão nordestino'],
    ['o clima subtropical', 'o clima com estações mais definidas e invernos frios, predominante na região Sul'],
    ['o clima tropical', 'o clima quente, com estação seca e estação chuvosa, comum no Brasil central'],
    ['a Serra do Mar', 'a cadeia de montanhas que acompanha parte do litoral das regiões Sul e Sudeste'],
    ['o Planalto Central', 'a área elevada do Centro-Oeste onde se localiza o Distrito Federal'],
    ['a Chapada Diamantina', 'a região de serras e chapadas no interior da Bahia, conhecida por grutas e cachoeiras'],
    ['os Lençóis Maranhenses', 'a área de dunas e lagoas sazonais no litoral do Maranhão'],
    ['a foz em delta', 'a foz em que o rio se divide em vários canais antes de chegar ao mar, como ocorre no Parnaíba'],
    ['a bacia hidrográfica', 'a área drenada por um rio principal e seus afluentes'],
    ['o afluente', 'o rio que deságua em outro rio maior'],
    ['a nascente', 'o local onde um rio começa'],
    ['a foz', 'o local onde um rio deságua no mar, em um lago ou em outro rio'],
    ['o relevo de planície', 'a forma de relevo baixa e relativamente plana, com predomínio de deposição de sedimentos'],
    ['o relevo de planalto', 'a forma de relevo elevada e relativamente plana, com predomínio de erosão'],
    ['a depressão', 'a forma de relevo mais baixa que as áreas vizinhas'],
    ['o litoral brasileiro', 'a faixa costeira banhada pelo oceano Atlântico'],
    ['a Zona Franca de Manaus', 'a área de incentivos fiscais e industriais criada para desenvolver a Amazônia Ocidental'],
    ['o Polígono das Secas', 'a área do Nordeste sujeita a secas periódicas, delimitada para políticas públicas específicas'],
    ['a região metropolitana', 'o conjunto formado por uma cidade principal e municípios vizinhos integrados a ela'],
    ['a conurbação', 'o crescimento urbano que faz duas ou mais cidades se unirem fisicamente'],
    ['o êxodo rural', 'a migração da população do campo para as cidades'],
    ['a densidade demográfica', 'a relação entre o número de habitantes e a área de um território'],
    ['o fuso horário', 'a faixa da Terra em que se adota oficialmente a mesma hora'],
  ], 'geografia do Brasil');

  // Família: história do Brasil (50 fatos × 2 = 100)
  const history = [
    ['a chegada dos portugueses ao Brasil, com Pedro Álvares Cabral', 1500, 'a frota de Cabral chegou ao litoral brasileiro'],
    ['a expedição de Martim Afonso de Sousa e o início efetivo da colonização', 1530, 'Portugal iniciou a ocupação e a administração colonial'],
    ['a chegada de Tomé de Sousa, primeiro governador-geral, e a fundação de Salvador', 1549, 'foi instalado o Governo-Geral e fundada Salvador'],
    ['o início da França Antártica, tentativa francesa de ocupação no Rio de Janeiro', 1555, 'franceses tentaram estabelecer uma colônia na baía de Guanabara'],
    ['a invasão holandesa de Pernambuco, com a tomada de Olinda e Recife', 1630, 'holandeses ocuparam parte do Nordeste açucareiro'],
    ['a expulsão definitiva dos holandeses do Nordeste', 1654, 'terminou o domínio holandês após a Insurreição Pernambucana'],
    ['o Tratado de Madri, que redefiniu limites entre Portugal e Espanha na América do Sul', 1750, 'Portugal e Espanha renegociaram as fronteiras coloniais'],
    ['a Inconfidência Mineira, movimento separatista em Minas Gerais', 1789, 'conspiradores mineiros foram denunciados e o movimento foi reprimido'],
    ['a chegada da família real portuguesa ao Brasil', 1808, 'a Corte portuguesa transferiu-se para o Rio de Janeiro'],
    ['a elevação do Brasil a Reino Unido a Portugal e Algarves', 1815, 'o Brasil deixou oficialmente a condição de colônia'],
    ['a Revolução Pernambucana, movimento republicano e separatista', 1817, 'Pernambuco proclamou uma república provisória'],
    ['a Proclamação da Independência do Brasil', 1822, 'D. Pedro proclamou a independência às margens do Ipiranga'],
    ['a primeira Constituição brasileira, outorgada por D. Pedro I', 1824, 'foi outorgada a Constituição do Império'],
    ['a abdicação de D. Pedro I', 1831, 'D. Pedro I renunciou ao trono brasileiro'],
    ['o Golpe da Maioridade, que antecipou a coroação de D. Pedro II', 1840, 'D. Pedro II foi declarado maior de idade aos 14 anos'],
    ['a Lei Eusébio de Queirós, que proibiu o tráfico transatlântico de africanos escravizados', 1850, 'foi proibido o tráfico negreiro para o Brasil'],
    ['a Lei de Terras, que regulamentou a aquisição de terras devolutas', 1850, 'a compra passou a ser a forma legal de adquirir terras devolutas'],
    ['o início da Guerra do Paraguai', 1864, 'começou o maior conflito armado da América do Sul no século XIX'],
    ['o fim da Guerra do Paraguai', 1870, 'terminou a guerra entre a Tríplice Aliança e o Paraguai'],
    ['a Lei do Ventre Livre', 1871, 'filhos de mulheres escravizadas nascidos a partir da lei foram considerados livres'],
    ['a Lei dos Sexagenários', 1885, 'escravizados com 60 anos ou mais foram libertados, com condições'],
    ['a abolição da escravatura, com a Lei Áurea', 1888, 'a escravidão foi abolida no Brasil'],
    ['a Proclamação da República', 1889, 'o marechal Deodoro da Fonseca proclamou a República'],
    ['a primeira Constituição republicana', 1891, 'foi promulgada a Constituição da República dos Estados Unidos do Brasil'],
    ['o fim da Guerra de Canudos', 1897, 'o arraial de Canudos, na Bahia, foi destruído pelo Exército'],
    ['a Revolta da Vacina, no Rio de Janeiro', 1904, 'a vacinação obrigatória contra a varíola gerou protestos populares'],
    ['a Revolta da Chibata', 1910, 'marinheiros se revoltaram contra castigos físicos na Marinha'],
    ['a Semana de Arte Moderna, em São Paulo', 1922, 'artistas modernistas apresentaram novas propostas estéticas'],
    ['a Revolução de 1930, que levou Getúlio Vargas ao poder', 1930, 'um movimento armado depôs o presidente Washington Luís'],
    ['a Revolução Constitucionalista de São Paulo', 1932, 'São Paulo se levantou exigindo uma nova Constituição'],
    ['a Constituição promulgada após a Revolução Constitucionalista', 1934, 'foi promulgada uma Constituição com voto secreto e voto feminino'],
    ['a instauração do Estado Novo por Getúlio Vargas', 1937, 'Vargas fechou o Congresso e implantou um regime autoritário'],
    ['a deposição de Getúlio Vargas e o fim do Estado Novo', 1945, 'Vargas foi deposto e iniciou-se a redemocratização'],
    ['a Constituição promulgada no período de redemocratização pós-Estado Novo', 1946, 'foi promulgada uma Constituição democrática após o Estado Novo'],
    ['o suicídio de Getúlio Vargas', 1954, 'Vargas, então presidente eleito, tirou a própria vida'],
    ['o início do governo de Juscelino Kubitschek', 1956, 'JK assumiu a Presidência com o Plano de Metas'],
    ['a inauguração de Brasília', 1960, 'a nova capital federal foi inaugurada no Planalto Central'],
    ['o golpe militar que depôs João Goulart', 1964, 'militares tomaram o poder e iniciaram um regime autoritário'],
    ['o Ato Institucional nº 5 (AI-5)', 1968, 'o regime militar endureceu, fechando o Congresso e restringindo direitos'],
    ['a Lei da Anistia', 1979, 'foi concedida anistia a perseguidos políticos do regime militar'],
    ['a campanha das Diretas Já', 1984, 'multidões pediram eleições diretas para presidente'],
    ['a eleição indireta de Tancredo Neves e o fim do regime militar', 1985, 'Tancredo foi eleito pelo Colégio Eleitoral, encerrando o ciclo militar'],
    ['a promulgação da Constituição Cidadã', 1988, 'foi promulgada a atual Constituição Federal'],
    ['o Plano Collor, com bloqueio de depósitos bancários', 1990, 'o governo Collor bloqueou parte dos depósitos e aplicações'],
    ['o impeachment do presidente Fernando Collor', 1992, 'Collor renunciou durante o processo de impeachment'],
    ['o lançamento do Plano Real', 1994, 'foi criada a moeda real para combater a inflação'],
    ['a posse de Luiz Inácio Lula da Silva em seu primeiro mandato', 2003, 'Lula assumiu a Presidência pela primeira vez'],
    ['a posse de Dilma Rousseff, primeira mulher presidente do Brasil', 2011, 'Dilma assumiu a Presidência como primeira mulher no cargo'],
    ['o impeachment da presidente Dilma Rousseff', 2016, 'Dilma foi afastada definitivamente pelo Senado'],
    ['a Constituição do Império que criou o Poder Moderador', 1824, 'a Constituição imperial instituiu quatro Poderes, incluindo o Moderador'],
  ];
  addPairs(CG, history, ([event, year], others) => ({
    statement: `Em que ano ocorreu ${event}?`,
    correct: String(year),
    wrongs: [...new Set(others.map((o) => String(o[1])))].filter((y) => y !== String(year))
      .concat([String(year + 7), String(year - 11)]),
    explanation: `${event[0].toUpperCase() + event.slice(1)} ocorreu em ${year}.`,
  }));
  addPairs(CG, history, ([event, year, desc], others) => ({
    statement: `Em ${year}, ${desc}. Esse fato corresponde a:`,
    correct: event,
    wrongs: others.map((o) => o[0]),
    explanation: `Em ${year} ocorreu ${event}.`,
    difficulty: 'Intermediária',
  }));

  // Família: instituições brasileiras (20 pares × 2 = 40)
  addDefinitions(CG, [
    ['o IBGE', 'o instituto responsável por estatísticas oficiais e pelo censo demográfico brasileiro'],
    ['o Banco Central do Brasil', 'a autarquia que executa a política monetária e regula o sistema financeiro nacional'],
    ['o Supremo Tribunal Federal (STF)', 'o órgão de cúpula do Poder Judiciário, guardião da Constituição'],
    ['o Congresso Nacional', 'o órgão do Poder Legislativo federal, formado por Câmara dos Deputados e Senado'],
    ['a Câmara dos Deputados', 'a casa legislativa federal que representa o povo, com deputados eleitos por estado'],
    ['o Senado Federal', 'a casa legislativa federal que representa os estados e o Distrito Federal'],
    ['a Presidência da República', 'o órgão máximo do Poder Executivo federal, chefiado pelo presidente'],
    ['o Ministério Público', 'a instituição que defende a ordem jurídica, o regime democrático e os interesses sociais'],
    ['o Tribunal de Contas da União (TCU)', 'o órgão que auxilia o Congresso na fiscalização das contas públicas federais'],
    ['a Receita Federal', 'o órgão responsável pela administração dos tributos federais e pelo controle aduaneiro'],
    ['o INSS', 'a autarquia que administra benefícios da Previdência Social, como aposentadorias'],
    ['a Polícia Federal', 'o órgão policial da União que investiga crimes federais e controla fronteiras e passaportes'],
    ['o TSE', 'o tribunal superior responsável pela Justiça Eleitoral e pelas eleições nacionais'],
    ['a Defensoria Pública', 'a instituição que presta assistência jurídica gratuita a quem não pode pagar advogado'],
    ['o SUS', 'o sistema público e universal de saúde do Brasil'],
    ['a Anvisa', 'a agência que regula medicamentos, alimentos, cosméticos e outros produtos sujeitos à vigilância sanitária'],
    ['o Ibama', 'o órgão federal de execução das políticas de meio ambiente e fiscalização ambiental'],
    ['a Funai', 'o órgão federal responsável pela política indigenista e proteção dos povos indígenas'],
    ['o BNDES', 'o banco público de fomento ao desenvolvimento econômico e social'],
    ['a Caixa Econômica Federal', 'o banco público que opera programas sociais, habitação e loterias federais'],
  ], 'instituições brasileiras');

  // Família: símbolos nacionais (10 pares × 2 = 20)
  addDefinitions(CG, [
    ['a Bandeira Nacional', 'o símbolo com retângulo verde, losango amarelo, círculo azul, estrelas e a faixa “Ordem e Progresso”'],
    ['o Hino Nacional', 'o símbolo musical oficial executado em solenidades e eventos oficiais'],
    ['o Brasão da República', 'o símbolo com a estrela de cinco pontas, a espada e ramos de café e tabaco'],
    ['o Selo Nacional', 'o símbolo usado para autenticar atos de governo e diplomas oficiais'],
    ['o lema “Ordem e Progresso”', 'a frase escrita na faixa branca da Bandeira Nacional'],
    ['as estrelas da Bandeira', 'os elementos que representam os estados e o Distrito Federal no círculo azul da Bandeira'],
    ['o verde da Bandeira', 'a cor associada às matas e florestas brasileiras'],
    ['o amarelo da Bandeira', 'a cor associada às riquezas minerais e ao ouro do Brasil'],
    ['o azul da Bandeira', 'a cor associada ao céu brasileiro no círculo central'],
    ['o Dia da Bandeira', 'a data comemorativa celebrada em 19 de novembro'],
  ], 'símbolos nacionais');

  // Família: economia básica (20 pares × 2 = 40)
  addDefinitions(CG, [
    ['a inflação', 'o aumento generalizado e contínuo dos preços de bens e serviços'],
    ['a deflação', 'a queda generalizada e contínua dos preços'],
    ['o PIB', 'a soma de todos os bens e serviços finais produzidos em um país em certo período'],
    ['a taxa Selic', 'a taxa básica de juros da economia brasileira, definida pelo Banco Central'],
    ['o IPCA', 'o índice oficial de inflação do Brasil, calculado pelo IBGE'],
    ['o câmbio', 'a relação de troca entre moedas de países diferentes'],
    ['o superávit', 'a situação em que as receitas superam as despesas'],
    ['o déficit', 'a situação em que as despesas superam as receitas'],
    ['a dívida pública', 'o conjunto de obrigações financeiras do governo com credores'],
    ['o orçamento público', 'o planejamento anual de receitas e despesas do governo'],
    ['o imposto', 'o tributo cobrado sem contraprestação direta e específica ao contribuinte'],
    ['a taxa (tributo)', 'o tributo cobrado pela prestação de um serviço público específico ou pelo exercício do poder de polícia'],
    ['o salário mínimo', 'o menor valor que um trabalhador pode receber por sua jornada, fixado em lei'],
    ['o desemprego', 'a situação de quem procura trabalho e não encontra ocupação'],
    ['a balança comercial', 'a diferença entre exportações e importações de um país'],
    ['a exportação', 'a venda de bens ou serviços de um país para o exterior'],
    ['a importação', 'a compra de bens ou serviços vindos do exterior'],
    ['o monopólio', 'o mercado dominado por um único vendedor'],
    ['a oferta', 'a quantidade de um bem ou serviço que os produtores desejam vender a certo preço'],
    ['a demanda', 'a quantidade de um bem ou serviço que os consumidores desejam comprar a certo preço'],
  ], 'economia básica');

  // Família: saúde, ambiente e sociedade (30 pares × 2 = 60)
  addDefinitions(CG, [
    ['a atenção básica à saúde', 'o primeiro nível de atendimento do SUS, voltado à prevenção e aos cuidados mais comuns'],
    ['a vigilância sanitária', 'o conjunto de ações para eliminar ou reduzir riscos à saúde ligados a produtos e serviços'],
    ['a vigilância epidemiológica', 'o monitoramento de doenças e agravos para orientar ações de prevenção e controle'],
    ['a vacinação', 'a aplicação de vacinas para prevenir doenças infecciosas'],
    ['a dengue', 'a doença viral transmitida principalmente pelo mosquito Aedes aegypti'],
    ['o saneamento básico', 'o conjunto de serviços de água tratada, esgoto, limpeza urbana e drenagem'],
    ['a coleta seletiva', 'a separação de resíduos recicláveis para reaproveitamento'],
    ['a reciclagem', 'o processo de transformar resíduos em novos produtos ou matéria-prima'],
    ['o desmatamento', 'a remoção da vegetação nativa de uma área'],
    ['o reflorestamento', 'o plantio de árvores para recuperar áreas degradadas'],
    ['o efeito estufa', 'o fenômeno natural pelo qual gases da atmosfera retêm parte do calor da Terra'],
    ['o aquecimento global', 'o aumento da temperatura média do planeta, intensificado por emissões humanas'],
    ['a energia renovável', 'a energia obtida de fontes que se regeneram, como sol, vento e água'],
    ['a energia solar', 'a energia gerada a partir da luz do Sol'],
    ['a energia eólica', 'a energia gerada pela força dos ventos'],
    ['a hidrelétrica', 'a usina que gera eletricidade a partir da força da água'],
    ['a biodiversidade', 'a variedade de espécies e ecossistemas de uma região'],
    ['a unidade de conservação', 'a área protegida por lei para preservar a natureza, como parques nacionais'],
    ['a reserva indígena', 'a terra tradicionalmente ocupada por povos indígenas, protegida pela Constituição'],
    ['o quilombo', 'a comunidade formada historicamente por descendentes de africanos escravizados que resistiram à escravidão'],
    ['a cultura popular', 'as manifestações culturais criadas e transmitidas pelo povo, como festas e danças regionais'],
    ['o patrimônio histórico', 'o conjunto de bens materiais e imateriais que preservam a memória de uma sociedade'],
    ['o tombamento', 'o ato legal de proteger um bem de valor histórico, artístico ou cultural'],
    ['a educação básica', 'a etapa que reúne educação infantil, ensino fundamental e ensino médio'],
    ['o analfabetismo', 'a condição de quem não sabe ler nem escrever'],
    ['a expectativa de vida', 'o número médio de anos que uma pessoa deve viver, segundo estatísticas'],
    ['a mortalidade infantil', 'o indicador de mortes de crianças menores de um ano a cada mil nascidos vivos'],
    ['a urbanização', 'o crescimento da população e das áreas urbanas'],
    ['a mobilidade urbana', 'as condições de deslocamento das pessoas dentro das cidades'],
    ['o transporte público coletivo', 'o serviço de transporte de passageiros compartilhado, como ônibus e metrô'],
  ], 'saúde, meio ambiente e sociedade');

  // Família: presidentes e fatos marcantes (20 pares × 2 = 40)
  addDefinitions(CG, [
    ['Deodoro da Fonseca', 'o primeiro presidente do Brasil, após a Proclamação da República'],
    ['Floriano Peixoto', 'o segundo presidente do Brasil, conhecido como “Marechal de Ferro”'],
    ['Prudente de Morais', 'o primeiro presidente civil do Brasil'],
    ['Rodrigues Alves', 'o presidente em cujo governo ocorreu a reforma urbana e sanitária do Rio de Janeiro'],
    ['Getúlio Vargas', 'o presidente que governou o Brasil por longos períodos e criou a CLT'],
    ['Juscelino Kubitschek', 'o presidente responsável pela construção de Brasília'],
    ['Jânio Quadros', 'o presidente que renunciou poucos meses após assumir o cargo, em 1961'],
    ['João Goulart', 'o presidente deposto pelo golpe militar de 1964'],
    ['Castello Branco', 'o primeiro presidente do regime militar iniciado em 1964'],
    ['Ernesto Geisel', 'o presidente militar que iniciou a abertura política lenta e gradual'],
    ['José Sarney', 'o presidente que assumiu após a morte de Tancredo Neves e governou na redemocratização'],
    ['Fernando Collor', 'o primeiro presidente eleito diretamente após a redemocratização, afastado por impeachment'],
    ['Itamar Franco', 'o presidente que assumiu após o impeachment de Collor e em cujo governo surgiu o Plano Real'],
    ['Fernando Henrique Cardoso', 'o presidente associado à estabilização econômica após o Plano Real'],
    ['Luiz Inácio Lula da Silva', 'o presidente eleito em 2002, ex-metalúrgico e sindicalista'],
    ['Dilma Rousseff', 'a primeira mulher presidente do Brasil, afastada por impeachment em 2016'],
    ['Tancredo Neves', 'o presidente eleito indiretamente em 1985 que morreu antes de tomar posse'],
    ['Eurico Gaspar Dutra', 'o presidente do período de redemocratização após o Estado Novo'],
    ['Café Filho', 'o vice-presidente que assumiu após o suicídio de Getúlio Vargas'],
    ['Washington Luís', 'o presidente deposto pela Revolução de 1930'],
  ], 'presidentes do Brasil');

  // Família: Brasil em fatos (49)
  const brazilFacts = [
    ['Qual é o maior estado brasileiro em área territorial?', 'Amazonas', ['Pará', 'Mato Grosso', 'Minas Gerais', 'Bahia'], 'O Amazonas é o maior estado brasileiro em extensão territorial.'],
    ['Qual é o menor estado brasileiro em área territorial?', 'Sergipe', ['Alagoas', 'Rio de Janeiro', 'Espírito Santo', 'Paraíba'], 'Sergipe é o menor estado brasileiro em área.'],
    ['Qual é o estado brasileiro mais populoso?', 'São Paulo', ['Minas Gerais', 'Rio de Janeiro', 'Bahia', 'Paraná'], 'São Paulo é o estado mais populoso do Brasil.'],
    ['Qual cidade é a capital federal do Brasil?', 'Brasília', ['Rio de Janeiro', 'São Paulo', 'Salvador', 'Goiânia'], 'Brasília, no Distrito Federal, é a capital do Brasil.'],
    ['Qual é o maior bioma brasileiro em extensão?', 'Amazônia', ['Cerrado', 'Caatinga', 'Mata Atlântica', 'Pantanal'], 'A Amazônia é o maior bioma brasileiro.'],
    ['Qual é o ponto mais alto do Brasil?', 'Pico da Neblina', ['Pico da Bandeira', 'Monte Roraima', 'Pico das Agulhas Negras', 'Pico do Itacolomi'], 'O Pico da Neblina, no Amazonas, é o ponto mais alto do Brasil.'],
    ['Qual rio brasileiro é considerado o de maior vazão do mundo?', 'Rio Amazonas', ['Rio São Francisco', 'Rio Paraná', 'Rio Tocantins', 'Rio Negro'], 'O rio Amazonas tem a maior vazão entre os rios do mundo.'],
    ['Qual oceano banha o litoral brasileiro?', 'Oceano Atlântico', ['Oceano Pacífico', 'Oceano Índico', 'Oceano Ártico', 'Mar Mediterrâneo'], 'O litoral brasileiro é banhado pelo oceano Atlântico.'],
    ['Qual é o idioma oficial do Brasil?', 'Português', ['Espanhol', 'Inglês', 'Francês', 'Guarani'], 'O português é o idioma oficial do Brasil.'],
    ['Qual é a moeda oficial do Brasil?', 'Real', ['Cruzeiro', 'Peso', 'Dólar', 'Euro'], 'A moeda oficial brasileira é o real, criado em 1994.'],
    ['Qual é a cidade brasileira mais populosa?', 'São Paulo', ['Rio de Janeiro', 'Brasília', 'Salvador', 'Fortaleza'], 'São Paulo é a cidade mais populosa do Brasil.'],
    ['A qual estado pertence o arquipélago de Fernando de Noronha?', 'Pernambuco', ['Rio Grande do Norte', 'Ceará', 'Bahia', 'Alagoas'], 'Fernando de Noronha é um distrito estadual de Pernambuco.'],
    ['Em qual estado fica a Ilha do Marajó?', 'Pará', ['Amapá', 'Amazonas', 'Maranhão', 'Tocantins'], 'A Ilha do Marajó fica no Pará, na foz do rio Amazonas.'],
    ['As Cataratas do Iguaçu ficam na fronteira do Brasil com qual país?', 'Argentina', ['Paraguai', 'Uruguai', 'Bolívia', 'Peru'], 'As Cataratas do Iguaçu ficam entre o Brasil e a Argentina.'],
    ['Em quantos países sul-americanos o Brasil faz fronteira terrestre?', '10', ['8', '9', '11', '12'], 'O Brasil faz fronteira com dez países sul-americanos.'],
    ['Qual país sul-americano NÃO faz fronteira com o Brasil?', 'Chile', ['Peru', 'Bolívia', 'Paraguai', 'Uruguai'], 'Chile e Equador são os países sul-americanos sem fronteira com o Brasil.'],
    ['Qual é o maior país da América do Sul em área?', 'Brasil', ['Argentina', 'Peru', 'Colômbia', 'Bolívia'], 'O Brasil é o maior país sul-americano em extensão territorial.'],
    ['Em que data é comemorada a Independência do Brasil?', '7 de setembro', ['15 de novembro', '21 de abril', '19 de novembro', '1º de maio'], 'A Independência é comemorada em 7 de setembro.'],
    ['Em que data é comemorada a Proclamação da República?', '15 de novembro', ['7 de setembro', '21 de abril', '25 de dezembro', '1º de janeiro'], 'A Proclamação da República é comemorada em 15 de novembro.'],
    ['O feriado de Tiradentes é celebrado em qual data?', '21 de abril', ['7 de setembro', '15 de novembro', '2 de novembro', '12 de outubro'], 'Tiradentes é homenageado em 21 de abril.'],
    ['Quantos estados tem o Brasil, além do Distrito Federal?', '26', ['24', '25', '27', '28'], 'O Brasil tem 26 estados e o Distrito Federal.'],
    ['Em quantas grandes regiões o Brasil é dividido pelo IBGE?', '5', ['4', '6', '7', '3'], 'O Brasil é dividido em cinco grandes regiões: Norte, Nordeste, Centro-Oeste, Sudeste e Sul.'],
    ['Quais são os três Poderes da República previstos na Constituição?', 'Legislativo, Executivo e Judiciário', ['Legislativo, Executivo e Moderador', 'Executivo, Judiciário e Eleitoral', 'Legislativo, Militar e Judiciário', 'Executivo, Legislativo e Municipal'], 'A Constituição prevê os Poderes Legislativo, Executivo e Judiciário.'],
    ['O Congresso Nacional brasileiro é formado por quais casas?', 'Câmara dos Deputados e Senado Federal', ['Câmara dos Deputados e Assembleia Legislativa', 'Senado Federal e Câmara Municipal', 'Câmara dos Vereadores e Senado Federal', 'Assembleia Legislativa e Câmara dos Deputados'], 'O Congresso Nacional reúne a Câmara dos Deputados e o Senado Federal.'],
    ['Qual é a duração do mandato do presidente da República no Brasil?', '4 anos', ['5 anos', '6 anos', '3 anos', '8 anos'], 'O mandato presidencial brasileiro é de quatro anos.'],
    ['Qual é a idade mínima para concorrer à Presidência da República?', '35 anos', ['18 anos', '21 anos', '30 anos', '40 anos'], 'A Constituição exige idade mínima de 35 anos para presidente.'],
    ['Para quais eleitores o voto é obrigatório no Brasil?', 'Maiores de 18 e menores de 70 anos', ['Maiores de 16 anos, sem exceção', 'Maiores de 21 e menores de 65 anos', 'Apenas para quem sabe ler e escrever', 'Maiores de 18 anos, sem limite de idade'], 'O voto é obrigatório para maiores de 18 e menores de 70 anos.'],
    ['Qual é o principal porto brasileiro em movimentação de cargas?', 'Porto de Santos', ['Porto de Paranaguá', 'Porto de Suape', 'Porto de Itajaí', 'Porto de Vitória'], 'O Porto de Santos, em São Paulo, é o maior porto do Brasil.'],
    ['Qual produto foi o primeiro a ser explorado comercialmente pelos portugueses no Brasil?', 'Pau-brasil', ['Café', 'Açúcar', 'Ouro', 'Borracha'], 'O pau-brasil foi o primeiro produto explorado comercialmente na colônia.'],
    ['Qual produto dominou a economia colonial brasileira nos séculos XVI e XVII?', 'Açúcar', ['Café', 'Ouro', 'Borracha', 'Soja'], 'O açúcar, produzido principalmente no Nordeste, dominou a economia colonial inicial.'],
    ['Em qual região ocorreu o ciclo do ouro no século XVIII?', 'Minas Gerais', ['Bahia', 'Pernambuco', 'São Paulo', 'Goiás'], 'O ciclo do ouro teve como centro a região de Minas Gerais.'],
    ['O ciclo da borracha, no fim do século XIX e início do XX, concentrou-se em qual região?', 'Amazônia', ['Nordeste', 'Sudeste', 'Sul', 'Centro-Oeste'], 'A exploração da borracha concentrou-se na Amazônia.'],
    ['Como eram chamados os exploradores que avançaram pelo interior do Brasil colonial em busca de riquezas e indígenas?', 'Bandeirantes', ['Tropeiros', 'Mascates', 'Jesuítas', 'Senhores de engenho'], 'Os bandeirantes expandiram a ocupação portuguesa pelo interior.'],
    ['O Quilombo dos Palmares, liderado por Zumbi, ficava na região do atual estado de:', 'Alagoas', ['Bahia', 'Pernambuco', 'Sergipe', 'Paraíba'], 'Palmares ficava na Serra da Barriga, no atual estado de Alagoas.'],
    ['Qual sistema de administração colonial dividiu o Brasil em grandes faixas de terra doadas a donatários?', 'Capitanias hereditárias', ['Governo-Geral', 'Intendências', 'Províncias', 'Feitorias'], 'As capitanias hereditárias foram o sistema inicial de colonização.'],
    ['Qual foi a primeira capital do Brasil colonial?', 'Salvador', ['Rio de Janeiro', 'Olinda', 'São Vicente', 'Belém'], 'Salvador foi a primeira capital do Brasil, a partir de 1549.'],
    ['Para qual cidade a capital do Brasil foi transferida em 1763?', 'Rio de Janeiro', ['Salvador', 'Brasília', 'São Paulo', 'Recife'], 'Em 1763, a capital foi transferida de Salvador para o Rio de Janeiro.'],
    ['Qual tratado de 1494 dividiu as terras do Novo Mundo entre Portugal e Espanha?', 'Tratado de Tordesilhas', ['Tratado de Madri', 'Tratado de Utrecht', 'Tratado de Santo Ildefonso', 'Tratado de Petrópolis'], 'O Tratado de Tordesilhas dividiu as áreas de exploração entre Portugal e Espanha.'],
    ['Quem liderou a Inconfidência Mineira e foi executado em 1792?', 'Tiradentes', ['Dom Pedro I', 'José Bonifácio', 'Frei Caneca', 'Antônio Conselheiro'], 'Joaquim José da Silva Xavier, o Tiradentes, foi executado em 1792.'],
    ['Qual líder religioso comandou a comunidade de Canudos, na Bahia?', 'Antônio Conselheiro', ['Padre Cícero', 'Frei Caneca', 'Lampião', 'Zumbi dos Palmares'], 'Antônio Conselheiro liderou o arraial de Canudos.'],
    ['Qual produto se tornou o principal item de exportação do Brasil no século XIX?', 'Café', ['Açúcar', 'Pau-brasil', 'Borracha', 'Algodão'], 'O café tornou-se o principal produto de exportação brasileiro no século XIX.'],
    ['A CLT, Consolidação das Leis do Trabalho, foi criada no governo de:', 'Getúlio Vargas', ['Juscelino Kubitschek', 'João Goulart', 'Eurico Gaspar Dutra', 'Fernando Henrique Cardoso'], 'A CLT foi aprovada em 1943, no governo de Getúlio Vargas.'],
    ['Qual movimento cultural de 1922 marcou o modernismo brasileiro?', 'Semana de Arte Moderna', ['Semana de Arte Clássica', 'Festival de Cinema de Gramado', 'Bienal de São Paulo', 'Movimento Armorial'], 'A Semana de Arte Moderna ocorreu em São Paulo, em fevereiro de 1922.'],
    ['Qual é a maior usina hidrelétrica brasileira em capacidade instalada, compartilhada com o Paraguai?', 'Itaipu', ['Belo Monte', 'Tucuruí', 'Santo Antônio', 'Jirau'], 'Itaipu, no rio Paraná, é compartilhada por Brasil e Paraguai.'],
    ['Qual estado brasileiro é cortado pela Linha do Equador e tem a capital próxima a ela?', 'Amapá', ['Amazonas', 'Pará', 'Roraima', 'Acre'], 'Macapá, capital do Amapá, é cortada pela Linha do Equador.'],
    ['O Trópico de Capricórnio atravessa qual destes estados?', 'Paraná', ['Bahia', 'Ceará', 'Amazonas', 'Pernambuco'], 'O Trópico de Capricórnio passa por São Paulo, Paraná e Mato Grosso do Sul.'],
    ['Qual é o nome do documento que aboliu a escravatura no Brasil?', 'Lei Áurea', ['Lei do Ventre Livre', 'Lei dos Sexagenários', 'Lei Eusébio de Queirós', 'Lei de Terras'], 'A Lei Áurea, de 13 de maio de 1888, aboliu a escravatura.'],
    ['Quem assinou a Lei Áurea em 1888?', 'Princesa Isabel', ['Dom Pedro II', 'Deodoro da Fonseca', 'José Bonifácio', 'Getúlio Vargas'], 'A Princesa Isabel assinou a Lei Áurea como regente.'],
    ['Qual constituição brasileira é conhecida como “Constituição Cidadã”?', 'A Constituição de 1988', ['A Constituição de 1824', 'A Constituição de 1891', 'A Constituição de 1934', 'A Constituição de 1967'], 'A Constituição Federal de 1988 é conhecida como Constituição Cidadã.'],
  ];
  brazilFacts.forEach(([statement, correct, wrongs, explanation]) => {
    add(CG, statement, correct, wrongs, explanation);
  });

  /* ======================= ÉTICA E CIDADANIA ======================= */
  const ET = 'Ética e Cidadania';

  // Família: cidadania e direitos (25 pares × 2 = 50)
  addDefinitions(ET, [
    ['a cidadania', 'a condição de quem participa da vida política e social, com direitos e deveres'],
    ['o direito ao voto', 'o direito de escolher representantes por meio de eleições'],
    ['a democracia', 'o regime em que o poder emana do povo e é exercido por representantes eleitos'],
    ['a Constituição Federal', 'a lei maior do país, que organiza o Estado e garante direitos fundamentais'],
    ['os direitos fundamentais', 'os direitos básicos assegurados a todas as pessoas, como vida, liberdade e igualdade'],
    ['a liberdade de expressão', 'o direito de manifestar pensamentos e opiniões, respeitados os limites legais'],
    ['a liberdade de religião', 'o direito de professar ou não uma crença, sem imposição do Estado'],
    ['a igualdade perante a lei', 'o princípio de que todos devem ser tratados sem privilégios ou discriminações indevidas'],
    ['o devido processo legal', 'a garantia de que ninguém será privado de direitos sem um processo justo e previsto em lei'],
    ['a ampla defesa', 'o direito de apresentar argumentos e provas em um processo'],
    ['o habeas corpus', 'o instrumento jurídico que protege a liberdade de locomoção contra prisão ilegal'],
    ['o mandado de segurança', 'a ação judicial para proteger direito líquido e certo contra ato ilegal de autoridade'],
    ['a ação popular', 'a ação pela qual qualquer cidadão pode pedir a anulação de ato lesivo ao patrimônio público'],
    ['o direito de petição', 'o direito de dirigir pedidos e reclamações aos poderes públicos'],
    ['a função social da propriedade', 'a exigência de que a propriedade atenda também ao interesse coletivo'],
    ['o direito à educação', 'o direito de acesso ao ensino, dever do Estado e da família'],
    ['o direito à saúde', 'o direito de acesso universal e igualitário às ações e serviços de saúde'],
    ['a dignidade da pessoa humana', 'o fundamento que reconhece o valor intrínseco de cada pessoa'],
    ['os direitos sociais', 'os direitos ligados a educação, saúde, trabalho, moradia, lazer e segurança'],
    ['a participação social', 'o envolvimento da população nas decisões e no controle das políticas públicas'],
    ['o controle social', 'a fiscalização da administração pública pela sociedade'],
    ['a transparência pública', 'a divulgação acessível de informações sobre atos e gastos do governo'],
    ['o acesso à informação', 'o direito de obter informações dos órgãos públicos, ressalvadas as hipóteses de sigilo legal'],
    ['a Lei de Acesso à Informação', 'a lei que regulamenta o direito de acesso a informações públicas no Brasil'],
    ['a ouvidoria pública', 'o canal que recebe reclamações, sugestões e denúncias dos cidadãos sobre serviços públicos'],
  ], 'cidadania e direitos');

  // Família: ética no serviço público (25 pares × 2 = 50)
  addDefinitions(ET, [
    ['a ética', 'o conjunto de princípios que orientam a conduta considerada correta em sociedade'],
    ['a moral', 'o conjunto de costumes e valores de uma sociedade em determinada época'],
    ['a legalidade', 'o princípio de que a Administração só pode agir conforme a lei'],
    ['a impessoalidade', 'o princípio de tratar todos sem favorecimentos ou perseguições pessoais'],
    ['a moralidade administrativa', 'o princípio que exige honestidade, boa-fé e probidade dos agentes públicos'],
    ['a publicidade', 'o princípio de divulgar os atos administrativos, salvo sigilo previsto em lei'],
    ['a eficiência', 'o princípio de buscar bons resultados com uso racional dos recursos públicos'],
    ['a probidade', 'a conduta honesta e íntegra no exercício de função pública'],
    ['a improbidade administrativa', 'a conduta ilegal e desonesta de agente público que causa dano ao erário ou viola princípios'],
    ['o nepotismo', 'a nomeação de parentes para cargos públicos em razão do parentesco'],
    ['o conflito de interesses', 'a situação em que o interesse privado do agente pode influenciar sua decisão pública'],
    ['o assédio moral', 'a exposição repetida de alguém a situações humilhantes ou constrangedoras no trabalho'],
    ['o assédio sexual', 'a conduta de natureza sexual indesejada que constrange a vítima, especialmente com abuso de posição'],
    ['a discriminação', 'o tratamento desigual e injusto em razão de características pessoais'],
    ['a inclusão', 'a promoção da participação de todas as pessoas, removendo barreiras e preconceitos'],
    ['a acessibilidade', 'a condição que permite a pessoas com deficiência usar espaços, serviços e informações com autonomia'],
    ['a diversidade', 'a presença e valorização de diferentes origens, culturas, crenças e características'],
    ['a sustentabilidade', 'o uso dos recursos atendendo ao presente sem comprometer as futuras gerações'],
    ['a responsabilidade socioambiental', 'o compromisso de organizações com impactos sociais e ambientais de suas atividades'],
    ['o interesse público', 'o interesse coletivo que deve orientar as decisões da Administração'],
    ['a supremacia do interesse público', 'a prevalência do interesse coletivo sobre o particular, nos limites da lei'],
    ['a razoabilidade', 'a exigência de que atos públicos sejam proporcionais e coerentes com seus fins'],
    ['a proporcionalidade', 'a adequação entre os meios usados pela Administração e os fins pretendidos'],
    ['a motivação dos atos', 'a indicação dos fundamentos de fato e de direito de uma decisão administrativa'],
    ['a autotutela administrativa', 'o poder de a Administração anular seus atos ilegais e revogar os inconvenientes'],
  ], 'ética no serviço público');

  // Família: direitos, deveres e valores — classificação (50)
  const classifications = [
    ['Votar nas eleições para escolher representantes', 'direito político'],
    ['Receber atendimento de saúde pelo SUS', 'direito social'],
    ['Manifestar opinião sem censura prévia, nos limites da lei', 'direito fundamental'],
    ['Pagar os impostos previstos em lei', 'dever do cidadão'],
    ['Respeitar as leis e as normas de convivência', 'dever do cidadão'],
    ['Ter acesso à educação básica gratuita', 'direito social'],
    ['Professar livremente uma religião ou nenhuma', 'direito fundamental'],
    ['Preservar o meio ambiente para as futuras gerações', 'dever coletivo'],
    ['Não jogar lixo em vias e espaços públicos', 'dever do cidadão'],
    ['Ter a intimidade e a vida privada protegidas', 'direito fundamental'],
    ['Participar de audiências públicas sobre o orçamento', 'participação cidadã'],
    ['Fiscalizar os gastos da prefeitura pelo portal da transparência', 'controle social'],
    ['Denunciar irregularidades à ouvidoria do órgão', 'controle social'],
    ['Trabalhar em condições seguras e salubres', 'direito social'],
    ['Receber salário mínimo capaz de atender às necessidades básicas', 'direito social'],
    ['Ir e vir livremente pelo território nacional', 'direito fundamental'],
    ['Não ser preso sem ordem judicial ou flagrante delito', 'garantia fundamental'],
    ['Defender-se em processo administrativo disciplinar', 'garantia fundamental'],
    ['Cuidar do patrimônio público como bem de todos', 'dever coletivo'],
    ['Economizar água e energia no serviço público', 'responsabilidade socioambiental'],
    ['Separar resíduos recicláveis no local de trabalho', 'responsabilidade socioambiental'],
    ['Tratar usuários do serviço público com cortesia e respeito', 'dever funcional'],
    ['Guardar sigilo sobre informações reservadas do órgão', 'dever funcional'],
    ['Não usar bens públicos para fins particulares', 'dever funcional'],
    ['Cumprir a jornada e as tarefas do cargo com dedicação', 'dever funcional'],
    ['Acessar informações públicas não sigilosas', 'direito de acesso à informação'],
    ['Pedir certidões em repartições públicas', 'direito de petição'],
    ['Associar-se livremente para fins lícitos', 'direito fundamental'],
    ['Reunir-se pacificamente, sem armas, em local público', 'direito fundamental'],
    ['Ter moradia digna como meta das políticas públicas', 'direito social'],
    ['Proteger crianças e adolescentes de negligência e violência', 'dever coletivo'],
    ['Respeitar vagas e filas prioritárias para idosos e pessoas com deficiência', 'dever do cidadão'],
    ['Não discriminar colegas por raça, gênero ou religião', 'dever ético'],
    ['Promover ambiente de trabalho respeitoso e inclusivo', 'dever ético'],
    ['Recusar presente de empresa interessada em contrato com o órgão', 'conduta ética'],
    ['Declarar impedimento ao julgar processo de parente próximo', 'conduta ética'],
    ['Usar linguagem simples e acessível no atendimento ao público', 'boa prática de atendimento'],
    ['Oferecer atendimento prioritário a quem a lei garante preferência', 'boa prática de atendimento'],
    ['Manter dados de cidadãos protegidos contra vazamentos', 'dever de proteção de dados'],
    ['Coletar apenas os dados pessoais necessários ao serviço', 'dever de proteção de dados'],
    ['Participar de conselhos municipais de saúde ou educação', 'participação cidadã'],
    ['Acompanhar sessões da Câmara Municipal', 'participação cidadã'],
    ['Exigir nota fiscal nas compras', 'exercício de cidadania fiscal'],
    ['Conhecer os candidatos e suas propostas antes de votar', 'exercício de cidadania política'],
    ['Preservar praças, escolas e equipamentos públicos', 'dever coletivo'],
    ['Não furar fila em repartições e serviços de saúde', 'dever do cidadão'],
    ['Respeitar o silêncio e as regras de espaços compartilhados', 'dever de convivência'],
    ['Ajudar pessoa com deficiência quando ela solicitar apoio', 'atitude inclusiva'],
    ['Usar nome social de colega trans, conforme sua identidade', 'atitude inclusiva'],
    ['Adaptar documentos para leitura por pessoas com baixa visão', 'acessibilidade'],
  ];
  const classOptions = [...new Set(classifications.map((c) => c[1]))];
  classifications.forEach(([item, type], i) => {
    const wrongs = otherIndexes(classOptions.length, classOptions.indexOf(type), 4)
      .map((j) => classOptions[j]);
    add(ET, `“${item}” é exemplo mais direto de:`, type, wrongs,
      `A situação apresentada é exemplo de ${type}.`);
  });

  // Família: situações éticas no serviço público (25 contextos × 4 enfoques = 100)
  const ethicsCases = [
    ['Um servidor é procurado por um amigo que pede para “furar a fila” de um atendimento.',
      'impessoalidade', 'manter a ordem de atendimento igual para todos', 'atender o amigo antes dos demais',
      'tratar todos sem favorecimento pessoal'],
    ['Uma empresa oferece um presente caro ao fiscal que analisará seu contrato.',
      'conflito de interesses', 'recusar o presente e registrar a oferta', 'aceitar o presente e acelerar a análise',
      'evitar que interesses privados influenciem decisões públicas'],
    ['Um chefe pede que um relatório seja alterado para esconder um erro do setor.',
      'probidade', 'manter os dados verdadeiros e comunicar o erro pelos canais adequados', 'alterar o relatório para proteger o setor',
      'agir com honestidade e transparência'],
    ['Um servidor acessa dados de um vizinho no sistema do órgão por curiosidade.',
      'sigilo e privacidade', 'acessar apenas dados necessários ao trabalho', 'consultar os dados sem finalidade funcional',
      'proteger dados pessoais e usar sistemas só para o serviço'],
    ['Uma servidora percebe que um colega é alvo constante de piadas humilhantes.',
      'assédio moral', 'acolher o colega e comunicar o fato aos canais competentes', 'participar das piadas para se enturmar',
      'promover ambiente de trabalho respeitoso'],
    ['Um gestor quer contratar o próprio filho para cargo de confiança no seu setor.',
      'nepotismo', 'evitar a nomeação de parente para cargo sob sua influência', 'nomear o filho porque ele é de confiança',
      'impedir favorecimento por parentesco'],
    ['Um cidadão pede informações sobre gastos do órgão, sem sigilo legal.',
      'transparência', 'fornecer a informação ou indicar o canal oficial de acesso', 'negar a informação sem justificativa legal',
      'garantir acesso à informação pública'],
    ['Um servidor usa o carro oficial no fim de semana para passeio com a família.',
      'uso indevido de bem público', 'usar veículos oficiais apenas em serviço', 'usar o carro oficial para fins particulares',
      'zelar pelo patrimônio público'],
    ['Uma atendente trata mal um usuário por causa do sotaque dele.',
      'discriminação', 'atender todos com respeito, sem distinções indevidas', 'recusar atendimento por preconceito',
      'respeitar a diversidade e a igualdade'],
    ['Um órgão mantém prédio público sem rampa nem elevador para cadeirantes.',
      'falta de acessibilidade', 'adaptar o prédio para garantir acesso a todas as pessoas', 'manter a barreira porque a obra é cara',
      'assegurar inclusão e autonomia'],
    ['Um servidor imprime centenas de páginas pessoais na impressora do órgão.',
      'desperdício de recurso público', 'usar equipamentos públicos apenas para o trabalho', 'usar material do órgão para fins pessoais',
      'usar recursos públicos com responsabilidade'],
    ['Uma equipe descarta pilhas e baterias no lixo comum do escritório.',
      'descarte ambiental inadequado', 'destinar resíduos perigosos à coleta apropriada', 'misturar baterias ao lixo comum',
      'proteger o meio ambiente no trabalho'],
    ['Um fiscal descobre irregularidade grave e teme represálias se denunciar.',
      'proteção ao denunciante', 'usar canais oficiais de denúncia, que devem proteger o denunciante', 'silenciar para evitar problemas',
      'estimular o controle e a integridade'],
    ['Um servidor recebe ordem manifestamente ilegal de seu superior.',
      'obediência limitada pela legalidade', 'não cumprir ordem ilegal e comunicar o fato', 'cumprir qualquer ordem sem questionar',
      'respeitar a lei acima de ordens indevidas'],
    ['Uma servidora divulga em rede social foto de documento interno sigiloso.',
      'quebra de sigilo funcional', 'não divulgar informações sigilosas do órgão', 'publicar o documento para ganhar seguidores',
      'guardar sigilo das informações do serviço'],
    ['Um gestor distribui tarefas apenas aos servidores de quem gosta.',
      'favorecimento pessoal', 'distribuir tarefas com critérios objetivos e justos', 'privilegiar amigos na distribuição do trabalho',
      'agir com impessoalidade na gestão'],
    ['Um cidadão oferece dinheiro para agilizar a emissão de uma licença.',
      'corrupção ativa e passiva', 'recusar o dinheiro e seguir o trâmite legal', 'aceitar o pagamento e agilizar o processo',
      'não obter vantagem indevida no serviço público'],
    ['Um servidor falta ao trabalho e pede a um colega que registre sua presença.',
      'fraude no controle de frequência', 'registrar apenas a própria presença real', 'registrar presença de quem não compareceu',
      'agir com honestidade nos registros funcionais'],
    ['Uma equipe mantém torneiras vazando e luzes acesas sem necessidade.',
      'desperdício e insustentabilidade', 'corrigir vazamentos e economizar água e energia', 'ignorar o desperdício porque a conta é do órgão',
      'usar recursos públicos e naturais com responsabilidade'],
    ['Um servidor novo é excluído das reuniões por ser de outra região do país.',
      'preconceito regional', 'integrar o colega e respeitar sua origem', 'excluir o colega por causa do sotaque',
      'valorizar a diversidade no ambiente de trabalho'],
    ['Um órgão publica dados de cidadãos sem necessidade em seu site.',
      'exposição indevida de dados pessoais', 'publicar apenas dados necessários e permitidos por lei', 'expor dados pessoais sem finalidade pública',
      'proteger a privacidade dos cidadãos'],
    ['Uma servidora percebe erro em pagamento feito a um fornecedor e avisa a chefia.',
      'zelo pelo erário', 'comunicar o erro para correção e ressarcimento', 'esconder o erro para não gerar trabalho',
      'proteger o dinheiro público'],
    ['Um atendente usa linguagem técnica incompreensível com um idoso.',
      'barreira de comunicação no atendimento', 'explicar com linguagem simples e paciência', 'encerrar o atendimento sem esclarecer as dúvidas',
      'atender com clareza e respeito'],
    ['Um servidor acumula cargos públicos incompatíveis e com horários sobrepostos.',
      'acumulação indevida de cargos', 'verificar a compatibilidade legal e de horários antes de acumular', 'acumular cargos mesmo sem cumprir as jornadas',
      'respeitar as regras constitucionais de acumulação'],
    ['Uma empresa parceira pede lista de telefones de usuários atendidos pelo órgão.',
      'compartilhamento indevido de dados pessoais', 'não compartilhar dados sem base legal e finalidade pública', 'enviar a lista para fins comerciais',
      'proteger dados pessoais sob guarda do Estado'],
  ];
  ethicsCases.forEach(([situation, concept, good, bad, principle], i) => {
    const others = otherIndexes(ethicsCases.length, i).map((j) => ethicsCases[j]);
    add(ET, `Situação: ${situation} O problema ético central dessa situação é:`,
      concept, others.map((o) => o[1]),
      `O problema central é ${concept}.`, 'Intermediária');
    add(ET, `Situação: ${situation} Qual é a conduta mais adequada?`,
      good, others.map((o) => o[2]),
      `A conduta adequada é ${good}.`, 'Intermediária');
    add(ET, `Situação: ${situation} Qual conduta deve ser evitada?`,
      bad, others.map((o) => o[2]),
      `Deve-se evitar ${bad}.`, 'Intermediária');
    add(ET, `Situação: ${situation} Qual valor ou princípio essa situação reforça?`,
      principle, others.map((o) => o[4]),
      `A situação reforça ${principle}.`, 'Avançada');
  });

  // Família: princípios da Administração aplicados (5 princípios × 10 contextos = 50)
  const adminPrinciples = [
    ['legalidade', 'agir somente conforme o que a lei autoriza ou determina'],
    ['impessoalidade', 'tratar todos os cidadãos sem favorecimentos ou perseguições'],
    ['moralidade', 'agir com honestidade, boa-fé e probidade'],
    ['publicidade', 'divulgar os atos administrativos, salvo sigilo previsto em lei'],
    ['eficiência', 'buscar bons resultados com uso racional dos recursos'],
  ];
  const adminContexts = [
    'ao conceder um benefício previsto em programa social',
    'ao atender cidadãos em uma repartição pública',
    'ao analisar um pedido de licença',
    'ao publicar o resultado de um processo seletivo',
    'ao gerir o orçamento de um setor',
    'ao responder a um pedido de informação',
    'ao aplicar uma sanção administrativa',
    'ao organizar a fila de um serviço de saúde',
    'ao contratar um serviço para o órgão',
    'ao avaliar o desempenho de servidores',
  ];
  adminPrinciples.forEach(([principle, action]) => {
    adminContexts.forEach((context) => {
      add(ET,
        `Pelo princípio da ${principle}, ${context}, o agente público deve:`,
        action,
        adminPrinciples.filter((p) => p[0] !== principle).map((p) => p[1]),
        `O princípio da ${principle} exige ${action}.`,
        'Intermediária');
    });
  });

  /* ===================== níveis, validação e retorno ===================== */
  const targets = {
    'Informática': 650,
    'Conhecimentos Gerais': 500,
    'Ética e Cidadania': 300,
  };

  function assignLevels(pool) {
    const groups = {
      'Básica': pool.filter((q) => q.difficulty === 'Básica'),
      'Intermediária': pool.filter((q) => q.difficulty === 'Intermediária'),
      'Avançada': pool.filter((q) => q.difficulty === 'Avançada'),
    };
    const medioQuota = {
      'Básica': Math.round(groups['Básica'].length * 0.7),
      'Intermediária': Math.round(groups['Intermediária'].length * 0.5),
      'Avançada': Math.round(groups['Avançada'].length * 0.2),
    };
    let diff = pool.length / 2
      - (medioQuota['Básica'] + medioQuota['Intermediária'] + medioQuota['Avançada']);
    for (const key of ['Intermediária', 'Básica', 'Avançada']) {
      while (diff !== 0) {
        const next = medioQuota[key] + Math.sign(diff);
        if (next < 0 || next > groups[key].length) break;
        medioQuota[key] = next;
        diff -= Math.sign(diff);
      }
    }
    for (const [difficulty, group] of Object.entries(groups)) {
      const medio = medioQuota[difficulty];
      group.forEach((q, i) => {
        const isMedio = Math.floor(((i + 1) * medio) / group.length)
          > Math.floor((i * medio) / group.length);
        q.level = isMedio ? 'Ensino Médio' : 'Ensino Superior';
      });
    }
  }
  const result = [];
  for (const [subject, target] of Object.entries(targets)) {
    const pool = pools[subject];
    if (pool.length !== target) {
      throw new Error(`${subject}: esperado ${target}, gerado ${pool.length}`);
    }
    assignLevels(pool);
    for (const q of pool) result.push(h.q(q));
  }
  return result;
}
