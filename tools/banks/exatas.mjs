// Banco autoral de Exatas para a Trilha — questões no estilo de concursos,
// geradas por famílias parametrizadas (sem reprodução de questões oficiais).
const NAMES = ['Ana','Bruno','Carla','Diego','Elisa','Felipe','Gabriela','Henrique','Isabela','João','Karina','Lucas','Mariana','Nelson','Olívia','Paulo','Renata','Samuel','Tatiane','Vinícius','Aline','Caio','Daniela','Eduardo','Fernanda','Gustavo','Helena','Igor','Júlia','Kleber'];
const PLACES = ['uma repartição pública','uma secretaria municipal','um órgão estadual','uma autarquia federal','uma escola pública','um posto de atendimento','uma biblioteca pública','um almoxarifado','uma unidade de saúde','um centro administrativo'];
const ITEMS = ['formulários','pastas de processo','kits de material','caixas de arquivo','cartilhas','crachás','envelopes','apostilas','certificados','protocolos'];

export default function build(h) {
  const out = [];
  const fmt = (n, d = 0) => Number(n).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const num = n => Number(n).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
  const money = n => 'R$ ' + fmt(n, 2);
  const pct = n => fmt(n, Number.isInteger(n) ? 0 : 1) + '%';
  const name = (fam, i) => NAMES[(i * 7 + fam * 3) % NAMES.length];
  const place = (fam, i) => PLACES[(i * 3 + fam) % PLACES.length];
  const item = (fam, i) => ITEMS[(i * 5 + fam * 2) % ITEMS.length];
  const levelFor = (fam, i) => ((i + fam) % 2 ? 'Ensino Superior' : 'Ensino Médio');
  const diffFor = i => ['Básica', 'Intermediária', 'Avançada'][i % 3];

  function add(subject, statement, correct, wrongs, explanation, fam, i) {
    const seen = new Set([correct]);
    const w = [];
    for (const x of wrongs) {
      if (!seen.has(x)) { seen.add(x); w.push(x); }
      if (w.length === 4) break;
    }
    if (w.length !== 4) throw new Error('Distratores insuficientes: ' + statement);
    out.push(h.q({ subject, statement, correct, wrongs: w, explanation, level: levelFor(fam, i), difficulty: diffFor(i) }));
  }

  // Questão numérica: formata gabarito/distratores e garante 5 alternativas distintas.
  function addNum(subject, statement, value, wrongValues, explanation, fam, i, format = num) {
    const correct = format(value);
    const seen = new Set([correct]);
    const w = [];
    const step = Math.max(1, Math.abs(value) * 0.08);
    for (let guard = 0; w.length < 4 && guard < 200; guard++) {
      let cand = guard < wrongValues.length
        ? wrongValues[guard]
        : value + (guard % 2 ? 1 : -1) * step * (guard + 1);
      if (!Number.isFinite(cand)) continue;
      if (Number.isInteger(value)) cand = Math.round(cand);
      if (value > 0 && cand <= 0) cand = value + step * (guard + 1);
      const s = format(cand);
      if (!seen.has(s)) { seen.add(s); w.push(s); }
    }
    add(subject, statement, correct, w, explanation, fam, i);
  }

  const M = 'Matemática';
  const L = 'Raciocínio Lógico';
  const N = 30; // questões por família

  // ================= MATEMÁTICA (30 famílias × 30 = 900) =================

  // 1. Porcentagem — desconto
  for (let i = 0; i < N; i++) {
    const base = 55 + i * 15 + (i % 4) * 5;
    const p = [5, 10, 12, 15, 20, 25, 30, 40][i % 8];
    const res = base * (100 - p) / 100;
    const ctx = [
      `Um curso preparatório custa ${money(base)} e está com desconto de ${p}% para pagamento à vista. Qual é o preço final?`,
      `${name(1, i)} comprou um equipamento de ${money(base)} para ${place(1, i)} com desconto de ${p}%. Quanto foi pago?`,
      `O preço de tabela de um lote de ${item(1, i)} é ${money(base)}. Com desconto de ${p}% na licitação, qual é o valor final?`,
    ][i % 3];
    addNum(M, ctx, res, [base * (1 + p / 100), base - p, base * p / 100, base], `O desconto é ${p}% de ${money(base)} = ${money(base * p / 100)}. Preço final: ${money(base)} − ${money(base * p / 100)} = ${money(res)}.`, 1, i, money);
  }

  // 2. Porcentagem — aumento / reajuste
  for (let i = 0; i < N; i++) {
    const base = 1200 + ((i * 53) % 30) * 100;
    const p = [4, 5, 6, 8, 10, 12, 15, 20][i % 8];
    const res = base * (1 + p / 100);
    const ctx = [
      `O salário de ${name(2, i)} é ${money(base)} e terá reajuste de ${p}%. Qual será o novo salário?`,
      `A taxa de inscrição de um concurso era ${money(base / 10)} e aumentou ${p}%. Qual é o novo valor da taxa?`,
      `O orçamento mensal de ${place(2, i)}, de ${money(base)}, foi ampliado em ${p}%. Qual é o novo orçamento?`,
    ][i % 3];
    const shownBase = i % 3 === 1 ? base / 10 : base;
    const shownRes = shownBase * (1 + p / 100);
    addNum(M, ctx, shownRes, [shownBase * (1 - p / 100), shownBase + p, shownBase * p / 100, shownBase * (1 + p / 50)], `O aumento é ${p}% de ${money(shownBase)} = ${money(shownBase * p / 100)}. Novo valor: ${money(shownBase)} + ${money(shownBase * p / 100)} = ${money(shownRes)}.`, 2, i, money);
  }

  // 3. Juros simples
  for (let i = 0; i < N; i++) {
    const cap = 500 + ((i * 41) % 20) * 250;
    const rate = [1, 1.5, 2, 2.5, 3, 4][i % 6];
    const months = [3, 4, 5, 6, 8, 10, 12][i % 7];
    const interest = cap * rate / 100 * months;
    const askAmount = i % 2 === 0;
    const value = askAmount ? cap + interest : interest;
    const statement = askAmount
      ? `${name(3, i)} aplicou ${money(cap)} a juros simples de ${fmt(rate, rate % 1 ? 1 : 0)}% ao mês durante ${months} meses. Qual é o montante ao final da aplicação?`
      : `Um empréstimo de ${money(cap)} foi contratado a juros simples de ${fmt(rate, rate % 1 ? 1 : 0)}% ao mês, por ${months} meses. Quanto será pago somente de juros?`;
    addNum(M, statement, value, [cap + interest / months, cap * (1 + rate / 100), interest * 2, cap - interest], `Juros simples: J = C × i × t = ${money(cap)} × ${fmt(rate, rate % 1 ? 1 : 0)}% × ${months} = ${money(interest)}.${askAmount ? ` Montante: ${money(cap)} + ${money(interest)} = ${money(value)}.` : ''}`, 3, i, money);
  }

  // 4. Juros compostos
  for (let i = 0; i < N; i++) {
    const cap = 900 + i * 350;
    const rate = [5, 10, 20][i % 3];
    const years = 2 + (i % 2);
    const amount = cap * Math.pow(1 + rate / 100, years);
    const simple = cap * (1 + rate / 100 * years);
    addNum(M, `Um capital de ${money(cap)} foi aplicado a juros compostos de ${rate}% ao ano durante ${years} anos. Qual é o montante ao final do período?`,
      amount, [simple, cap * (1 + rate / 100), amount + cap * rate / 100, cap + (amount - cap) / years],
      `Montante: M = C × (1 + i)^t = ${money(cap)} × (1,${rate < 10 ? '0' + rate : rate})^${years} = ${money(amount)}.`, 4, i, money);
  }

  // 5. Regra de três direta
  for (let i = 0; i < N; i++) {
    const a = 3 + (i % 9);
    const unit = 4 + ((i * 7) % 15);
    const b = a + 2 + (i % 7);
    const res = unit * b;
    const ctx = [
      `Em ${place(5, i)}, ${a} servidores atendem ${unit * a} pessoas por dia, mantido o mesmo ritmo. Quantas pessoas ${b} servidores atendem por dia?`,
      `${a} caixas iguais contêm ${unit * a} ${item(5, i)} no total. Quantos ${item(5, i)} há em ${b} caixas iguais?`,
      `Uma impressora imprime ${unit * a} páginas em ${a} minutos. No mesmo ritmo, quantas páginas imprime em ${b} minutos?`,
    ][i % 3];
    addNum(M, ctx, res, [unit * a + b, Math.round(unit * a * a / b), res + unit, res - a], `A relação é diretamente proporcional: cada unidade corresponde a ${unit}. Logo, ${b} × ${unit} = ${res}.`, 5, i);
  }

  // 6. Regra de três inversa
  for (let i = 0; i < N; i++) {
    const workers = 4 + (i % 8);
    const days = 6 + i;
    const total = workers * days;
    const newWorkers = [2, 3, 4, 5, 6, 8, 10, 12].find(w => w !== workers && total % w === 0) || workers * 2;
    const res = total / newWorkers;
    addNum(M, `Uma equipe de ${workers} servidores organiza um arquivo em ${days} dias, trabalhando no mesmo ritmo. Em quantos dias ${newWorkers} servidores fariam o mesmo trabalho?`,
      res, [days * newWorkers / workers, days + Math.abs(newWorkers - workers), total, res + 2],
      `O trabalho total é ${workers} × ${days} = ${total} servidores-dia. Com ${newWorkers} servidores: ${total} ÷ ${newWorkers} = ${res} dias.`, 6, i);
  }

  // 7. Razão e divisão proporcional
  for (let i = 0; i < N; i++) {
    const r1 = 2 + (i % 5);
    const r2 = r1 + 1 + (i % 4);
    const part = 150 + ((i * 31) % 12) * 50;
    const total = part * (r1 + r2);
    const askFirst = i % 2 === 0;
    const value = askFirst ? part * r1 : part * r2;
    addNum(M, `${name(7, i)} e ${name(8, i)} dividirão ${money(total)} na razão de ${r1} para ${r2}, respectivamente. Quanto receberá ${askFirst ? name(7, i) : name(8, i)}?`,
      value, [total / 2, part * (askFirst ? r2 : r1), total - part, part],
      `São ${r1} + ${r2} = ${r1 + r2} partes de ${money(total)} ÷ ${r1 + r2} = ${money(part)}. ${askFirst ? name(7, i) : name(8, i)} recebe ${askFirst ? r1 : r2} × ${money(part)} = ${money(value)}.`, 7, i, money);
  }

  // 8. Frações de uma quantidade
  for (let i = 0; i < N; i++) {
    const den = [3, 4, 5, 6, 8, 10][i % 6];
    const numF = 1 + (i % (den - 1));
    const unit = 20 + ((i * 13) % 16) * 10;
    const totalQ = den * unit;
    const used = numF * unit;
    const askRemaining = i % 2 === 0;
    const value = askRemaining ? totalQ - used : used;
    const gcd8 = (x, y) => y ? gcd8(y, x % y) : x;
    const g8 = gcd8(numF, den);
    addNum(M, `De ${totalQ} ${item(8, i)} recebidos por ${place(8, i)}, foram utilizados ${numF / g8}/${den / g8}. ${askRemaining ? 'Quantos restaram?' : 'Quantos foram utilizados?'}`,
      value, [askRemaining ? used : totalQ - used, totalQ / den, totalQ - numF, value + unit],
      `${numF / g8}/${den / g8} de ${totalQ} = ${totalQ} ÷ ${den / g8} × ${numF / g8} = ${used} utilizados.${askRemaining ? ` Restam ${totalQ} − ${used} = ${value}.` : ''}`, 8, i);
  }

  // 9. Equação do 1º grau
  for (let i = 0; i < N; i++) {
    const a = 2 + (i % 9);
    const x = 3 + ((i * 7) % 25);
    const b = 1 + ((i * 11) % 40);
    const c = a * x + b;
    const ctx = [
      `Resolva a equação ${a}x + ${b} = ${c}. Qual é o valor de x?`,
      `${name(9, i)} comprou ${a} apostilas iguais e um caderno de ${money(b)}, pagando ${money(c)} no total. Quanto custou cada apostila?`,
      `Um número multiplicado por ${a} e somado a ${b} resulta em ${c}. Qual é esse número?`,
    ][i % 3];
    const format = i % 3 === 1 ? money : num;
    addNum(M, ctx, x, [x + b, Math.round((c + b) / a), x - 1, c - b], `${a}x = ${c} − ${b} = ${c - b}; x = ${c - b} ÷ ${a} = ${x}.`, 9, i, format);
  }

  // 10. Equação do 2º grau
  for (let i = 0; i < N; i++) {
    const r1 = 1 + (i % 6);
    const r2 = r1 + 2 + Math.floor(i / 6);
    const s = r1 + r2, p = r1 * r2;
    const ask = i % 3;
    const value = ask === 0 ? r2 : ask === 1 ? s : p;
    const question = ask === 0 ? 'Qual é a maior raiz da equação?' : ask === 1 ? 'Qual é a soma das raízes?' : 'Qual é o produto das raízes?';
    addNum(M, `Considere a equação x² − ${s}x + ${p} = 0. ${question}`,
      value, [r1, s + p, Math.abs(r2 - r1), value + 2],
      `Fatorando: (x − ${r1})(x − ${r2}) = 0, raízes ${r1} e ${r2}. ${ask === 0 ? `A maior é ${r2}.` : ask === 1 ? `Soma: ${r1} + ${r2} = ${s}.` : `Produto: ${r1} × ${r2} = ${p}.`}`, 10, i);
  }

  // 11. Sistemas (soma e diferença)
  for (let i = 0; i < N; i++) {
    const small = 12 + ((i * 17) % 40);
    const diff = 4 + ((i * 9) % 30);
    const big = small + diff;
    const sum = small + big;
    const askBig = i % 2 === 0;
    const value = askBig ? big : small;
    const ctx = [
      `A soma de dois números é ${sum} e a diferença entre eles é ${diff}. Qual é o ${askBig ? 'maior' : 'menor'} deles?`,
      `Dois lotes de ${item(11, i)} somam ${sum} unidades, e um lote tem ${diff} unidades a mais que o outro. Quantas unidades tem o lote ${askBig ? 'maior' : 'menor'}?`,
      `${name(11, i)} e ${name(12, i)} fizeram juntos ${sum} atendimentos em um dia, sendo que um deles fez ${diff} atendimentos a mais que o outro. Quantos atendimentos fez quem atendeu ${askBig ? 'mais' : 'menos'}?`,
    ][i % 3];
    addNum(M, ctx, value, [askBig ? small : big, sum / 2, value + diff, Math.abs(sum - diff)], `Somando as equações: 2 × maior = ${sum} + ${diff} = ${sum + diff}, maior = ${big}; menor = ${sum} − ${big} = ${small}.`, 11, i);
  }

  // 12. Função afim
  for (let i = 0; i < N; i++) {
    const a = 2 + (i % 8);
    const b = 3 + ((i * 7) % 25);
    const x = 2 + ((i * 5) % 18);
    const y = a * x + b;
    const askInverse = i % 2 === 1;
    const statement = askInverse
      ? `Uma corrida de aplicativo custa uma taxa fixa de ${money(b)} mais ${money(a)} por quilômetro. Se ${name(12, i)} pagou ${money(y)}, quantos quilômetros foram percorridos?`
      : `O custo de produção de ${item(12, i)} é dado por C(x) = ${a}x + ${b}, em reais, para x unidades. Qual é o custo de ${x} unidades?`;
    addNum(M, statement, askInverse ? x : y, [askInverse ? x + b : a * x, askInverse ? y - b : y + a, askInverse ? Math.round(y / a) : b * x, (askInverse ? x : y) + 2],
      askInverse ? `${y} = ${a}x + ${b} ⇒ ${a}x = ${y - b} ⇒ x = ${x} km.` : `C(${x}) = ${a} × ${x} + ${b} = ${y} reais.`,
      12, i, askInverse ? num : money);
  }

  // 13. Função quadrática (vértice / valor)
  for (let i = 0; i < N; i++) {
    const xv = 2 + (i % 9);
    const a = 1 + (i % 3);
    const b = -2 * a * xv;
    const c = 5 + ((i * 13) % 40);
    const askVertex = i % 2 === 0;
    const x = 1 + ((i * 7) % 12);
    const value = askVertex ? xv : a * x * x + b * x + c;
    const expr = `${a === 1 ? '' : a}x² ${b < 0 ? '− ' + Math.abs(b) : '+ ' + b}x + ${c}`;
    addNum(M, askVertex
      ? `A função f(x) = ${expr} atinge seu valor mínimo no ponto de abscissa x igual a quanto?`
      : `Dada a função f(x) = ${expr}, qual é o valor de f(${x})?`,
      value, [askVertex ? -xv : value + a, askVertex ? Math.abs(b) : c, value + 2, askVertex ? xv + a : value - b],
      askVertex ? `A abscissa do vértice é x = −b/(2a) = ${-b}/(2 × ${a}) = ${xv}.` : `f(${x}) = ${a} × ${x}² ${b < 0 ? '− ' + Math.abs(b) : '+ ' + b} × ${x} + ${c} = ${value}.`,
      13, i);
  }

  // 14. Retângulo — área e perímetro
  for (let i = 0; i < N; i++) {
    const w = 4 + ((i * 7) % 22);
    const l = w + 3 + (i % 12);
    const askArea = i % 2 === 0;
    const value = askArea ? w * l : 2 * (w + l);
    addNum(M, `Um salão retangular de ${place(14, i)} mede ${l} m de comprimento por ${w} m de largura. Qual é ${askArea ? 'a área do salão, em m²' : 'o perímetro do salão, em metros'}?`,
      value, [askArea ? 2 * (w + l) : w * l, w + l, value + w, askArea ? l * l : 2 * l + w],
      askArea ? `Área = comprimento × largura = ${l} × ${w} = ${value} m².` : `Perímetro = 2 × (${l} + ${w}) = ${value} m.`,
      14, i, n => fmt(n) + (askArea ? ' m²' : ' m'));
  }

  // 15. Pitágoras
  for (let i = 0; i < N; i++) {
    const triples = [];
    for (let m = 3; m <= 9; m++) for (let n = 1; n < m; n++) for (const k of [1, 2]) {
      const x = (m * m - n * n) * k, y = 2 * m * n * k, z = (m * m + n * n) * k;
      if (!triples.some(([p, q]) => (p === x && q === y) || (p === y && q === x))) triples.push([x, y, z]);
    }
    triples.sort((u, v) => u[2] - v[2]);
    const [a, b, c] = triples[i];
    const askHyp = i % 3 !== 2;
    const value = askHyp ? c : a;
    addNum(M, askHyp
      ? `Uma escada está apoiada em uma parede: sua base fica a ${a} m da parede e ela toca a parede a ${b} m de altura. Qual é o comprimento da escada, em metros?`
      : `Um triângulo retângulo tem hipotenusa de ${c} cm e um cateto de ${b} cm. Qual é a medida do outro cateto, em centímetros?`,
      value, [a + b, Math.abs(b - a), value + 2, askHyp ? b : c],
      askHyp ? `Pelo teorema de Pitágoras: h² = ${a}² + ${b}² = ${a * a + b * b}, logo h = ${c} m.` : `Pelo teorema de Pitágoras: cateto² = ${c}² − ${b}² = ${c * c - b * b}, logo o cateto mede ${a} cm.`,
      15, i, n => fmt(n) + (askHyp ? ' m' : ' cm'));
  }

  // 16. Círculo (π = 3,14)
  for (let i = 0; i < N; i++) {
    const r = 2 + i;
    const askArea = i % 2 === 0;
    const value = askArea ? 3.14 * r * r : 2 * 3.14 * r;
    addNum(M, `Uma praça circular tem raio de ${r} m. Considerando π = 3,14, qual é ${askArea ? 'a área da praça, em m²' : 'o comprimento da circunferência da praça, em metros'}?`,
      value, [askArea ? 2 * 3.14 * r : 3.14 * r * r, 3.14 * r, value * 2, value / 2],
      askArea ? `Área = π × r² = 3,14 × ${r}² = ${fmt(value, 2)} m².` : `Comprimento = 2 × π × r = 2 × 3,14 × ${r} = ${fmt(value, 2)} m.`,
      16, i, n => fmt(n, 2) + (askArea ? ' m²' : ' m'));
  }

  // 17. Trapézio / paralelogramo
  for (let i = 0; i < N; i++) {
    const isTrap = i % 2 === 0;
    const B = 10 + i;
    const b = 4 + ((i * 5) % 8);
    const hgt = 3 + ((i * 3) % 10);
    const value = isTrap ? (B + b) * hgt / 2 : B * hgt;
    addNum(M, isTrap
      ? `Um terreno tem a forma de um trapézio com bases de ${B} m e ${b} m e altura de ${hgt} m. Qual é a área do terreno, em m²?`
      : `Um canteiro em forma de paralelogramo tem base de ${B} m e altura de ${hgt} m. Qual é a área do canteiro, em m²?`,
      value, [B * hgt, (B + b) * hgt, value + B, Math.abs(B - b) * hgt],
      isTrap ? `Área do trapézio = (base maior + base menor) × altura ÷ 2 = (${B} + ${b}) × ${hgt} ÷ 2 = ${num(value)} m².` : `Área do paralelogramo = base × altura = ${B} × ${hgt} = ${value} m².`,
      17, i, n => num(n) + ' m²');
  }

  // 18. Volume — caixa e cilindro
  for (let i = 0; i < N; i++) {
    const isBox = i % 2 === 0;
    const a = 2 + Math.floor(i / 2);
    const b = 3 + ((i * 5) % 8);
    const c = 2 + ((i * 7) % 7);
    const value = isBox ? a * b * c : 3.14 * a * a * c;
    addNum(M, isBox
      ? `Uma caixa de arquivo mede ${a} dm de comprimento, ${b} dm de largura e ${c} dm de altura. Qual é o volume da caixa, em dm³?`
      : `Um reservatório cilíndrico tem raio da base de ${a} m e altura de ${c} m. Considerando π = 3,14, qual é o volume do reservatório, em m³?`,
      value, [isBox ? a * b + c : 3.14 * a * c, value * 2, value / 2, isBox ? 2 * (a * b + a * c + b * c) : 2 * 3.14 * a * c],
      isBox ? `Volume = comprimento × largura × altura = ${a} × ${b} × ${c} = ${value} dm³.` : `Volume = π × r² × h = 3,14 × ${a}² × ${c} = ${fmt(value, 2)} m³.`,
      18, i, n => num(n) + (isBox ? ' dm³' : ' m³'));
  }

  // 19. Probabilidade
  for (let i = 0; i < N; i++) {
    const fav = 2 + ((i * 7) % 12);
    const other = 3 + ((i * 11) % 14);
    const total = fav + other;
    const value = Math.round(fav / total * 1000) / 10;
    const ctx = [
      `Em uma urna há ${fav} bolas azuis e ${other} bolas vermelhas. Retirando uma bola ao acaso, qual é a probabilidade de ela ser azul?`,
      `De ${total} processos em uma pilha, ${fav} são urgentes. Escolhendo um processo ao acaso, qual é a probabilidade de ele ser urgente?`,
      `Em um sorteio com ${total} bilhetes numerados, ${fav} bilhetes são premiados. Qual é a probabilidade de um bilhete sorteado ser premiado?`,
    ][i % 3];
    addNum(M, ctx, value, [Math.round(other / total * 1000) / 10, Math.min(95, Math.round(fav / other * 1000) / 10), value + 10, Math.max(1, value - 10)],
      `Probabilidade = casos favoráveis ÷ casos possíveis = ${fav}/${total} ≈ ${fmt(value, 1)}%.`, 19, i, n => fmt(n, 1) + '%');
  }

  // 20. Média aritmética
  for (let i = 0; i < N; i++) {
    const avg = 50 + ((i * 13) % 35);
    const d1 = 3 + (i % 9), d2 = 2 + ((i * 3) % 8);
    const values = [avg - d1, avg + d2, avg - d2, avg + d1, avg];
    const shown = [values[2], values[0], values[4], values[1], values[3]];
    addNum(M, `${name(20, i)} obteve as notas ${shown.join(', ')} em cinco avaliações. Qual é a média aritmética das notas?`,
      avg, [avg + d1, avg - d2, Math.round((avg * 5 + d1) / 5), avg + 5],
      `Soma das notas: ${shown.join(' + ')} = ${avg * 5}. Média = ${avg * 5} ÷ 5 = ${avg}.`, 20, i);
  }

  // 21. Mediana e moda
  for (let i = 0; i < N; i++) {
    const base = 8 + ((i * 11) % 30);
    if (i % 2 === 0) {
      const sorted = [base, base + 3, base + 7, base + 12, base + 18, base + 25, base + 33];
      const shown = [sorted[3], sorted[0], sorted[6], sorted[2], sorted[5], sorted[1], sorted[4]];
      addNum(M, `Os tempos de espera, em minutos, de sete pessoas em ${place(21, i)} foram: ${shown.join(', ')}. Qual é a mediana desses tempos?`,
        sorted[3], [sorted[2], sorted[4], Math.round(sorted.reduce((s, v) => s + v, 0) / 7), sorted[6]],
        `Ordenando: ${sorted.join(', ')}. O valor central (4º) é ${sorted[3]}, a mediana.`, 21, i, n => fmt(n) + ' min');
    } else {
      const mode = base + 5;
      const shown = [base, mode, base + 9, mode, base + 2, mode, base + 14, base + 7];
      addNum(M, `Em uma pesquisa, as idades de oito servidores são: ${shown.join(', ')} anos. Qual é a moda dessas idades?`,
        mode, [base, base + 9, Math.round(shown.reduce((s, v) => s + v, 0) / shown.length), base + 14],
        `O valor que mais se repete é ${mode} (aparece 3 vezes), portanto a moda é ${mode}.`, 21, i, n => fmt(n) + ' anos');
    }
  }

  // 22. Conjuntos
  for (let i = 0; i < N; i++) {
    const onlyA = 10 + ((i * 7) % 25);
    const onlyB = 8 + ((i * 11) % 22);
    const both = 3 + ((i * 5) % 14);
    const neither = 2 + ((i * 3) % 10);
    const total = onlyA + onlyB + both + neither;
    const ask = i % 3;
    const value = ask === 0 ? onlyA + onlyB + both : ask === 1 ? onlyA : onlyB + both;
    const question = ask === 0
      ? 'Quantos servidores falam pelo menos um dos dois idiomas?'
      : ask === 1 ? 'Quantos servidores falam apenas inglês?' : 'Quantos servidores falam espanhol?';
    addNum(M, `Em ${place(22, i)}, com ${total} servidores, ${onlyA + both} falam inglês, ${onlyB + both} falam espanhol e ${both} falam os dois idiomas. ${question}`,
      value, [onlyA + onlyB, total, both, value + neither],
      `Só inglês: ${onlyA + both} − ${both} = ${onlyA}; só espanhol: ${onlyB + both} − ${both} = ${onlyB}; os dois: ${both}. ${ask === 0 ? `Pelo menos um: ${onlyA} + ${onlyB} + ${both} = ${value}.` : ask === 1 ? `Apenas inglês: ${onlyA}.` : `Espanhol: ${onlyB} + ${both} = ${value}.`}`,
      22, i);
  }

  // 23. MMC
  for (let i = 0; i < N; i++) {
    const a = 4 + i;
    const b = a + 2 + (i % 5);
    const gcd = (x, y) => y ? gcd(y, x % y) : x;
    const lcm = a * b / gcd(a, b);
    addNum(M, `Dois ônibus partem juntos de um terminal: um a cada ${a} minutos e outro a cada ${b} minutos. Depois de quantos minutos eles partirão juntos novamente?`,
      lcm, [a * b, a + b, lcm + a, Math.max(a, b)],
      `É o MMC de ${a} e ${b}: MMC(${a}, ${b}) = ${lcm}. Logo, partirão juntos após ${lcm} minutos.`, 23, i, n => fmt(n) + ' min');
  }

  // 24. MDC
  for (let i = 0; i < N; i++) {
    const g = 4 + ((i * 7) % 16);
    const m1 = 3 + (i % 6);
    const m2 = m1 + 2 + (i % 5);
    const a = g * m1, b = g * m2;
    const gcd = (x, y) => y ? gcd(y, x % y) : x;
    const d = gcd(a, b);
    addNum(M, `${name(24, i)} precisa dividir ${a} ${item(24, i)} e ${b} envelopes no maior número possível de pacotes iguais, sem sobrar nada e com os dois tipos em cada pacote. Quantos itens haverá em cada pacote, somando os dois tipos?`,
      (a + b) / d, [d, a + b, g * 2, (a + b) / d + d],
      `O número de pacotes é MDC(${a}, ${b}) = ${d}. Cada pacote terá ${a} ÷ ${d} = ${a / d} de um tipo e ${b} ÷ ${d} = ${b / d} do outro, totalizando ${(a + b) / d} itens.`, 24, i);
  }

  // 25. Progressão aritmética
  for (let i = 0; i < N; i++) {
    const a1 = 3 + ((i * 7) % 20);
    const r = 2 + (i % 8);
    const n = 8 + ((i * 5) % 15);
    const an = a1 + (n - 1) * r;
    const askSum = i % 2 === 1;
    const value = askSum ? n * (a1 + an) / 2 : an;
    addNum(M, askSum
      ? `Um servidor guardará dinheiro seguindo uma progressão aritmética: ${money(a1 * 10)} no primeiro mês, aumentando ${money(r * 10)} a cada mês, durante ${n} meses. Quanto ele guardará no total?`
      : `Em uma progressão aritmética de primeiro termo ${a1} e razão ${r}, qual é o ${n}º termo?`,
      askSum ? value * 10 : value,
      askSum ? [an * 10, value * 10 + r * 10, n * a1 * 10, value * 5] : [a1 + n * r, an - r, a1 * r + n, an + r],
      askSum
        ? `Último termo: ${a1 * 10} + ${n - 1} × ${r * 10} = ${an * 10}. Soma = ${n} × (${a1 * 10} + ${an * 10}) ÷ 2 = ${money(value * 10)}.`
        : `a${n} = a1 + (n − 1) × r = ${a1} + ${n - 1} × ${r} = ${an}.`,
      25, i, askSum ? money : num);
  }

  // 26. Progressão geométrica
  for (let i = 0; i < N; i++) {
    const a1 = 2 + i;
    const q = [2, 3][i % 2];
    const n = q === 2 ? 6 + (i % 6) : 4 + (i % 4);
    const an = a1 * Math.pow(q, n - 1);
    addNum(M, `Uma cultura de bactérias começa com ${a1} mil indivíduos e ${q === 2 ? 'dobra' : 'triplica'} a cada hora. Quantos milhares de indivíduos haverá após ${n - 1} horas?`,
      an, [a1 * q * (n - 1), an / q, an + a1, a1 + q * (n - 1)],
      `É uma PG de razão ${q}: após ${n - 1} horas, ${a1} × ${q}^${n - 1} = ${an} mil indivíduos.`, 26, i, v => fmt(v) + ' mil');
  }

  // 27. Análise combinatória
  for (let i = 0; i < N; i++) {
    const n = 6 + ((i * 7) % 10);
    const k = 2 + (i % 2);
    const comb = k === 2 ? n * (n - 1) / 2 : n * (n - 1) * (n - 2) / 6;
    const ctx = [
      `De quantas maneiras distintas uma comissão de ${k} pessoas pode ser formada a partir de um grupo de ${n} servidores?`,
      `Em um campeonato com ${n} equipes, cada equipe joga uma única vez contra cada outra. Quantos jogos serão realizados?`,
      `${name(27, i)} precisa escolher ${k} disciplinas entre ${n} disponíveis, sem importar a ordem. De quantas maneiras pode fazer essa escolha?`,
    ][i % 3];
    const kk = i % 3 === 1 ? 2 : k;
    const value = kk === 2 ? n * (n - 1) / 2 : comb;
    addNum(M, ctx, value, [n * kk, value + n, Math.pow(n, kk), value - kk],
      `Combinação de ${n} elementos tomados ${kk} a ${kk}: C(${n}, ${kk}) = ${value}.`, 27, i);
  }

  // 28. Conversão de unidades
  for (let i = 0; i < N; i++) {
    const kind = i % 4;
    const v = 3 + i;
    const table = [
      { statement: `Um trajeto de ${fmt(v / 2, 1)} km corresponde a quantos metros?`, value: v * 500, unit: ' m', expl: `${fmt(v / 2, 1)} km × 1.000 = ${fmt(v * 500)} m.` },
      { statement: `Um reservatório com ${v} litros de água contém quantos mililitros?`, value: v * 1000, unit: ' mL', expl: `${v} L × 1.000 = ${fmt(v * 1000)} mL.` },
      { statement: `Uma caixa de documentos pesa ${fmt(v / 4, 2)} kg. Qual é esse peso em gramas?`, value: v * 250, unit: ' g', expl: `${fmt(v / 4, 2)} kg × 1.000 = ${fmt(v * 250)} g.` },
      { statement: `Um atendimento durou ${v} horas e meia. Quantos minutos durou o atendimento?`, value: v * 60 + 30, unit: ' min', expl: `${v} h = ${v * 60} min; somando 30 min, são ${v * 60 + 30} min.` },
    ][kind];
    addNum(M, table.statement, table.value, [table.value / 10, table.value * 10, table.value + 100, table.value / 2],
      table.expl, 28, i, n => fmt(n) + table.unit);
  }

  // 29. Velocidade, tempo e distância
  for (let i = 0; i < N; i++) {
    const speed = 25 + i * 3;
    const hours = 2 + (i % 6);
    const dist = speed * hours;
    const ask = i % 3;
    const value = ask === 0 ? dist : ask === 1 ? hours : speed;
    const statement = ask === 0
      ? `Um veículo de ${place(29, i)} viaja a ${speed} km/h durante ${hours} horas. Quantos quilômetros ele percorre?`
      : ask === 1
        ? `Um ônibus percorre ${dist} km a uma velocidade média de ${speed} km/h. Quantas horas dura a viagem?`
        : `${name(29, i)} percorreu ${dist} km em ${hours} horas de viagem. Qual foi a velocidade média, em km/h?`;
    const unit = ask === 0 ? ' km' : ask === 1 ? ' h' : ' km/h';
    addNum(M, statement, value, [value + speed, Math.abs(dist - speed), value * 2, Math.max(1, value - hours)],
      ask === 0 ? `Distância = velocidade × tempo = ${speed} × ${hours} = ${dist} km.`
        : ask === 1 ? `Tempo = distância ÷ velocidade = ${dist} ÷ ${speed} = ${hours} h.`
        : `Velocidade média = distância ÷ tempo = ${dist} ÷ ${hours} = ${speed} km/h.`,
      29, i, n => fmt(n) + unit);
  }

  // 30. Trabalho conjunto / torneiras
  for (let i = 0; i < N; i++) {
    const pairs = [[3, 6], [4, 4], [4, 12], [6, 6], [6, 12], [8, 8], [5, 20], [10, 10], [12, 12], [3, 3], [4, 6], [6, 3], [8, 24], [9, 18], [5, 5]];
    const [a, b] = pairs[i % pairs.length];
    const together = a * b / (a + b);
    const ctx = [
      `Uma torneira enche um tanque em ${a} horas e outra, sozinha, enche o mesmo tanque em ${b} horas. Em quanto tempo as duas juntas enchem o tanque?`,
      `${name(30, i)} organiza um arquivo em ${a} horas trabalhando sozinho; ${name(31, i)} faz o mesmo serviço em ${b} horas. Trabalhando juntos, em quanto tempo terminam?`,
    ][i % 2];
    addNum(M, ctx, together, [(a + b) / 2, Math.min(a, b), together + 1, a + b],
      `Juntos, fazem 1/${a} + 1/${b} do trabalho por hora. Tempo = (${a} × ${b}) ÷ (${a} + ${b}) = ${num(together)} horas.`,
      30, i, n => num(n) + ' h');
  }

  // ============ RACIOCÍNIO LÓGICO (20 famílias × 30 = 600) ============

  // 31. Sequência aritmética
  for (let i = 0; i < N; i++) {
    const a1 = 2 + ((i * 11) % 40);
    const r = 3 + ((i * 7) % 15);
    const seq = [0, 1, 2, 3, 4].map(k => a1 + k * r);
    const next = a1 + 5 * r;
    addNum(L, `Observe a sequência numérica: ${seq.join(', ')}, ... Qual é o próximo termo?`,
      next, [next + r, seq[4] + r - 1, next - 1, seq[4] * 2],
      `A sequência aumenta ${r} a cada termo: ${seq[4]} + ${r} = ${next}.`, 31, i);
  }

  // 32. Sequência geométrica
  for (let i = 0; i < N; i++) {
    const a1 = 2 + i;
    const q = [2, 3][i % 2];
    const seq = [0, 1, 2, 3].map(k => a1 * Math.pow(q, k));
    const next = a1 * Math.pow(q, 4);
    addNum(L, `Na sequência ${seq.join(', ')}, ..., cada termo é obtido do anterior por uma mesma operação. Qual é o próximo termo?`,
      next, [seq[3] + q, next - a1, seq[3] * (q + 1), next + seq[3]],
      `Cada termo é multiplicado por ${q}: ${seq[3]} × ${q} = ${next}.`, 32, i);
  }

  // 33. Sequência alternada (+a, −b)
  for (let i = 0; i < N; i++) {
    const a1 = 20 + ((i * 13) % 50);
    const up = 5 + ((i * 7) % 12);
    const down = 2 + ((i * 3) % 6);
    const seq = [a1, a1 + up, a1 + up - down, a1 + 2 * up - down, a1 + 2 * up - 2 * down];
    const next = seq[4] + up;
    addNum(L, `Considere a sequência: ${seq.join(', ')}, ... Mantido o padrão, qual é o próximo número?`,
      next, [seq[4] - down, seq[4] + up - down, next + down, seq[4] + 2 * up],
      `O padrão alterna +${up} e −${down}. Depois de ${seq[4]}, soma-se ${up}: ${next}.`, 33, i);
  }

  // 34. Quadrados / cubos com ajuste
  for (let i = 0; i < N; i++) {
    const start = 2 + (i % 7);
    const k = (i * 5) % 9;
    const seq = [0, 1, 2, 3].map(t => Math.pow(start + t, 2) + k);
    const next = Math.pow(start + 4, 2) + k;
    addNum(L, `Observe a sequência: ${seq.join(', ')}, ... Qual número completa a sequência?`,
      next, [seq[3] + (seq[3] - seq[2]), next - 1, Math.pow(start + 5, 2) + k, next + k + 2],
      `Os termos são quadrados perfeitos${k ? ` acrescidos de ${k}` : ''}: ${start}²${k ? ' + ' + k : ''}, ${start + 1}²${k ? ' + ' + k : ''}, ... O próximo é ${start + 4}²${k ? ' + ' + k : ''} = ${next}.`, 34, i);
  }

  // 35. Sequência de letras
  for (let i = 0; i < N; i++) {
    const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const start = i % 10;
    const step = 2 + (i % 3);
    const seq = [0, 1, 2, 3].map(t => alpha[start + t * step]);
    const next = alpha[start + 4 * step];
    const nextIdx = start + 4 * step;
    const wrongs = [1, -1, 2, -2, 3, -3, 4]
      .map(off => alpha[((nextIdx + off) % 26 + 26) % 26])
      .filter((v, idx, arr) => v !== next && arr.indexOf(v) === idx)
      .slice(0, 4);
    add(L, `Na sequência de letras ${seq.join(', ')}, ..., mantido o padrão de avanço no alfabeto, qual é a próxima letra?`,
      next, wrongs.slice(0, 4),
      `As letras avançam de ${step} em ${step} posições no alfabeto. Depois de ${seq[3]}, vem ${next}.`, 35, i);
  }

  // 36. Negação de conjunção/disjunção (De Morgan)
  const props = [
    ['o edital foi publicado', 'as inscrições estão abertas'],
    ['o candidato estudou', 'o candidato descansou'],
    ['a prova é no domingo', 'o local é a escola central'],
    ['o servidor chegou cedo', 'o sistema está funcionando'],
    ['a taxa foi paga', 'o documento foi enviado'],
    ['o ônibus passou', 'a rua está livre'],
    ['o relatório foi assinado', 'o relatório foi arquivado'],
    ['a reunião é hoje', 'a pauta foi divulgada'],
    ['o computador ligou', 'a impressora tem papel'],
    ['a fila está pequena', 'o atendimento é rápido'],
    ['o prazo foi prorrogado', 'o edital foi retificado'],
    ['a sala está reservada', 'o projetor funciona'],
    ['o candidato trouxe documento', 'o candidato assinou a lista'],
    ['a verba foi liberada', 'a obra começou'],
    ['o resultado saiu', 'o recurso foi aceito'],
  ];
  for (let i = 0; i < N; i++) {
    const [p, q] = props[i % props.length];
    const round = Math.floor(i / props.length);
    const isAnd = i % 2 === 0;
    const cap = s => s[0].toUpperCase() + s.slice(1);
    const statement = `A negação lógica da proposição "${cap(p)} ${isAnd ? 'e' : 'ou'} ${q}" é:`;
    const correctClear = isAnd
      ? `Não é verdade que ${p}, ou não é verdade que ${q}.`
      : `Não é verdade que ${p}, e não é verdade que ${q}.`;
    const wrongs = [
      isAnd ? `Não é verdade que ${p}, e não é verdade que ${q}.` : `Não é verdade que ${p}, ou não é verdade que ${q}.`,
      `${cap(p)} ${isAnd ? 'ou' : 'e'} ${q}.`,
      `Não é verdade que ${p}, ${isAnd ? 'e' : 'ou'} ${q}.`,
      `${cap(p)}, ${isAnd ? 'e' : 'ou'} não é verdade que ${q}.`,
    ];
    add(L, statement, correctClear, wrongs,
      isAnd
        ? 'Pelas leis de De Morgan, a negação de "p e q" é "não p ou não q".'
        : 'Pelas leis de De Morgan, a negação de "p ou q" é "não p e não q".',
      36, i);
  }

  // 37. Contrapositiva da implicação
  const implications = [
    ['o candidato for aprovado', 'ele será nomeado'],
    ['chover amanhã', 'a prova ao ar livre será adiada'],
    ['o servidor cumprir o estágio probatório', 'ele terá estabilidade'],
    ['a inscrição for confirmada', 'o candidato receberá o cartão de prova'],
    ['o documento estiver assinado', 'o processo seguirá para análise'],
    ['a taxa for paga no prazo', 'a inscrição será validada'],
    ['o ônibus atrasar', 'chegarei atrasado ao trabalho'],
    ['o edital for retificado', 'o prazo será reaberto'],
    ['a equipe concluir o relatório', 'o chefe assinará o documento'],
    ['o sistema sair do ar', 'o atendimento será suspenso'],
  ];
  for (let i = 0; i < N; i++) {
    const [p, q] = implications[i % implications.length];
    const round = Math.floor(i / implications.length);
    const cap = s => s[0].toUpperCase() + s.slice(1);
    const statement = round === 0
      ? `A proposição "Se ${p}, então ${q}" é logicamente equivalente a:`
      : round === 1
        ? `Considere a afirmação: "Se ${p}, então ${q}." Uma afirmação equivalente a ela é:`
        : `Em lógica proposicional, "Se ${p}, então ${q}" equivale a qual das alternativas?`;
    const correct = `Se não é verdade que ${q}, então não é verdade que ${p}.`;
    const wrongs = [
      `Se ${q}, então ${p}.`,
      `Se não é verdade que ${p}, então não é verdade que ${q}.`,
      `${cap(p)} e ${q}.`,
      `Se ${p}, então não é verdade que ${q}.`,
    ];
    add(L, statement, correct, wrongs,
      'Uma implicação "se p, então q" equivale à sua contrapositiva: "se não q, então não p".', 37, i);
  }

  // 38. Valor-verdade de proposições compostas
  for (let i = 0; i < N; i++) {
    const p = i % 2 === 0;
    const q = Math.floor(i / 2) % 2 === 0;
    const op = ['∧', '∨', '→', '↔'][i % 4];
    const names = { '∧': 'p ∧ q (p e q)', '∨': 'p ∨ q (p ou q)', '→': 'p → q (se p, então q)', '↔': 'p ↔ q (p se, e somente se, q)' };
    const result = op === '∧' ? (p && q) : op === '∨' ? (p || q) : op === '→' ? (!p || q) : (p === q);
    const round = Math.floor(i / 8);
    const statement = `Em uma análise de lógica feita por ${name(38, i)} em ${place(38, i)}, sabe-se que a proposição p é ${p ? 'verdadeira' : 'falsa'} e a proposição q é ${q ? 'verdadeira' : 'falsa'}. O valor lógico de ${names[op]} é:`;
    const correct = result ? 'Verdadeiro.' : 'Falso.';
    const wrongs = [
      result ? 'Falso.' : 'Verdadeiro.',
      'Não é possível determinar com essas informações.',
      p ? 'Verdadeiro somente se q mudar de valor.' : 'Falso somente se p mudar de valor.',
      'Depende do conteúdo das proposições p e q.',
    ];
    const expl = {
      '∧': `A conjunção só é verdadeira quando p e q são ambas verdadeiras. Aqui p é ${p ? 'V' : 'F'} e q é ${q ? 'V' : 'F'}, logo o resultado é ${result ? 'verdadeiro' : 'falso'}.`,
      '∨': `A disjunção só é falsa quando p e q são ambas falsas. Aqui p é ${p ? 'V' : 'F'} e q é ${q ? 'V' : 'F'}, logo o resultado é ${result ? 'verdadeiro' : 'falso'}.`,
      '→': `A implicação só é falsa quando p é verdadeira e q é falsa. Aqui p é ${p ? 'V' : 'F'} e q é ${q ? 'V' : 'F'}, logo o resultado é ${result ? 'verdadeiro' : 'falso'}.`,
      '↔': `O bicondicional é verdadeiro quando p e q têm o mesmo valor lógico. Aqui p é ${p ? 'V' : 'F'} e q é ${q ? 'V' : 'F'}, logo o resultado é ${result ? 'verdadeiro' : 'falso'}.`,
    }[op];
    add(L, statement, correct, wrongs, expl, 38, i);
  }

  // 39. Negação de quantificadores
  const groups = [
    ['candidatos', 'chegaram no horário', 'chegou no horário'], ['servidores', 'assinaram a lista', 'assinou a lista'],
    ['alunos', 'entregaram a prova', 'entregou a prova'], ['documentos', 'foram arquivados', 'foi arquivado'],
    ['inscritos', 'pagaram a taxa', 'pagou a taxa'], ['funcionários', 'usam crachá', 'usa crachá'],
    ['processos', 'foram analisados', 'foi analisado'], ['visitantes', 'apresentaram documento', 'apresentou documento'],
    ['professores', 'compareceram à reunião', 'compareceu à reunião'], ['atendentes', 'concluíram o treinamento', 'concluiu o treinamento'],
  ];
  for (let i = 0; i < N; i++) {
    const [g, pred, predSing] = groups[i % groups.length];
    const round = Math.floor(i / groups.length);
    const kind = (i + round) % 3;
    const original = kind === 0 ? `Todos os ${g} ${pred}.` : kind === 1 ? `Nenhum dos ${g} ${predSing}.` : `Alguns ${g} ${pred}.`;
    const correct = kind === 0
      ? `Pelo menos um dos ${g} não ${pred}.`
      : kind === 1 ? `Pelo menos um dos ${g} ${predSing}.` : `Nenhum dos ${g} ${predSing}.`;
    const wrongs = [
      kind === 0 ? `Nenhum dos ${g} ${predSing}.` : `Todos os ${g} ${pred}.`,
      kind === 2 ? `Alguns ${g} não ${pred}.` : `Alguns ${g} ${pred}.`,
      `A maioria dos ${g} ${pred}.`,
      kind === 2 ? `Pelo menos um dos ${g} não ${pred}.` : `Todos os ${g} não ${pred}.`,
    ];
    add(L, `A negação lógica da afirmação "${original}" é:`, correct, wrongs,
      kind === 0 ? 'A negação de "todos" é "pelo menos um não".'
        : kind === 1 ? 'A negação de "nenhum" é "pelo menos um".'
        : 'A negação de "alguns" (existe pelo menos um) é "nenhum".',
      39, i);
  }

  // 40. Silogismo categórico
  const categories = [
    ['aprovados no concurso', 'nomeados para o cargo', 'aprovado no concurso', 'nomeado para o cargo'],
    ['servidores estáveis', 'concursados', 'servidor estável', 'concursado'],
    ['cães', 'mamíferos', 'cão', 'mamífero'],
    ['triângulos', 'polígonos', 'triângulo', 'polígono'],
    ['livros da biblioteca', 'itens catalogados', 'livro da biblioteca', 'item catalogado'],
    ['atletas olímpicos', 'esportistas', 'atleta olímpico', 'esportista'],
    ['juízes', 'bacharéis em Direito', 'juiz', 'bacharel em Direito'],
    ['quadrados', 'retângulos', 'quadrado', 'retângulo'],
    ['médicos', 'profissionais de saúde', 'médico', 'profissional de saúde'],
    ['poetas', 'escritores', 'poeta', 'escritor'],
  ];
  for (let i = 0; i < N; i++) {
    const [a, b, aSing, bSing] = categories[i % categories.length];
    const round = Math.floor(i / categories.length);
    const person = name(40, i);
    const statement = round === 0
      ? `Sabe-se que todos os ${a} são ${b} e que ${person} é um dos ${a}. Logo, conclui-se que:`
      : round === 1
        ? `Premissas: (1) Todo ${aSing} é ${bSing}. (2) ${person} é ${aSing}. A conclusão válida é:`
        : `Se todos os ${a} são ${b}, e ${person} pertence ao grupo dos ${a}, então necessariamente:`;
    const correct = `${person} é um dos ${b}.`;
    const wrongs = [
      `Todos os ${b} são ${a}.`,
      `${person} não é um dos ${b}.`,
      `Nenhum dos ${b} é ${aSing}.`,
      `Não é possível concluir nada sobre ${person}.`,
    ];
    add(L, statement, correct, wrongs,
      `Se todo ${aSing} é ${bSing} e ${person} é ${aSing}, então ${person} também é ${bSing}.`, 40, i);
  }

  // 41. Conjuntos em problemas de lógica
  for (let i = 0; i < N; i++) {
    const onlyA = 12 + i;
    const onlyB = 9 + ((i * 11) % 24);
    const both = 4 + ((i * 5) % 15);
    const total = onlyA + onlyB + both;
    const ask = i % 3;
    const value = ask === 0 ? both : ask === 1 ? onlyA + onlyB : total;
    const statement = ask === 0
      ? `Em um grupo de ${total} candidatos, ${onlyA + both} estudam Português, ${onlyB + both} estudam Matemática e todos estudam pelo menos uma das duas matérias. Quantos estudam as duas?`
      : ask === 1
        ? `Em uma turma, ${onlyA + both} alunos gostam de História, ${onlyB + both} gostam de Geografia e ${both} gostam das duas. Quantos gostam de apenas uma das matérias?`
        : `Em ${place(41, i)}, ${onlyA} servidores usam apenas o sistema A, ${onlyB} usam apenas o sistema B e ${both} usam os dois sistemas. Quantos servidores usam pelo menos um dos sistemas?`;
    addNum(L, statement, value, [onlyA + onlyB + both, Math.abs(onlyA - onlyB), both * 2, value + both],
      ask === 0 ? `Pelo diagrama: ${onlyA + both} + ${onlyB + both} − ${total} = ${both} estudam as duas.`
        : ask === 1 ? `Apenas História: ${onlyA}; apenas Geografia: ${onlyB}. Total: ${onlyA + onlyB}.`
        : `Somando as regiões do diagrama: ${onlyA} + ${onlyB} + ${both} = ${total}.`,
      41, i);
  }

  // 42. Verdade e mentira (exatamente uma afirmação verdadeira)
  const permutations = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  const objects = [['prêmio', 'Um', 'O', 'escondido'], ['documento', 'Um', 'O', 'escondido'], ['chave do arquivo', 'Uma', 'A', 'escondida'], ['cartão de acesso', 'Um', 'O', 'escondido'], ['envelope lacrado', 'Um', 'O', 'escondido'], ['relatório', 'Um', 'O', 'escondido']];
  for (let i = 0; i < N; i++) {
    const boxes = ['A', 'B', 'C'];
    const perm = permutations[i % permutations.length];
    const round = Math.floor(i / permutations.length);
    const [obj, art, artCap, participle] = objects[(i + round) % objects.length];
    // Papéis canônicos: falante0 diz "está na caixa do papel1"; falante1 diz "não está na caixa do papel1";
    // falante2 diz "não está na caixa do papel0". Solução única: caixa do papel0.
    const speaker = perm.map(p => boxes[p]);
    const statement = `${art} ${obj} está ${participle} em uma de três caixas: A, B ou C. Três pessoas afirmam: ${speaker[0]} diz "${artCap} ${obj} está na caixa ${speaker[1]}"; ${speaker[1]} diz "${artCap} ${obj} não está na caixa ${speaker[1]}"; ${speaker[2]} diz "${artCap} ${obj} não está na caixa ${speaker[0]}". Sabendo que exatamente uma das três afirmações é verdadeira, em qual caixa está ${artCap.toLowerCase()} ${obj}?`;
    const correct = `Caixa ${speaker[0]}.`;
    const wrongs = boxes.filter(b => b !== speaker[0]).map(b => `Caixa ${b}.`)
      .concat(['Não é possível determinar.', 'Em nenhuma das caixas.']);
    add(L, statement, correct, wrongs,
      `Testando cada caixa: se estivesse na caixa ${speaker[0]}, apenas a afirmação de ${speaker[1]} seria verdadeira; nas outras caixas, haveria duas afirmações verdadeiras. Logo, está na caixa ${speaker[0]}.`,
      42, i);
  }

  // 43. Ordenação e posições
  for (let i = 0; i < N; i++) {
    const people = [name(43, i), name(44, i), name(45, i), name(46, i)];
    const order = [people[i % 4], people[(i + 1) % 4], people[(i + 2) % 4], people[(i + 3) % 4]];
    const askIdx = i % 4;
    const target = order[askIdx];
    const statement = `Quatro candidatos — ${people.join(', ')} — foram classificados em posições distintas. Sabe-se que ${order[0]} ficou à frente de ${order[1]}, ${order[1]} ficou à frente de ${order[2]} e ${order[3]} ficou em último lugar. Qual foi a posição de ${target}?`;
    const positions = ['1ª posição', '2ª posição', '3ª posição', '4ª posição'];
    const correct = positions[askIdx];
    const wrongs = positions.filter(p => p !== correct).concat(['Não é possível determinar.']);
    add(L, statement, correct, wrongs,
      `A ordem é ${order.join(' > ')} (do primeiro ao último). Portanto, ${target} ficou na ${correct}.`, 43, i);
  }

  // 44. Calendário
  for (let i = 0; i < N; i++) {
    const days = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
    const today = i % 7;
    const offset = 3 + ((i * 11) % 60);
    const forward = i % 2 === 0;
    const result = days[((today + (forward ? offset : -offset)) % 7 + 7) % 7];
    const statement = forward
      ? `Se hoje é ${days[today]}, que dia da semana será daqui a ${offset} dias?`
      : `Se hoje é ${days[today]}, que dia da semana foi há ${offset} dias?`;
    const others = days.filter(d => d !== result);
    const wrongs = [0, 1, 2, 3].map(k => others[(i + k) % others.length]);
    add(L, statement, result[0].toUpperCase() + result.slice(1) + '.',
      [...new Set(wrongs)].filter(d => d !== result).slice(0, 4).map(d => d[0].toUpperCase() + d.slice(1) + '.'),
      `${offset} dias correspondem a ${Math.floor(offset / 7)} semanas completas e ${offset % 7} dia(s). Avançando ${offset % 7} dia(s) ${forward ? 'a partir de' : 'para trás a partir de'} ${days[today]}, chega-se a ${result}.`,
      44, i);
  }

  // 45. Relações de parentesco
  const kinship = [
    { rel: (a, b, c) => `${a} é mãe de ${b}, e ${b} é pai de ${c}.`, q: (a, c) => `O que ${a} é de ${c}?`, correct: 'Avó.', wrongs: ['Tia.', 'Mãe.', 'Irmã.', 'Prima.'], expl: 'A mãe do pai é a avó paterna.' },
    { rel: (a, b, c) => `${a} é irmão de ${b}, e ${b} é mãe de ${c}.`, q: (a, c) => `O que ${a} é de ${c}?`, correct: 'Tio.', wrongs: ['Pai.', 'Avô.', 'Primo.', 'Irmão.'], expl: 'O irmão da mãe é o tio materno.' },
    { rel: (a, b, c) => `${a} é pai de ${b}, e ${b} é irmão de ${c}.`, q: (a, c) => `O que ${a} é de ${c}?`, correct: 'Pai.', wrongs: ['Avô.', 'Tio.', 'Primo.', 'Sogro.'], expl: 'Se é pai de um dos irmãos, também é pai do outro (considerando irmãos de mesmo pai).' },
    { rel: (a, b, c) => `${a} é filha de ${b}, e ${b} é filha de ${c}.`, q: (a, c) => `O que ${c} é de ${a}?`, correct: 'Avó.', wrongs: ['Mãe.', 'Tia.', 'Irmã.', 'Bisavó.'], expl: 'A mãe da mãe é a avó materna.' },
    { rel: (a, b, c) => `${a} é esposo de ${b}, e ${b} é irmã de ${c}.`, q: (a, c) => `O que ${a} é de ${c}?`, correct: 'Cunhado.', wrongs: ['Genro.', 'Sogro.', 'Primo.', 'Tio.'], expl: 'O esposo da irmã é o cunhado.' },
  ];
  for (let i = 0; i < N; i++) {
    const k = kinship[i % kinship.length];
    const female = ['Ana', 'Carla', 'Elisa', 'Gabriela', 'Isabela', 'Karina', 'Mariana', 'Olívia', 'Renata', 'Tatiane'];
    const male = ['Bruno', 'Diego', 'Felipe', 'Henrique', 'João', 'Lucas', 'Nelson', 'Paulo', 'Samuel', 'Vinícius'];
    const occurrence = Math.floor(i / kinship.length);
    const pickName = (pool, salt) => pool[(occurrence + salt) % pool.length];
    // Papéis: mãe/pai/irmão/filha/esposo variam por modelo; nomes escolhidos de acordo.
    const rolePools = [[female, male, female], [male, female, male], [male, male, female], [female, female, female], [male, female, male]];
    const pools = rolePools[i % kinship.length];
    const a = pickName(pools[0], i % kinship.length), b = pickName(pools[1], 3 + (i % kinship.length)), c = pickName(pools[2], 6 + (i % kinship.length));
    const round = Math.floor(i / kinship.length);
    const statement = `${k.rel(a, b, c)} ${k.q(a, c)}${round ? ` (situação apresentada em ${place(45, i)})` : ''}`;
    add(L, statement, k.correct, k.wrongs, k.expl, 45, i);
  }

  // 46. Criptograma (cifra de César)
  const words = ['PROVA', 'EDITAL', 'CONCURSO', 'ESTUDO', 'APROVADO', 'GABARITO', 'QUESTAO', 'TRILHA', 'CARGO', 'BANCA', 'NOTA', 'LIVRO', 'ESCOLA', 'FUTURO', 'META'];
  for (let i = 0; i < N; i++) {
    const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const word = words[i % words.length];
    const shift = 1 + (i % 5) + Math.floor(i / words.length);
    const encode = (w, s) => [...w].map(ch => alpha[(alpha.indexOf(ch) + s) % 26]).join('');
    const correct = encode(word, shift);
    const wrongs = [encode(word, shift + 1), encode(word, shift - 1), encode(word, shift + 2), [...correct].reverse().join('')]
      .filter((v, idx, arr) => v !== correct && arr.indexOf(v) === idx);
    while (wrongs.length < 4) wrongs.push(encode(word, shift + wrongs.length + 3));
    add(L, `Em um código, cada letra é substituída pela letra que está ${shift} ${shift === 1 ? 'posição' : 'posições'} à frente no alfabeto (por exemplo, A vira ${alpha[shift % 26]}). Como fica codificada a palavra ${word}?`,
      correct, wrongs.slice(0, 4),
      `Deslocando cada letra de ${word} em ${shift} ${shift === 1 ? 'posição' : 'posições'}, obtém-se ${correct}.`, 46, i);
  }

  // 47. Padrões em figuras descritas
  for (let i = 0; i < N; i++) {
    const startSides = 3 + i;
    const step = 1 + (i % 3);
    const seq = [0, 1, 2, 3].map(t => startSides + t * step);
    const next = startSides + 4 * step;
    addNum(L, `Uma sequência de figuras é formada por polígonos: a 1ª figura tem ${seq[0]} lados, a 2ª tem ${seq[1]} lados, a 3ª tem ${seq[2]} lados e a 4ª tem ${seq[3]} lados. Mantido o padrão, quantos lados terá a 5ª figura?`,
      next, [seq[3] + step - 1, next + step, seq[3] * 2, next - 1],
      `O número de lados aumenta ${step} a cada figura: ${seq[3]} + ${step} = ${next} lados.`, 47, i, n => fmt(n) + ' lados');
  }

  // 48. Elemento diferente dos demais
  for (let i = 0; i < N; i++) {
    const kind = i % 3;
    const base = 3 + i;
    let items, correct, expl;
    if (kind === 0) {
      const mult = [2, 3, 5][Math.floor(i / 3) % 3];
      items = [mult * base, mult * (base + 1), mult * (base + 2), mult * (base + 3), mult * (base + 4) + 1];
      correct = items[4];
      expl = `Todos os outros números são múltiplos de ${mult}; ${correct} não é.`;
    } else if (kind === 1) {
      items = [base * base, (base + 1) * (base + 1), (base + 2) * (base + 2), (base + 3) * (base + 3), (base + 4) * (base + 4) + base];
      correct = items[4];
      expl = `Todos os outros números são quadrados perfeitos; ${correct} não é um quadrado perfeito.`;
    } else {
      const start = 10 + i * 2;
      items = [start, start + 6, start + 12, start + 18, start + 25];
      correct = items[4];
      expl = `Os demais números formam uma sequência de razão 6 (${items.slice(0, 4).join(', ')}); ${correct} quebra o padrão.`;
    }
    const shown = [items[2], items[0], items[4], items[1], items[3]];
    add(L, `Entre os números ${shown.join(', ')}, qual é o que não segue o padrão dos demais?`,
      String(correct), items.filter(v => v !== correct).map(String), expl, 48, i);
  }

  // 49. Condição necessária e suficiente
  const conditions = [
    ['ser aprovado no concurso', 'estudar com regularidade'],
    ['receber o certificado', 'concluir o curso'],
    ['entrar na sala de prova', 'apresentar documento com foto'],
    ['receber o benefício', 'estar cadastrado no programa'],
    ['participar do sorteio', 'ter feito a inscrição'],
    ['usar a biblioteca', 'ter a carteirinha'],
    ['receber o reembolso', 'apresentar o comprovante'],
    ['fazer a matrícula', 'entregar os documentos'],
    ['acessar o sistema', 'ter uma senha válida'],
    ['receber a nomeação', 'ser aprovado dentro das vagas'],
  ];
  for (let i = 0; i < N; i++) {
    const [goal, cond] = conditions[i % conditions.length];
    const round = Math.floor(i / conditions.length);
    const statement = round === 0
      ? `Para ${goal}, é necessário ${cond}. Isso significa que:`
      : round === 1
        ? `Considere a regra: "${cond[0].toUpperCase() + cond.slice(1)} é condição necessária para ${goal}." Logo:`
        : `Em ${place(49, i)}, vale a regra: só é possível ${goal} se a pessoa ${cond}. Portanto:`;
    const correct = `Se a pessoa não ${cond}, então ela não consegue ${goal}.`;
    const wrongs = [
      `Se a pessoa ${cond}, então ela certamente consegue ${goal}.`,
      `Se a pessoa consegue ${goal}, então é porque ela não cumpriu a condição de ${cond}.`,
      `${cond[0].toUpperCase() + cond.slice(1)} garante, sozinho, ${goal}.`,
      `Quem não consegue ${goal} certamente deixou de cumprir a condição de ${cond}.`,
    ];
    add(L, statement, correct, wrongs,
      'Condição necessária: sem ela, o resultado não ocorre. Mas ela, sozinha, não garante o resultado (não é suficiente).', 49, i);
  }

  // 50. Sequências intercaladas / Fibonacci
  for (let i = 0; i < N; i++) {
    if (i % 2 === 0) {
      const a = 2 + ((i * 7) % 20);
      const b = 3 + ((i * 11) % 25);
      const seq = [a, b, a + b, a + 2 * b, 2 * a + 3 * b];
      const next = seq[3] + seq[4];
      addNum(L, `Na sequência ${seq.join(', ')}, ..., cada termo, a partir do terceiro, é a soma dos dois anteriores. Qual é o próximo termo?`,
        next, [seq[4] + seq[2], next - b, seq[4] * 2, next + a],
        `O próximo termo é ${seq[3]} + ${seq[4]} = ${next}.`, 50, i);
    } else {
      const a1 = 3 + ((i * 5) % 18);
      const r1 = 2 + (i % 6);
      const a2 = 20 + ((i * 9) % 30);
      const r2 = 3 + (i % 7);
      const seq = [a1, a2, a1 + r1, a2 + r2, a1 + 2 * r1];
      const next = a2 + 2 * r2;
      addNum(L, `Observe a sequência: ${seq.join(', ')}, ... Ela é formada por duas sequências intercaladas. Qual é o próximo termo?`,
        next, [a1 + 3 * r1, next + r2, seq[4] + r1, next - r1],
        `Nas posições pares: ${a2}, ${a2 + r2}, ... (razão ${r2}). O próximo termo, de posição par, é ${a2 + r2} + ${r2} = ${next}.`, 50, i);
    }
  }

  return out;
}
