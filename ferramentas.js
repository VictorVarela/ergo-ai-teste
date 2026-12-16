// Ferramentas da planilha da ergonomista ("Ferramentas Ergonomia"), lida em 14/12/2026.
// As tabelas, faixas e textos vieram dela (sem empresa, função nem analista). TESTE: conferir com ela.
// O que não estava na planilha está marcado "a conferir".
const DADOS = {"rodgers_matriz": {"111": "Baixo", "112": "Baixo", "113": "Baixo", "114": "Muito alto", "121": "Baixo", "122": "Baixo", "123": "Moderado", "124": "Muito alto", "131": "Baixo", "132": "Moderado", "133": "N/A", "134": "N/A", "141": "Muito alto", "142": "Muito alto", "143": "N/A", "144": "N/A", "211": "Baixo", "212": "Baixo", "213": "Moderado", "214": "Muito alto", "221": "Baixo", "222": "Moderado", "223": "Alto", "224": "Muito alto", "231": "Moderado", "232": "Moderado", "233": "N/A", "234": "N/A", "241": "Muito alto", "242": "Muito alto", "243": "N/A", "244": "N/A", "311": "Baixo", "312": "Moderado", "313": "Alto", "314": "Muito alto", "321": "Alto", "322": "Alto", "323": "Muito alto", "324": "Muito alto", "331": "Muito alto", "332": "Muito alto", "333": "N/A", "334": "N/A", "341": "Muito alto", "342": "Muito alto", "343": "N/A", "344": "N/A", "411": "Muito alto", "412": "Muito alto", "413": "Muito alto", "414": "Muito alto", "421": "Muito alto", "422": "Muito alto", "423": "Muito alto", "424": "Muito alto", "431": "Muito alto", "432": "Muito alto", "433": "N/A", "434": "N/A", "441": "Muito alto", "442": "Muito alto", "443": "N/A", "444": "N/A"}, "rodgers_regioes": [["Pescoço", "Pescoço neutro. Em rotação parcial. Pescoço em flexão de 0 a 20⁰.", "Cabeça gira para o lado. Cabeça está totalmente para trás. Pescoço em flexão cerca de 20⁰.", "Idem ao moderado, porém com aplicação de força. Pescoço em flexão acima de 20⁰ (queixo toca no peito)."], ["Ombros", "Ombros neutros. Ligeiramente em abdução. Ombros em flexão com algum suporte.", "Ombros em abdução sem suporte. Braços trabalhando no nível dos ombros ou acima.", "Aplicando força ou sustentanto peso com os braços afastados do corpo."], ["Tronco", "Tronco ereto. Sentado com suporte lombar. Ligeiramente inclinado ou flexionado.", "Em flexão frontal sem carga. Levanta carga com peso moderado próximo ao corpo. Trabalho próximo ao nível da cabeça.", "Levantando ou aplicando força com rotação de tronco. Grande esforço enquanto flexiona o tronco."], ["Braços Ante braços", "Neutro. Braços afastados do corpo, sem carga. Levantamento de cargas leves (< 1kg) próximo ao corpo. Sem rotação (prono-supinação).", "Rotação do braço enquanto exerce força moderada.", "Aplicação de grande força com rotação. Levantamento de cargas com braços em extensão."], ["Punho Mãos Dedos", "Força leve ou cargas mantidas próximas do corpo; punhos neutros. Esforços de preensão em manípulos confortáveis.", "Preensão em manípulos largos ou estreitos; angulação moderada dos punhos, especialmente em flexão; uso de luvas com esforço moderado.", "Esforços em pinça; desvios significativos dos punhos; objetos com superfícies escorregadias."], ["Pernas Joelhos", "Parado. Caminhando sem flexionar-se. Peso do corpo distribuído nos dois pés.", "Flexionado à frente. Inclinado sobre a mesa de trabalho. Peso do corpo sobre um pé. Gira o copo sem exerce alguma força.", "Exercendo grande força para levantar ou empurrar algum objeto. Se agacha enquanto exerce alguma força."], ["Tornozelos Pés Dedos", "Parado. Caminhando sem flexionar-se. Peso do corpo distribuído nos dois pés.", "Flexionado à frente. Inclinado sobre a mesa de trabalho. Peso do corpo sobre um pé. Gira o copo sem exerce alguma força.", "Exercendo grande força para levantar ou empurrar algum objeto. Se agacha enquanto exerce alguma força."]], "liberty": {"puxar": {"Homens": {"145": {"FI": [14.0, 16.0, 18.0, 18.0, 19.0, 19.0, 23.0, 11.0, 13.0, 16.0, 16.0, 17.0, 18.0, 21.0, 13.0, 15.0, 15.0, 15.0, 16.0, 17.0, 20.0, 12.0, 13.0, 15.0, 15.0, 19.0, 10.0, 11.0, 13.0, 13.0, 16.0, 10.0, 11.0, 11.0, 14.0], "FM": [8.0, 10.0, 12.0, 13.0, 15.0, 15.0, 18.0, 6.0, 8.0, 10.0, 11.0, 12.0, 12.0, 15.0, 7.0, 8.0, 9.0, 9.0, 10.0, 11.0, 13.0, 7.0, 8.0, 9.0, 11.0, 13.0, 6.0, 7.0, 8.0, 9.0, 10.0, 6.0, 6.0, 7.0, 9.0]}, "95": {"FI": [19.0, 22.0, 25.0, 25.0, 27.0, 27.0, 32.0, 15.0, 18.0, 23.0, 23.0, 24.0, 24.0, 29.0, 18.0, 20.0, 21.0, 21.0, 23.0, 23.0, 28.0, 16.0, 18.0, 21.0, 21.0, 26.0, 14.0, 16.0, 18.0, 18.0, 23.0, 13.0, 16.0, 16.0, 19.0], "FM": [10.0, 13.0, 16.0, 17.0, 19.0, 20.0, 24.0, 8.0, 10.0, 13.0, 14.0, 16.0, 16.0, 19.0, 9.0, 10.0, 12.0, 12.0, 14.0, 14.0, 17.0, 9.0, 10.0, 12.0, 14.0, 17.0, 7.0, 9.0, 10.0, 12.0, 14.0, 7.0, 9.0, 10.0, 12.0]}, "65": {"FI": [22.0, 25.0, 28.0, 28.0, 30.0, 30.0, 36.0, 18.0, 20.0, 26.0, 26.0, 27.0, 28.0, 33.0, 20.0, 23.0, 24.0, 24.0, 26.0, 26.0, 31.0, 18.0, 21.0, 24.0, 24.0, 30.0, 16.0, 18.0, 21.0, 21.0, 26.0, 15.0, 18.0, 18.0, 22.0], "FM": [11.0, 14.0, 17.0, 18.0, 20.0, 21.0, 25.0, 9.0, 11.0, 14.0, 15.0, 17.0, 17.0, 20.0, 9.0, 11.0, 12.0, 13.0, 15.0, 15.0, 18.0, 9.0, 11.0, 13.0, 15.0, 18.0, 8.0, 9.0, 11.0, 12.0, 15.0, 8.0, 9.0, 10.0, 12.0]}}, "Mulheres": {"135": {"FI": [13.0, 16.0, 17.0, 18.0, 20.0, 21.0, 22.0, 13.0, 14.0, 16.0, 16.0, 18.0, 19.0, 20.0, 10.0, 12.0, 13.0, 14.0, 15.0, 16.0, 17.0, 12.0, 13.0, 14.0, 15.0, 17.0, 12.0, 13.0, 14.0, 15.0, 17.0, 12.0, 13.0, 14.0, 15.0], "FM": [6.0, 9.0, 10.0, 10.0, 11.0, 12.0, 15.0, 7.0, 8.0, 9.0, 9.0, 10.0, 10.0, 11.0, 6.0, 7.0, 7.0, 8.0, 8.0, 9.0, 11.0, 6.0, 7.0, 7.0, 8.0, 10.0, 6.0, 6.0, 7.0, 7.0, 9.0, 5.0, 5.0, 5.0, 7.0]}, "90": {"FI": [14.0, 16.0, 18.0, 19.0, 21.0, 22.0, 23.0, 14.0, 15.0, 16.0, 17.0, 19.0, 20.0, 21.0, 10.0, 12.0, 14.0, 14.0, 16.0, 17.0, 18.0, 13.0, 14.0, 15.0, 16.0, 18.0, 13.0, 14.0, 15.0, 16.0, 18.0, 12.0, 13.0, 14.0, 16.0], "FM": [6.0, 9.0, 10.0, 10.0, 11.0, 12.0, 14.0, 7.0, 8.0, 9.0, 9.0, 10.0, 10.0, 13.0, 5.0, 6.0, 7.0, 7.0, 8.0, 9.0, 11.0, 6.0, 7.0, 7.0, 7.0, 10.0, 5.0, 6.0, 6.0, 7.0, 9.0, 5.0, 5.0, 5.0, 7.0]}, "60": {"FI": [15.0, 17.0, 19.0, 20.0, 22.0, 23.0, 24.0, 15.0, 16.0, 17.0, 18.0, 20.0, 21.0, 22.0, 11.0, 13.0, 15.0, 15.0, 17.0, 18.0, 19.0, 13.0, 14.0, 15.0, 17.0, 19.0, 13.0, 14.0, 15.0, 17.0, 19.0, 13.0, 14.0, 15.0, 17.0], "FM": [5.0, 8.0, 9.0, 9.0, 10.0, 11.0, 19.0, 6.0, 7.0, 8.0, 8.0, 9.0, 10.0, 12.0, 5.0, 6.0, 7.0, 7.0, 7.0, 8.0, 10.0, 6.0, 6.0, 6.0, 7.0, 9.0, 5.0, 6.0, 6.0, 6.0, 8.0, 4.0, 5.0, 5.0, 6.0]}}}, "empurrar": {"Homens": {"145": {"FI": [20.0, 22.0, 25.0, 25.0, 26.0, 26.0, 31.0, 14.0, 16.0, 21.0, 21.0, 22.0, 22.0, 26.0, 16.0, 18.0, 19.0, 19.0, 20.0, 21.0, 25.0, 15.0, 16.0, 19.0, 19.0, 24.0, 13.0, 14.0, 16.0, 16.0, 20.0, 12.0, 14.0, 14.0, 18.0], "FM": [10.0, 13.0, 15.0, 16.0, 18.0, 18.0, 22.0, 8.0, 9.0, 13.0, 13.0, 15.0, 16.0, 18.0, 8.0, 9.0, 11.0, 12.0, 13.0, 14.0, 16.0, 8.0, 10.0, 12.0, 13.0, 16.0, 7.0, 8.0, 10.0, 11.0, 13.0, 7.0, 8.0, 9.0, 11.0]}, "95": {"FI": [21.0, 24.0, 26.0, 26.0, 28.0, 28.0, 34.0, 16.0, 18.0, 23.0, 23.0, 25.0, 25.0, 30.0, 18.0, 21.0, 22.0, 22.0, 23.0, 24.0, 28.0, 17.0, 19.0, 22.0, 22.0, 27.0, 14.0, 16.0, 19.0, 19.0, 23.0, 14.0, 16.0, 16.0, 20.0], "FM": [10.0, 13.0, 16.0, 17.0, 19.0, 19.0, 23.0, 8.0, 10.0, 13.0, 13.0, 15.0, 15.0, 18.0, 8.0, 10.0, 11.0, 12.0, 13.0, 13.0, 16.0, 8.0, 10.0, 12.0, 13.0, 16.0, 7.0, 8.0, 9.0, 11.0, 13.0, 7.0, 8.0, 9.0, 11.0]}, "65": {"FI": [19.0, 22.0, 24.0, 24.0, 25.0, 26.0, 31.0, 13.0, 14.0, 20.0, 20.0, 21.0, 21.0, 26.0, 15.0, 17.0, 19.0, 19.0, 20.0, 20.0, 24.0, 14.0, 16.0, 19.0, 19.0, 23.0, 12.0, 14.0, 16.0, 16.0, 20.0, 12.0, 14.0, 14.0, 17.0], "FM": [10.0, 13.0, 16.0, 16.0, 18.0, 19.0, 23.0, 8.0, 10.0, 12.0, 13.0, 14.0, 15.0, 18.0, 8.0, 10.0, 11.0, 11.0, 12.0, 13.0, 15.0, 8.0, 9.0, 11.0, 13.0, 15.0, 7.0, 8.0, 9.0, 11.0, 13.0, 7.0, 8.0, 9.0, 10.0]}}, "Mulheres": {"135": {"FI": [14.0, 15.0, 17.0, 18.0, 20.0, 21.0, 22.0, 15.0, 16.0, 16.0, 16.0, 18.0, 19.0, 20.0, 12.0, 14.0, 14.0, 14.0, 15.0, 16.0, 17.0, 12.0, 13.0, 14.0, 15.0, 17.0, 12.0, 13.0, 14.0, 15.0, 17.0, 12.0, 13.0, 14.0, 15.0], "FM": [6.0, 8.0, 10.0, 10.0, 11.0, 12.0, 14.0, 6.0, 7.0, 7.0, 7.0, 8.0, 9.0, 11.0, 5.0, 6.0, 6.0, 6.0, 7.0, 7.0, 9.0, 5.0, 6.0, 6.0, 6.0, 8.0, 5.0, 5.0, 5.0, 6.0, 8.0, 4.0, 4.0, 4.0, 6.0]}, "90": {"FI": [14.0, 15.0, 17.0, 18.0, 20.0, 21.0, 22.0, 14.0, 15.0, 16.0, 17.0, 19.0, 19.0, 21.0, 11.0, 13.0, 14.0, 14.0, 16.0, 16.0, 17.0, 12.0, 14.0, 15.0, 16.0, 18.0, 12.0, 14.0, 15.0, 16.0, 18.0, 12.0, 13.0, 14.0, 16.0], "FM": [6.0, 7.0, 9.0, 9.0, 10.0, 11.0, 13.0, 6.0, 7.0, 8.0, 8.0, 9.0, 9.0, 11.0, 5.0, 6.0, 6.0, 7.0, 7.0, 8.0, 10.0, 5.0, 6.0, 6.0, 7.0, 9.0, 5.0, 6.0, 6.0, 6.0, 8.0, 4.0, 4.0, 5.0, 6.0]}, "60": {"FI": [11.0, 12.0, 14.0, 14.0, 16.0, 17.0, 18.0, 11.0, 12.0, 14.0, 14.0, 16.0, 16.0, 17.0, 9.0, 11.0, 12.0, 12.0, 13.0, 14.0, 15.0, 11.0, 12.0, 12.0, 13.0, 15.0, 11.0, 12.0, 12.0, 13.0, 15.0, 10.0, 11.0, 12.0, 13.0], "FM": [5.0, 6.0, 8.0, 8.0, 9.0, 9.0, 12.0, 6.0, 7.0, 7.0, 7.0, 8.0, 9.0, 11.0, 5.0, 6.0, 6.0, 6.0, 7.0, 7.0, 9.0, 5.0, 6.0, 6.0, 6.0, 8.0, 5.0, 5.0, 5.0, 6.0, 7.0, 4.0, 4.0, 4.0, 5.0]}}}}, "ergos": [{"grupo": "Pressão de tempo", "pergunta": "Duração do tempo de pausa.", "opcoes": [["< 5% da jornada", 4.0], ["5 a 15% da jornada", 2.0], ["15 a 25% da jornada", 0.0]]}, {"grupo": "Pressão de tempo", "pergunta": "O funcionário pode parar a máquina ou processo sem gerar transtornos?", "opcoes": [["Não", 4.0], ["As vezes", 2.0], ["Sim", 0.0]]}, {"grupo": "Pressão de tempo", "pergunta": "Existem fases as quais o ritmo de trabalho pode ser considerado opressivo?", "opcoes": [["Não", 0.0], ["As vezes", 2.0], ["Frequentemente", 4.0]]}, {"grupo": "Atenção", "pergunta": "A demanda perceptiva do trabalho (indicadores, alarmes, detectores) é?", "opcoes": [["Baixa", 0.0], ["Média", 2.0], ["Alta", 4.0]]}, {"grupo": "Atenção", "pergunta": "Manuseia máquinas perigosas?", "opcoes": [["Não", 0.0], ["Sim", 4.0]]}, {"grupo": "Atenção", "pergunta": "O trabalho requer precisão ou minuciosidade?", "opcoes": [["Pouco", 0.0], ["Média", 2.0], ["Alta", 4.0]]}, {"grupo": "Complexidade", "pergunta": "O trabalho requer uso frequente de manuais, documentos, etc?", "opcoes": [["Não", 0.0], ["Sim", 4.0]]}, {"grupo": "Complexidade", "pergunta": "O trabalho requer conhecimento técnico específico?", "opcoes": [["Pouco", 0.0], ["Médio", 2.0], ["Elevado", 4.0]]}, {"grupo": "Complexidade", "pergunta": "Possíveis erros geram grandes repercursões?", "opcoes": [["Não", 0.0], ["Somente no processo", 2.0], ["Possíveis acidentes", 4.0]]}, {"grupo": "Monotonia", "pergunta": "Realiza em seu trabalho várias tarefas, funções e operações?", "opcoes": [["Sim", 0.0], ["Não", 4.0]]}, {"grupo": "Monotonia", "pergunta": "Em trabalhos repetitivos, faz rodízio de atividades?", "opcoes": [["Não é repetitivo", 0.0], ["Sim", 2.0], ["Não", 4.0]]}, {"grupo": "Monotonia", "pergunta": "Aparecem com frequencia mudanças de operação no processo?", "opcoes": [["Sim", 0.0], ["Pouco", 2.0], ["Não", 4.0]]}, {"grupo": "Raciocínio e processos centrais", "pergunta": "O trabalho exige raciocinio e solução de problemas?", "opcoes": [["Simples", 0.0], ["Médios", 2.0], ["Complexos", 4.0]]}, {"grupo": "Raciocínio e processos centrais", "pergunta": "Planeja ou programa as atividades de outras pessoas?", "opcoes": [["Não", 0.0], ["Sim", 4.0]]}, {"grupo": "Raciocínio e processos centrais", "pergunta": "Analisa e toma decisões sobre o processo de trabalho?", "opcoes": [["Não", 0.0], ["Sim", 4.0]]}, {"grupo": "Iniciativa", "pergunta": "Pode modificar livremente a ordem das operações que realiza?", "opcoes": [["Sim", 0.0], ["Parcialmente", 2.0], ["Não", 4.0]]}, {"grupo": "Iniciativa", "pergunta": "Pode resolver os incidentes do posto por iniciativa própria?", "opcoes": [["Sempre", 0.0], ["As vezes", 2.0], ["Nunca", 4.0]]}, {"grupo": "Iniciativa", "pergunta": "Tem autonomia para planejar e executar o trabalho livremente?", "opcoes": [["Sim", 0.0], ["Parcialmente", 2.0], ["Não", 4.0]]}, {"grupo": "Isolamento", "pergunta": "Está isolado fisicamente?", "opcoes": [["Sim", 4.0], ["Não", 0.0]]}, {"grupo": "Isolamento", "pergunta": "Para desenvolver corretamente o trabalho é necessário se relacionar com os colegas?", "opcoes": [["Sim", 0.0], ["Não", 4.0]]}, {"grupo": "Isolamento", "pergunta": "Pode se comunicar verbalmente com os colegas?", "opcoes": [["Sim", 0.0], ["Com interfone", 2.0], ["Não", 4.0]]}, {"grupo": "Horários e turnos de trabalho", "pergunta": "Qual é o tipo de horário de trabalho?", "opcoes": [["Horário comercial", 0.0], ["Turno único (1º, 2º e 3º)", 2.0], ["2 turnos alternados (folga sáb. e dom.)", 4.0], ["3 turnos alternados (folga sab. e dom.)", 6.0], ["2 turnos alternados (folga domingo)", 8.0], ["3 turnos alternados (folga domingo)", 10.0]]}, {"grupo": "Horários e turnos de trabalho", "pergunta": "Realiza horas extras com frequencia?", "opcoes": [["Sim", 2.0], ["Não", 0.0]]}, {"grupo": "Relacionamentos no trabalho", "pergunta": "O trabalho é realizado em equipe?", "opcoes": [["Sim", 0.0], ["As vezes", 2.0], ["Nunca", 4.0]]}, {"grupo": "Relacionamentos no trabalho", "pergunta": "Há relacionamento com pessoas de outros setores ou terceiros?", "opcoes": [["Frequentemente", 0.0], ["Ocasionalmente", 2.0], ["Nunca", 4.0]]}, {"grupo": "Relacionamentos no trabalho", "pergunta": "O posto de trabalho requer muitos e variados termos de controle?", "opcoes": [["Sim", 4.0], ["Alguns", 2.0], ["Não", 0.0]]}, {"grupo": "Demandas gerais", "pergunta": "Deve supervisionar o trabalho e outras pessoas?", "opcoes": [["Não", 0.0], ["Sim", 4.0]]}, {"grupo": "Demandas gerais", "pergunta": "Tem responsabilidade sobre outras pessoas e instalações?", "opcoes": [["Sim", 4.0], ["Só instalações", 2.0], ["Não", 0.0]]}, {"grupo": "Demandas gerais", "pergunta": "Deve escrever e executar informativos técnicos, regras, etc?", "opcoes": [["Sim", 4.0], ["As vezes", 2.0], ["Não", 0.0]]}]};
const br = (n, c = 1) => n.toFixed(c).replace('.', ',');
const num = v => { const t = String(v ?? '').trim().replace(',', '.'); return t && isFinite(t) && +t >= 0 ? +t : null; };
const VAZIO = ['', 'Não informado'];
const sel = (id, rotulo, opcoes, extra = {}) => ({ id, rotulo, opcoes: [VAZIO, ...opcoes.map((t, i) => [String(i), t])], ...extra });
const vazio = (c, v) => (c.opcoes ? (v[c.id] ?? '') === '' : num(v[c.id]) === null);
const faltando = (campos, v) => campos.filter(c => !c.opcional && vazio(c, v)).map(c => c.rotulo.replace(/ \(.*|\?$/g, ''));
const SEXO = sel('sexo', 'Sexo', ['Homens', 'Mulheres', 'Homens e mulheres']);
// Grupo misto: calcula para os dois e vale o resultado mais exigente, para proteger todos. Em empate, o de mulheres.
const misto = calcular => (v, f) => {
  if (v.sexo !== '2') return calcular(v, f);
  const h = calcular({ ...v, sexo: '0' }, f), m = calcular({ ...v, sexo: '1' }, f); if (m.faltam) return m;
  const daMulher = m.valor >= h.valor, r = daMulher ? m : h;
  return { ...r, avisos: [...(r.avisos || []), 'Homens e mulheres: calculado para os dois. Vale o resultado para ' + (daMulher ? 'mulheres' : 'homens') + (m.valor === h.valor ? ', igual ao dos homens.' : ', o mais exigente.')] };
};
const NIVEL_KIM = [
  [10, 1, 'situação de sobrecarga leve; improvável o aparecimento de sobrecarga física'],
  [25, 2, 'situação de sobrecarga moderada; provável sobrecarga física para pessoas com menos força; para esse grupo, é útil uma reavaliação do local de trabalho'],
  [50, 3, 'situação de sobrecarga alta; provável sobrecarga física para pessoas normais; é recomendada a reavaliação do local de trabalho'],
  [Infinity, 4, 'situação de sobrecarga muito elevada; é necessária uma reavaliação do local de trabalho'],
];
const kimNivel = t => NIVEL_KIM.find(([lim]) => t < lim);
const FAIXAS_KIM = 'Nível 1: menos de 10. Nível 2: de 10 a menos de 25. Nível 3: de 25 a menos de 50. Nível 4: 50 ou mais.';

// ---------- Suzanne Rodgers: análise de fadiga muscular ----------
const RG = DADOS.rodgers_regioes; // [região, baixo, moderado, pesado]
const REGIOES = [['pesc', 'Pescoço', 0], ['omb_d', 'Ombros – direito', 1], ['omb_e', 'Ombros – esquerdo', 1], ['tro', 'Tronco', 2], ['bra_d', 'Braços e antebraços – direito', 3], ['bra_e', 'Braços e antebraços – esquerdo', 3],
  ['pun_d', 'Punho, mãos e dedos – direito', 4], ['pun_e', 'Punho, mãos e dedos – esquerdo', 4], ['per_d', 'Pernas e joelhos – direito', 5], ['per_e', 'Pernas e joelhos – esquerdo', 5], ['pe_d', 'Tornozelos, pés e dedos – direito', 6], ['pe_e', 'Tornozelos, pés e dedos – esquerdo', 6]];
const VAZIO_RG = ['', 'Não avaliado'];
const RODGERS = REGIOES.flatMap(([id, nome, i]) => [
  { id: id + '_e', secao: nome, rotulo: nome + ': nível do esforço', opcional: true, ajuda: `Baixo: ${RG[i][1]} Moderado: ${RG[i][2]} Pesado: ${RG[i][3]}`, opcoes: [VAZIO_RG, ['0', 'Baixo [1]'], ['1', 'Moderado [2]'], ['2', 'Pesado [3]']] },
  { id: id + '_d', rotulo: nome + ': duração do esforço', opcional: true, opcoes: [VAZIO_RG, ['0', '< 6 s [1]'], ['1', '6 a 20 s [2]'], ['2', '20 a 30 s [3]'], ['3', '> 30 s [4]']] },
  { id: id + '_f', rotulo: nome + ': frequência do esforço', opcional: true, opcoes: [VAZIO_RG, ['0', '< 1 / min [1]'], ['1', '1 a 5 / min [2]'], ['2', '> 5 a 15 / min [3]'], ['3', '> 15 / min [4]']] },
]);
const ORDEM_RG = ['Baixo', 'Moderado', 'Alto', 'Muito alto'];
function rodgers(v) {
  const faltam = [], aval = [];
  for (const [id, nome] of REGIOES) {
    const x = ['e', 'd', 'f'].map(s => v[id + '_' + s] ?? ''), n = x.filter(Boolean).length;
    if (!n) continue; if (n < 3) { faltam.push(nome); continue; }
    const pts = (+x[0] + 1) * 100 + (+x[1] + 1) * 10 + (+x[2] + 1), nivel = DADOS.rodgers_matriz[String(pts)] || 'N/A';
    aval.push({ nome, pts, nivel, i: ORDEM_RG.indexOf(nivel) });
  }
  if (faltam.length) return { faltam: faltam.map(n => n + ' (esforço, duração e frequência)') };
  if (!aval.length) return { faltam: ['Pelo menos uma parte do corpo'] };
  const ok = aval.filter(a => a.i >= 0), pior = Math.max(-1, ...ok.map(a => a.i)), topo = ok.filter(a => a.i === pior).map(a => a.nome.toLowerCase());
  const na = aval.filter(a => a.i < 0).map(a => a.nome);
  if (pior < 0) return { faltam: ['Uma combinação possível de duração e frequência (' + na.join(', ') + ' deu N/A)'] };
  return {
    valor: pior + 1, escore: ORDEM_RG[pior] + ' (' + topo.join(', ') + ')', prob: [1, 2, 3, 3][pior], acao: pior >= 2 ? 'Reduzir o esforço, a duração ou a frequência em: ' + topo.join(', ') + '.' : '',
    leitura: ['prioridade: baixo', 'prioridade: moderado', 'prioridade: alto', 'prioridade: muito alto'][pior],
    porque: 'Cada parte do corpo recebe três notas (esforço, duração e frequência). Juntas formam um número de três dígitos, que a matriz da planilha transforma em prioridade. Vale a pior parte.',
    passos: aval.map(a => ({ nome: a.nome, visto: 'pontuação ' + a.pts, efeito: a.nivel === 'N/A' ? 'N/A: combinação de duração e frequência que não existe' : a.nivel })),
    seMudar: [], avisos: [...(na.length ? ['N/A em ' + na.join(', ') + ': essa combinação de duração e frequência não é possível.'] : []), 'Matriz copiada da planilha da ergonomista; a conferir com o artigo original (Rodgers, 1992).'],
  };
}

// ---------- KIM: movimentação manual de cargas (levantar, segurar, transportar) ----------
const TEMPO_PTS = [1, 2, 4, 6, 8, 10];
const KIM_LHC = [
  sel('tipo', 'Tipo de operação', ['Operações de elevação ou deslocamento (< 5 s)', 'Pega (> 5 s)', 'Transporte (> 5 m)']),
  sel('tempo', 'Pontuação do tempo', ['< 10; ou < 5 min; ou < 300 m [1]', '10 a < 40; ou 5 a 15 min; ou 300 m a < 1 km [2]', '40 a < 200; ou 15 min a < 1 h; ou 1 a < 4 km [4]',
    '200 a < 500; ou 1 h a < 2 h; ou 4 a < 8 km [6]', '500 a < 1000; ou 2 h a < 4 h; ou 8 a < 16 km [8]', '≥ 1000; ou ≥ 4 h; ou ≥ 16 km [10]'],
  { ajuda: 'Elevação ou deslocamento: quantidade por dia de trabalho. Pega: duração total no dia de trabalho. Transporte: distância global no dia de trabalho.' }),
  SEXO,
  { id: 'carga', rotulo: 'Carga efetiva (kg)', ajuda: 'Força de ação real necessária para mover a carga. Não corresponde à massa da carga em cada caso: ao inclinar uma caixa, só 50% da massa tem efeito. Em branco, usa o peso das Perguntas.', opcional: true },
  sel('postura', 'Postura, posição da carga', ['Tronco ereto, sem flexão. Carga próxima ao corpo durante o transporte [1]', 'Tronco ligeiramente flexionado à frente ou em rotação. Carga um pouco distante do corpo durante o transporte [2]', 'Tronco em flexão e rotação. Carga distante do corpo durante o transporte. Carga acima da altura do ombro [4]',
    'Tronco em flexão e rotação simultaneamente. Carga muito distante do corpo durante o transporte. Estabilidade limitada da postura quando em pé. Agachado ou ajoelhado [8]'], { ajuda: 'Use a posição típica, não a mais extrema.' }),
  sel('cond', 'Condições de trabalho', ['Boas condições ergonômicas (espaço suficiente, sem obstáculos, piso adequado, iluminação adequada) [0]', 'Espaço para movimentação restrito e condições ergonômicas desfavoráveis, piso desnivelado, baixa iluminação [1]', 'Espaço para movimentação muito limitado, instabilidade da carga (ex.: movimentação de pacientes) [2]']),
];
function kimLhc(v, fatos = {}) {
  const c = num(v.carga) ?? (typeof fatos.carga === 'number' ? fatos.carga : null);
  const faltam = faltando(KIM_LHC, v); if (c == null) faltam.splice(Math.min(faltam.length, 2), 0, 'Carga efetiva'); if (faltam.length) return { faltam };
  const m = v.sexo === '1', pc = m ? (c < 5 ? 1 : c < 10 ? 2 : c < 15 ? 4 : c < 25 ? 7 : 25) : (c < 10 ? 1 : c < 20 ? 2 : c < 30 ? 4 : c < 40 ? 7 : 25);
  const pp = [1, 2, 4, 8][+v.postura], pd = [0, 1, 2][+v.cond], pt = TEMPO_PTS[+v.tempo], soma = pc + pp + pd, t = soma * pt, [, n, leitura] = kimNivel(t);
  const muda = [[pp > 1, 'Manter o tronco ereto e a carga perto do corpo.', (pc + 1 + pd) * pt], [pd > 0, 'Melhorar o espaço, o piso e a iluminação.', (pc + pp) * pt], [+v.tempo > 0, 'Reduzir a quantidade, o tempo ou a distância no dia.', soma * TEMPO_PTS[+v.tempo - 1]]].filter(x => x[0] && x[2] < t).sort((a, b) => a[2] - b[2]);
  return {
    valor: t, escore: String(t), prob: [1, 2, 3, 3][n - 1], acao: n === 1 ? '' : muda.slice(0, 2).map(x => x[1]).join(' ') || 'Reduzir a carga.', leitura: 'nível do risco ' + n + ': ' + leitura,
    porque: `Pontuação da carga (${pc}) + pontuação da postura (${pp}) + pontuação das condições de trabalho (${pd}) = ${soma}, vezes a pontuação do tempo (${pt}) = ${t}. ${FAIXAS_KIM}`,
    passos: [{ nome: 'Carga efetiva', visto: br(c) + ' kg, ' + (m ? 'mulheres' : 'homens') + (num(v.carga) == null ? ' (peso das Perguntas)' : ''), efeito: pc + ' pontos' }, { nome: 'Postura', visto: KIM_LHC[4].opcoes[+v.postura + 1][1], efeito: pp + ' pontos' },
      { nome: 'Condições de trabalho', visto: KIM_LHC[5].opcoes[+v.cond + 1][1], efeito: pd + ' pontos' }, { nome: 'Pontuação do tempo', visto: KIM_LHC[1].opcoes[+v.tempo + 1][1], efeito: 'multiplica por ' + pt }],
    seMudar: muda.slice(0, 3).map(x => ({ acao: x[1], de: String(t), para: String(x[2]) })),
    avisos: ['As fronteiras entre as faixas não são rígidas: dependem da técnica de trabalho e das condições.'],
  };
}

// ---------- KIM: empurrar e puxar ----------
const ROLAR = [[0.5, 0.5, 0.5, 0.5, 0.5], [1, 1, 1, 1, 1], [1.5, 2, 2, 1.5, 2], [2, 4, 3, 2, 4], [3, null, 4, 3, null], [4, null, 5, 4, null], [5, null, null, 5, null], [null, null, null, null, null]];
const FX_ROLAR = [50, 100, 200, 300, 400, 600, 1000, Infinity];
const KIM_PP = [
  sel('tempo', 'Pontuação do tempo', ['< 10; ou < 300 m [1]', '10 a < 40; ou 300 m a < 1 km [2]', '40 a < 200; ou 1 a < 4 km [4]', '200 a < 500; ou 4 a < 8 km [6]', '500 a < 1000; ou 8 a < 16 km [8]', '≥ 1000; ou ≥ 16 km [10]'],
    { ajuda: 'Curtas distâncias ou com pausas frequentes (até 5 metros): quantidade no dia de trabalho. Longas distâncias (acima de 5 metros): distância total no dia de trabalho.' }),
  SEXO,
  sel('mov', 'Movimento da carga', ['Rolamento', 'Deslizamento']),
  { id: 'massa', rotulo: 'Peso da carga – massa a mover (kg)' },
  sel('equip', 'Equipamento/ auxílio mecânico para transporte (rolamento)', ['Sem auxílio. A carga é rolada', 'Carrinho de mão', 'Base com rodízios, carros de transporte, trollers', 'Transpaleteiras, racks com rodízios, mesas transportadoras', 'Ponte rolante, balancins, manipuladores'], { opcional: true }),
  sel('prec', 'Precisão da postura', ['Lenta: sem especificação da distância a percorrer. A carga pode rolar até parar ou ir contra um obstáculo', 'Rápida: a carga deve ser posicionada e parada de forma precisa. A distância a percorrer deve ser respeitada. Mudanças frequentes na direção']),
  sel('vel', 'Velocidade do movimento', ['Lenta (< 0,8 m/s)', 'Rápida (0,8 a 1,3 m/s)'], { ajuda: 'A velocidade média de caminhada é de aproximadamente 1 m/s.' }),
  sel('postura', 'Postura', ['Tronco ereto, não flexionado [1]', 'Tronco ligeiramente flexionado à frente ou em rotação (puxar com um dos lados) [2]', 'Corpo baixo, inclinado em direção ao movimento, ajoelhado [4]', 'Combinação de tronco em flexão e rotação [8]'], { ajuda: 'Use a posição típica. Ignore a inclinação maior só ao arrancar ou frear.' }),
  sel('cond', 'Condições de trabalho', ['Boas: superfícies sem inclinação, sem obstáculos no espaço, equipamentos de transporte sem desgaste nas rodas [0]', 'Restritas: piso sujo, irregular, com inclinação suave, alguns obstáculos, equipamentos de transporte com rodas desgastadas [2]', 'Difíceis: piso sem pavimento, com desníveis, buracos, inclinação, equipamento de transporte roda com dificuldade [4]',
    'Complicadas: degraus, escadas, inclinação superior a 5⁰, combinação das condições "restritas" e "difíceis" [8]']),
];
function kimPp(v) {
  const faltam = faltando(KIM_PP, v); if (v.mov === '0' && (v.equip ?? '') === '') faltam.push('Equipamento/ auxílio mecânico para transporte'); if (faltam.length) return { faltam };
  const ms = num(v.massa), rola = v.mov === '0';
  const pm = rola ? ROLAR[FX_ROLAR.findIndex(l => ms < l)][+v.equip] : ms < 10 ? 1 : ms < 25 ? 2 : ms < 50 ? 4 : null;
  if (pm == null) return { valor: Infinity, escore: 'fora da tabela', prob: 3, acao: 'Usar outro equipamento ou dividir a carga.', leitura: 'esta combinação de massa e ' + (rola ? 'equipamento' : 'deslizamento') + ' deve ser evitada: as forças podem passar da capacidade da pessoa',
    porque: 'A tabela do método não dá pontuação para esta combinação.', passos: [], seMudar: [], avisos: [] };
  const pv = [[1, 2], [2, 4]][+v.prec][+v.vel], pp = [1, 2, 4, 8][+v.postura], pd = [0, 2, 4, 8][+v.cond], pt = TEMPO_PTS[+v.tempo], soma = pm + pv + pp + pd, f = v.sexo === '1' ? 1.3 : 1, t = Math.round(soma * pt * f * 10) / 10, [, n, leitura] = kimNivel(t);
  const muda = [[pp > 1, 'Manter o tronco ereto ao empurrar ou puxar.', (pm + pv + 1 + pd) * pt * f], [pd > 0, 'Melhorar o piso, tirar obstáculos e manter as rodas em bom estado.', (pm + pv + pp) * pt * f], [pv > 1, 'Reduzir a velocidade ou a exigência de precisão.', (pm + 1 + pp + pd) * pt * f]].filter(x => x[0] && x[2] < t).sort((a, b) => a[2] - b[2]);
  return {
    valor: t, escore: br(t), prob: [1, 2, 3, 3][n - 1], acao: n === 1 ? '' : muda.slice(0, 2).map(x => x[1]).join(' ') || 'Reduzir a massa ou usar um equipamento melhor.', leitura: 'nível do risco ' + n + ': ' + leitura,
    porque: `Pontuação do equipamento de transporte (${String(pm).replace('.', ',')}) + velocidade do movimento (${pv}) + postura (${pp}) + condições de trabalho (${pd}) = ${String(soma).replace('.', ',')}, vezes o tempo (${pt})${f > 1 ? ', vezes 1,3 (mulheres)' : ''} = ${br(t)}. ${FAIXAS_KIM}`,
    passos: [{ nome: 'Peso da carga e equipamento de transporte', visto: br(ms, 0) + ' kg, ' + (rola ? KIM_PP[4].opcoes[+v.equip + 1][1].toLowerCase() : 'deslizando'), efeito: String(pm).replace('.', ',') + ' pontos' }, { nome: 'Precisão da postura e velocidade do movimento', visto: 'precisão ' + KIM_PP[5].opcoes[+v.prec + 1][1].split(':')[0].toLowerCase() + ', velocidade ' + KIM_PP[6].opcoes[+v.vel + 1][1].toLowerCase(), efeito: pv + ' pontos' },
      { nome: 'Postura', visto: KIM_PP[7].opcoes[+v.postura + 1][1], efeito: pp + ' pontos' }, { nome: 'Condições de trabalho', visto: KIM_PP[8].opcoes[+v.cond + 1][1].split(':')[0], efeito: pd + ' pontos' }, { nome: 'Pontuação do tempo', visto: KIM_PP[0].opcoes[+v.tempo + 1][1], efeito: 'multiplica por ' + pt }],
    seMudar: muda.slice(0, 3).map(x => ({ acao: x[1], de: br(t), para: br(x[2]) })), avisos: ['As fronteiras entre as faixas não são rígidas: dependem da técnica de trabalho e das condições.'],
  };
}

// ---------- KIM MHO: operações manuais repetitivas (dedos, mãos e braços) ----------
// Não estava na planilha. Formulário da BAuA de 2019, conferido em duas cópias independentes (pontos idênticos); faixas conferidas na DGUV FBHL-021.
const MHO_SEG = ['Até 15 s por minuto', '16 a 30 s por minuto', '31 a 60 s por minuto'], MHO_MOV = ['Menos de 5 vezes por minuto', '5 a 15 vezes por minuto', '16 a 30 vezes por minuto', '31 a 60 vezes por minuto', '61 a 90 vezes por minuto'];
const MHO_FORCA = [ // [nível, exemplos, pontos ao segurar, pontos ao mover]
  ['Força muito baixa ou baixa (até 15% da força máxima)', 'acionar botão, deslocar, ordenar, guiar material, inserir peças pequenas', [1.5, 3, 5.5], [0.5, 1, 2.5, 5, 7]],
  ['Força moderada (até 30% da força máxima)', 'pegar ou juntar peças pequenas com a mão ou com ferramentas pequenas', [2.5, 4.5, 9], [0.5, 2, 4, 7.5, 11]],
  ['Força alta (até 50% da força máxima)', 'girar, enrolar, embalar, agarrar, segurar ou juntar peças, pressionar, cortar, usar ferramenta motorizada pequena', [3.5, 7, 14], [1, 3, 6, 12, 18]],
  ['Força muito alta (até 80% da força máxima)', 'cortar com muita força, usar grampeador pequeno, mover ou segurar peças ou ferramentas', [5.5, 11, 22], [1.5, 5, 10, 19, 100]],
  ['Pico de força (mais de 80% da força máxima)', 'apertar ou soltar parafusos, separar, pressionar', [35, 100, 100], [8, 30, 100, 100, 100]],
  ['Golpe forte com a base do polegar, a palma ou o punho', 'bater para encaixar', null, [8, 30, 100, 100, 100]],
];
const pontos = n => String(n).replace('.', ','), NAO_OCORRE = ['', 'Não ocorre'];
const mhoMao = (s, nome) => MHO_FORCA.flatMap(([nivel, ex, seg, mov], i) => [[seg, 'seg', 'segurar', MHO_SEG], [mov, 'mov', 'mover', MHO_MOV]].filter(x => x[0]).map(([pts, id, verbo, faixas], j) => ({
  id: `${id}_${s}${i}`, opcional: true, rotulo: `${nivel}: ${verbo} – ${nome}`, opcoes: [NAO_OCORRE, ...faixas.map((t, k) => [String(k), `${t.replace(/( vezes)? por minuto/, '/min')} [${pontos(pts[k])}]`])],
  // A tela põe segurar e mover lado a lado, sob o nível da força.
  curto: verbo[0].toUpperCase() + verbo.slice(1), par: { titulo: nivel, ajuda: 'Ex.: ' + ex + '.' },
  ...(i || j ? {} : { secao: 'Força dos dedos e da mão, em um minuto típico – mão ' + nome, recolhida: s === 'e', nota: 'Marque só o que ocorre. Segurar só conta quando o braço fica parado por 4 segundos ou mais.' }) })));
const KIM_MHO = [
  { id: 'horas', rotulo: 'Duração total desta operação no dia de trabalho (horas)', ajuda: 'Some os ciclos do dia. Sem preparação, limpeza e outras tarefas. Até 1 hora vale 1 ponto.' },
  ...mhoMao('d', 'direita'), ...mhoMao('e', 'esquerda'),
  { ...sel('pega', 'Transmissão da força e condições de pega', ['Ótima: objeto fácil de pegar (ex.: em forma de barra, com sulcos); cabos, botões e ferramentas com bom desenho [0]', 'Restrita: exige mais força para segurar; sem pega moldada [2]', 'Muito dificultada: objeto quase impossível de pegar (escorregadio, mole, com arestas cortantes); sem pega ou com pega inadequada [4]']), secao: 'Outros indicadores' },
  sel('mao', 'Posição e movimento da mão e do braço', ['Boa: articulações na faixa média (relaxada), desvios raros; sem postura estática contínua do braço; apoio da mão e do braço quando preciso [0]', 'Restrita: articulações às vezes no limite do movimento, ou postura estática prolongada do braço ocasional [1]', 'Desfavorável: articulações no limite do movimento com frequência, ou postura estática prolongada do braço frequente [2]', 'Ruim: articulações sempre no limite do movimento, ou postura estática prolongada do braço constante [3]'], { ajuda: 'Considere as posições típicas. Desvios raros podem ser ignorados.' }),
  sel('cond', 'Condições de trabalho desfavoráveis', ['Boas: detalhes visíveis, sem ofuscamento, bom clima [0]', 'Restritas: às vezes difícil ver detalhes (ofuscamento ou peças muito pequenas); corrente de ar, frio, umidade ou ruído que atrapalha a concentração [1]', 'Desfavoráveis: essas dificuldades são frequentes [2]']),
  sel('postura', 'Postura e movimento do corpo', ['Alterna sentado, em pé e andando; tronco quase sem flexão, sem rotação nem flexão lateral; cabeça sem extensão nem flexão acentuada; sem alcance acima do ombro ou longe do corpo [0]', 'Predomina sentado ou em pé, anda às vezes; tronco com leve flexão; rotação, flexão lateral, desvio da cabeça ou alcance acima do ombro ou longe do corpo ocasionais [2]', 'Só em pé ou só sentado, sem andar; flexão clara do tronco, ou rotação, flexão lateral, desvio da cabeça ou alcance acima do ombro ou longe do corpo frequentes; liberdade de movimento restrita [4]',
    'Flexão acentuada do tronco, frequente ou prolongada; ajoelhado, agachado ou deitado; rotação, flexão lateral, desvio da cabeça ou alcance acima do ombro ou longe do corpo constantes; postura fixa, com lupa ou microscópio [6]'], { ajuda: 'Use a postura típica. Longe do corpo: mais de 17 cm entre o peito e o meio da mão.' }),
  sel('org', 'Organização do trabalho e distribuição no tempo', ['Boa: a carga física varia com frequência por causa de outras atividades; sem sequência apertada de cargas altas [0]', 'Restrita: a carga física varia pouco; às vezes há sequência apertada de cargas altas [2]', 'Desfavorável: quase sem variação; sequência apertada de cargas altas frequente, com picos [4]']),
];
const NIVEL_MHO = [
  [20, 1, 'carga baixa; sobrecarga física improvável'], [50, 2, 'carga um pouco aumentada; sobrecarga física possível para pessoas com menos resistência; para esse grupo, o redesenho do posto pode ajudar'],
  [100, 3, 'carga bastante aumentada; sobrecarga física possível também para pessoas com resistência normal; avaliar o redesenho do posto'], [Infinity, 4, 'carga alta; sobrecarga física provável; é necessário redesenhar o posto'],
];
const FAIXAS_MHO = 'Nível 1: menos de 20. Nível 2: de 20 a menos de 50. Nível 3: de 50 a menos de 100. Nível 4: 100 ou mais.';
function kimMho(v, fatos = {}) {
  const maos = [['d', 'direita'], ['e', 'esquerda']].map(([s, nome]) => {
    const itens = MHO_FORCA.flatMap(([nivel, , seg, mov], i) => [[seg, 'seg', 'segurar', MHO_SEG], [mov, 'mov', 'mover', MHO_MOV]].filter(x => x[0] && (v[`${x[1]}_${s}${i}`] ?? '') !== '').map(([pts, id, verbo, fx]) => { const k = +v[`${id}_${s}${i}`]; return { i, pts: pts[k], txt: nivel.split(' (')[0].toLowerCase() + ', ' + verbo + ' ' + fx[k].toLowerCase() }; }));
    return { nome, itens, soma: itens.reduce((t, x) => t + x.pts, 0) };
  });
  const faltam = faltando(KIM_MHO, v); if (!maos.some(m => m.itens.length)) faltam.splice(Math.min(faltam.length, num(v.horas) == null ? 1 : 0), 0, 'Força dos dedos e da mão (pelo menos uma linha)');
  const h = num(v.horas); if (h === 0) faltam.unshift('Duração total desta operação no dia de trabalho'); if (faltam.length) return { faltam };
  const mao = maos[1].soma > maos[0].soma ? maos[1] : maos[0], outra = maos.find(m => m !== mao), pf = mao.soma, pg = [0, 2, 4][+v.pega], pm = +v.mao, pc = +v.cond, pp = [0, 2, 4, 6][+v.postura], po = [0, 2, 4][+v.org], pt = Math.min(10, Math.max(1, h));
  const soma = pf + pg + pm + pc + pp + po, arred = x => Math.round(x * 10) / 10, t = arred(soma * pt), [, n, leitura] = NIVEL_MHO.find(([lim]) => t < lim), p1 = x => pontos(arred(x));
  const muda = [[pg, 'Melhorar a pega: cabos, formas e superfícies que pedem menos força.'], [pm, 'Manter as articulações da mão e do braço na faixa média e dar apoio ao braço.'], [pc, 'Melhorar a iluminação, o clima e o ruído.'], [pp, 'Aproximar e ajustar a altura da tarefa e permitir alternar a postura.'], [po, 'Alternar com outras atividades e evitar sequências apertadas.']].filter(x => x[0]).sort((a, b) => b[0] - a[0]).map(([p, a]) => ({ p, acao: a, t: arred((soma - p) * pt) }));
  const acoes = [[pf, 'Reduzir a força, a frequência ou o tempo segurando.'], ...muda.map(x => [x.p, x.acao])].sort((a, b) => b[0] - a[0]).slice(0, 2).map(x => x[1]);
  const visto = id => { const c = KIM_MHO.find(x => x.id === id); return c.opcoes[+v[id] + 1][1]; }, avisos = ['As fronteiras entre as faixas não são rígidas: dependem da técnica de trabalho e das condições.', 'Esta é a versão de 2019, com faixas em 20, 50 e 100 pontos. O KIM de cargas e o de empurrar e puxar, aqui, usam a versão anterior (10, 25 e 50): não compare as pontuações.'];
  if (mao.itens.some(x => x.i >= 4)) avisos.push('Há pico de força ou golpe com a mão: o método recomenda avaliar também as forças do corpo inteiro (KIM-BF), que o app não tem.');
  if (pp === 6) avisos.push('Com esta postura, o método recomenda avaliar também as posturas forçadas (KIM-ABP), que o app não tem.');
  if (fatos.carga >= 3) avisos.push('A operação tem carga de 3 kg ou mais: avalie também com o KIM de movimentação de cargas ou o de empurrar e puxar.');
  if (h > 10) avisos.push('A tabela vai até 10 horas: foi usado o valor de 10 horas.');
  return {
    valor: t, escore: pontos(t), prob: [1, 2, 3, 3][n - 1], acao: n === 1 ? '' : acoes.join(' '), leitura: 'nível do risco ' + n + ': ' + leitura,
    porque: `Força da mão ${mao.nome} (${p1(pf)}) + pega (${pg}) + posição da mão e do braço (${pm}) + condições de trabalho (${pc}) + postura (${pp}) + organização do trabalho (${po}) = ${p1(soma)}, vezes o tempo (${p1(pt)}) = ${pontos(t)}. ${FAIXAS_MHO}`,
    passos: [{ nome: 'Força dos dedos e da mão', visto: 'mão ' + mao.nome + ': ' + mao.itens.map(x => x.txt).join('; ') + (outra.itens.length ? '. Mão ' + outra.nome + ': ' + p1(outra.soma) + ' pontos (vale a maior)' : ''), efeito: p1(pf) + ' pontos' },
      ...[['Transmissão da força e condições de pega', 'pega', pg], ['Posição e movimento da mão e do braço', 'mao', pm], ['Condições de trabalho desfavoráveis', 'cond', pc], ['Postura e movimento do corpo', 'postura', pp], ['Organização do trabalho e distribuição no tempo', 'org', po]].map(([nome, id, p]) => ({ nome, visto: visto(id), efeito: p + ' pontos' })),
      { nome: 'Pontuação do tempo', visto: p1(h) + ' h no dia de trabalho', efeito: 'multiplica por ' + p1(pt) }],
    seMudar: muda.slice(0, 3).map(x => ({ acao: x.acao, de: pontos(t), para: pontos(x.t) })), avisos,
  };
}

// ---------- Liberty Mutual (Snook & Ciriello): forças aceitáveis para empurrar e puxar ----------
const LM_DIST = [[2, [6, 12, 60, 120, 300, 1800, 28800]], [7.5, [15, 22, 60, 120, 300, 1800, 28800]], [15, [25, 35, 60, 120, 300, 1800, 28800]], [30, [60, 120, 300, 1800, 28800]], [45, [60, 120, 300, 1800, 28800]], [60, [120, 300, 1800, 28800]]];
const LM_FREQ = [[6, '6 s'], [12, '12 s'], [15, '15 s'], [22, '22 s'], [25, '25 s'], [35, '35 s'], [60, '1 min'], [120, '2 min'], [300, '5 min'], [1800, '30 min'], [28800, '8 h']];
const LIBERTY = [
  sel('acao', 'Ação', ['Empurrar', 'Puxar']), SEXO,
  { id: 'alt', rotulo: 'Altura da pega (cm)' }, { id: 'dist', rotulo: 'Distância percorrida (m)' },
  sel('freq', 'Frequência de transporte: 1 ação a cada', LM_FREQ.map(x => x[1])),
  { id: 'fi', rotulo: 'Dinamometria: força inicial (kg)' }, { id: 'fm', rotulo: 'Dinamometria: força de manutenção (kg)' },
];
function liberty(v) {
  const faltam = faltando(LIBERTY, v); if (faltam.length) return { faltam };
  const avisos = [], acao = v.acao === '0' ? 'empurrar' : 'puxar', sexo = v.sexo === '1' ? 'Mulheres' : 'Homens', tab = DADOS.liberty[acao][sexo];
  const alt = Object.keys(tab).map(Number).sort((a, b) => Math.abs(a - num(v.alt)) - Math.abs(b - num(v.alt)))[0], d = num(v.dist);
  let gi = LM_DIST.findIndex(([x]) => d <= x); if (gi < 0) { gi = LM_DIST.length - 1; avisos.push('A distância passa de 60 m, o maior valor da tabela: foi usada a coluna de 60 m.'); }
  const [dist, ints] = LM_DIST[gi], s = LM_FREQ[+v.freq][0];
  let ii = ints.filter(x => x <= s).length - 1; if (ii < 0) { ii = 0; avisos.push('A ação é mais frequente que a tabela prevê para essa distância: foi usado o menor intervalo da tabela.'); }
  const col = LM_DIST.slice(0, gi).reduce((t, [, l]) => t + l.length, 0) + ii, li = tab[alt].FI[col], lm = tab[alt].FM[col];
  const fi = num(v.fi), fm = num(v.fm), r = Math.max(fi / li, fm / lm), ok = r <= 1;
  return {
    valor: r, escore: `inicial ${br(fi)} de ${br(li, 0)} kg; manutenção ${br(fm)} de ${br(lm, 0)} kg`, prob: ok ? 1 : 3,
    acao: ok ? '' : 'Reduzir a força: rodas e piso melhores, carga menor ou auxílio mecânico.', leitura: ok ? 'forças dentro do aceitável para 90% da população' : 'força acima do aceitável para 90% da população',
    porque: `Tabela de ${acao}, ${sexo.toLowerCase()}, pega a ${alt} cm, ${String(dist).replace('.', ',')} m, uma ação a cada ${LM_FREQ.find(x => x[0] === ints[ii])[1]}: aceitável até ${br(li, 0)} kg de força inicial e ${br(lm, 0)} kg de manutenção.`,
    passos: [{ nome: 'Força inicial', visto: br(fi) + ' kg', efeito: Math.round(fi / li * 100) + '% do aceitável' }, { nome: 'Força de manutenção', visto: br(fm) + ' kg', efeito: Math.round(fm / lm * 100) + '% do aceitável' }],
    seMudar: [], avisos: [...avisos, 'A altura da pega foi arredondada para a mais próxima da tabela (' + alt + ' cm).'],
  };
}

// ---------- Checklist OCRA: movimentos repetitivos dos membros superiores ----------
const FREQ_COM = [0.5, 1, 2, 3, 4, 5, 6, 7, 8, 9], FREQ_SEM = [0.5, 1, 2, 4, 5, 6, 7, 8, 9, 10];
const REC = [1, 1.05, 1.12, 1.2, 1.33, 1.48, 1.7, 2, 2.5]; // a conferir: não estava visível na planilha
const FORCA = [['Sem uso de força relevante [0]', 0], ['Moderada (Borg 3 - 4): 1/3 do tempo [2]', 2], ['Moderada (Borg 3 - 4): cerca da metade do tempo [4]', 4], ['Moderada (Borg 3 - 4): mais da metade do tempo [6]', 6], ['Moderada (Borg 3 - 4): quase todo o tempo [8]', 8],
  ['Forte ou muito forte (Borg 5 - 6 - 7): 2 segundos a cada 10 minutos [4]', 4], ['Forte ou muito forte (Borg 5 - 6 - 7): 1% do tempo [8]', 8], ['Forte ou muito forte (Borg 5 - 6 - 7): 5% do tempo [16]', 16], ['Forte ou muito forte (Borg 5 - 6 - 7): mais de 10% do tempo (inaceitável) [24]', 24],
  ['Quase máxima (Borg 8 ou mais): 2 segundos a cada 10 minutos [6]', 6], ['Quase máxima (Borg 8 ou mais): 1% do tempo [12]', 12], ['Quase máxima (Borg 8 ou mais): 5% do tempo [24]', 24], ['Quase máxima (Borg 8 ou mais): mais de 10% do tempo (inaceitável) [32]', 32]];
const OMBRO = [['Nenhuma das situações [0]', 0], ['Braços não apoiados sobre o plano de trabalho, levantados durante pelo menos metade do tempo [1]', 1], ['Braços sem apoio quase à altura dos ombros durante cerca de 10% do tempo [2]', 2], ['Braços sem apoio quase à altura dos ombros durante cerca de 1/3 do tempo [6]', 6], ['Braços sem apoio quase à altura dos ombros durante mais da metade do tempo [12]', 12], ['Braços sem apoio quase à altura dos ombros durante quase o tempo todo [24]', 24]];
const TERCO = o => [['Não [0]', 0], ['Durante cerca de 1/3 do tempo [2]', 2], ['Durante mais da metade do tempo [4]', 4], ['Durante quase o tempo todo [8]', 8]];
const lado = (id, rotulo, l, extra = {}) => ['d', 'e'].map(s => sel(id + '_' + s, rotulo + (s === 'd' ? ' – direito' : ' – esquerdo'), l.map(x => x[0]), extra));
const [FORCA_D, FORCA_E] = lado('forca', 'Força (escala de Borg CR-10)', FORCA), [OMBRO_D, OMBRO_E] = lado('ombro', 'Ombro (a)', OMBRO);
const OCRA = [
  { id: 'efetivo', secao: 'Tempos do turno', rotulo: 'Duração do turno – efetivo (min)', ajuda: 'Descontar tempo não dedicado ao trabalho repetitivo. Ex.: DDS.' }, { id: 'pausas', rotulo: 'Pausa efetiva (min)', ajuda: 'Duração total de todas as pausas, exceto a refeição.' },
  { id: 'refeicao', rotulo: 'Pausa p/ refeição (min)', ajuda: 'Se estiver fora do horário de trabalho, não considerar (0).' }, { id: 'naorep', rotulo: 'Trabalhos não repetitivos (min)', ajuda: 'Ex.: limpeza, abastecimento, setup, preparar equipamentos.' },
  { id: 'ciclos', rotulo: 'Nº de ciclos ou peças por turno (efetivo)' },
  { id: 'acoes_d', secao: 'Fator frequência', rotulo: 'Nº de ações técnicas contadas no ciclo – direito' }, { id: 'acoes_e', rotulo: 'Nº de ações técnicas contadas no ciclo – esquerdo' },
  sel('interr', 'Possibilidade de breves interrupções', ['Sim', 'Não (ritmo totalmente imposto pela máquina)']),
  ...lado('est', 'Ações técnicas estáticas: objeto em preensão estática', [['Por menos de 50% do tempo de ciclo [0]', 0], ['Pelo menos 5 segundos, que ocupa 2/3 do tempo de ciclo [2,5]', 2.5], ['Pelo menos 5 segundos, que ocupa 3/3 do tempo de ciclo [4,5]', 4.5]]),
  { ...sel('horas', 'Quantidade de horas sem recuperação adequada', ['0', '1', '2', '3', '4', '5', '6', '7', '8']), secao: 'Fator recuperação', ajuda: 'Os 60 minutos antes da refeição e os últimos 60 minutos de trabalho são considerados recuperados.' },
  { ...FORCA_D, secao: 'Fator força' }, FORCA_E,
  { ...OMBRO_D, secao: 'Fator postura e movimentos inadequados' }, OMBRO_E, sel('cabeca', 'Mãos trabalham acima da altura da cabeça?', ['Não', 'Sim (dobrar os valores do ombro)']),
  ...lado('cot', 'Cotovelo (b): amplos movimentos de flexo-extensão ou prono-supinação, movimentos bruscos', TERCO()), ...lado('pun', 'Punho (c): desvios extremos ou posições incômodas (amplas flexões ou extensões ou amplos desvios laterais)', TERCO()),
  ...lado('mao', 'Mãos e dedos (d): pinch, preensão palmar, grip ou outras preensões comparáveis', TERCO()), sel('estereo', 'Estereotipia', ['Não', 'Moderada: gestos idênticos durante mais da metade do tempo, ou tempo de ciclo entre 8 e 15 segundos [1,5]', 'Elevada: gestos idênticos quase o tempo todo, ou tempo de ciclo inferior a 8 segundos [3]']),
  { ...sel('fis', 'Fatores físicos (a)', ['Nenhum [0]', 'Luvas inadequadas, movimentos bruscos ou contragolpes, impactos repetidos, superfícies frias, ferramentas vibratórias, compressões ou trabalhos de precisão [2]', 'Um ou mais fatores complementares que ocupam quase o tempo todo [3]', 'Ferramentas com elevado conteúdo de vibrações (ex.: martelo pneumático, lixadeira) [4]']), secao: 'Fatores de risco complementares' },
  sel('org', 'Fatores organizacionais (b)', ['Nenhum [0]', 'Ritmos determinados pela máquina, mas existem áreas de "pulmão" [1]', 'Ritmos completamente determinados pela máquina [2]']),
];
const OCRA_NIVEL = [[7.5, 1, 'aceitável (verde); índice OCRA até 2,2'], [11, 1, 'muito leve (amarela); índice OCRA de 2,3 a 3,5'], [14, 2, 'leve (vermelha leve); índice OCRA de 3,6 a 4,5'], [22.5, 3, 'médio (vermelha média); índice OCRA de 4,6 a 9,0'], [Infinity, 3, 'elevado (violeta); índice OCRA de 9,1 ou mais']];
function ocra(v) {
  const faltam = faltando(OCRA, v); if (faltam.length) return { faltam: faltam.length > 5 ? [faltam.length + ' respostas'] : faltam };
  const liq = num(v.efetivo) - num(v.pausas) - num(v.refeicao) - num(v.naorep), avisos = [];
  if (liq <= 0 || !num(v.ciclos)) return { faltam: ['Tempos do turno e ciclos que deem tempo líquido positivo'] };
  const ciclo = liq * 60 / num(v.ciclos), fator = liq <= 120 ? 0.5 : liq <= 180 ? 0.65 : liq <= 240 ? 0.75 : liq <= 300 ? 0.85 : liq <= 360 ? 0.925 : liq <= 420 ? 0.95 : liq <= 480 ? 1 : 1.5;
  if (liq < 60) avisos.push('Tempo líquido menor que 60 min: a tabela começa em 60; foi usado o fator 0,5.');
  const rec = REC[+v.horas], compl = [0, 2, 3, 4][+v.fis] + [0, 1, 2][+v.org], est = [0, 1.5, 3][+v.estereo];
  const conta = s => {
    const apm = num(v['acoes_' + s]) * 60 / ciclo, i = Math.floor((apm - 22.5) / 5), din = apm < 22.5 ? 0 : i > 9 ? 10 : (v.interr === '0' ? FREQ_COM : FREQ_SEM)[i];
    const fr = Math.max(din, [0, 2.5, 4.5][+v['est_' + s]]), fo = FORCA[+v['forca_' + s]][1];
    const po = Math.max(OMBRO[+v['ombro_' + s]][1] * (v.cabeca === '1' ? 2 : 1), ...['cot', 'pun', 'mao'].map(k => [0, 2, 4, 8][+v[k + '_' + s]])) + est;
    const intr = (fr + fo + po + compl) * rec; return { s, apm, fr, fo, po, intr, final: intr * fator };
  };
  const d = conta('d'), e = conta('e'), x = d.final >= e.final ? d : e, ladoTxt = x.s === 'd' ? 'direito' : 'esquerdo', [, prob, leitura] = OCRA_NIVEL.find(([l]) => x.final <= l);
  const parte = [['Frequência', x.fr, 'Reduzir as ações por ciclo ou o ritmo.'], ['Força', x.fo, 'Reduzir a força: ferramentas, gabaritos e peças melhores.'], ['Postura', x.po, 'Trabalhar com os braços mais baixos e o punho reto.'], ['Complementares', compl, 'Rever luvas, vibração, frio e ritmo da máquina.']].sort((a, b) => b[1] - a[1]);
  return {
    valor: x.final, escore: br(x.final) + ' (lado ' + ladoTxt + ')', prob, acao: prob === 1 ? '' : parte.slice(0, 2).filter(q => q[1] > 0).map(q => q[2]).join(' '), leitura,
    porque: `Lado ${ladoTxt}: (frequência ${br(x.fr)} + força ${br(x.fo, 0)} + postura ${br(x.po)} + complementares ${br(compl, 0)}) × multiplicador de recuperação ${String(rec).replace('.', ',')} = pontuação intrínseca ${br(x.intr)}; vezes o fator de correção do tempo líquido (${br(liq, 0)} min) ${String(fator).replace('.', ',')} = ${br(x.final)}. Direito ${br(d.final)}, esquerdo ${br(e.final)}.`,
    passos: [{ nome: 'Tempo líquido de trabalho repetitivo', visto: br(liq, 0) + ' min; ciclo de ' + br(ciclo) + ' s', efeito: 'multiplica por ' + String(fator).replace('.', ',') },
      { nome: 'Fator frequência', visto: br(x.apm) + ' ações por minuto', efeito: br(x.fr) }, { nome: 'Fator força', visto: FORCA[+v['forca_' + x.s]][0], efeito: br(x.fo, 0) },
      { nome: 'Fator postura', visto: 'valor mais alto entre ombro, cotovelo, punho, mãos e dedos, mais a estereotipia', efeito: br(x.po) }, { nome: 'Fatores complementares', visto: 'fatores físicos (a) e organizacionais (b)', efeito: br(compl, 0) },
      { nome: 'Multiplicador de recuperação', visto: v.horas + ' h sem recuperação adequada', efeito: 'multiplica por ' + String(rec).replace('.', ',') }],
    seMudar: [], avisos: [...avisos, 'Multiplicador de recuperação da tabela padrão do checklist OCRA (a planilha não mostra a tabela): a conferir.'],
  };
}

// ---------- ERGOS: carga mental (fatores cognitivos) ----------
let grupo = '';
const ERGOS = DADOS.ergos.map((q, i) => { const c = { ...sel('q' + i, q.pergunta, q.opcoes.map(o => o[0])), ...(q.grupo !== grupo ? { secao: q.grupo } : {}) }; grupo = q.grupo; return c; });
function ergos(v) {
  const faltam = faltando(ERGOS, v); if (faltam.length) return { faltam: faltam.length > 4 ? [faltam.length + ' perguntas'] : faltam };
  const por = {}; DADOS.ergos.forEach((q, i) => { por[q.grupo] = (por[q.grupo] || 0) + q.opcoes[+v['q' + i]][1]; });
  const soma = Object.values(por).reduce((a, b) => a + b, 0), t = Math.round(soma * 0.83 * 100) / 100, n = t <= 30 ? 1 : t <= 60 ? 2 : 3;
  const top = Object.entries(por).sort((a, b) => b[1] - a[1]).filter(x => x[1] > 0).slice(0, 2).map(x => x[0].toLowerCase());
  return {
    valor: t, escore: br(t, 2).replace(/,00$/, ''), prob: n, acao: n === 3 ? 'Medidas para reduzir a carga mental, começando por: ' + top.join(' e ') + '.' : '',
    leitura: ['satisfatório: as condições são adequadas, sem risco em potencial', 'aceitável: é improvável que afete a saúde; manter o controle sistemático', 'deve melhorar: são necessárias medidas corretivas'][n - 1],
    porque: `Soma das respostas (${soma}) vezes 0,83 = ${br(t, 2)}. De 0 a 30: satisfatório. De 31 a 60: aceitável. De 61 a 100: deve melhorar.`,
    passos: Object.entries(por).map(([g, p]) => ({ nome: g, visto: '', efeito: p + ' pontos' })), seMudar: [], avisos: [],
  };
}

export const NOVAS = {
  rodgers: { nome: 'Suzanne Rodgers', titulo: 'Suzanne Rodgers (Muscle Fatigue Analysis)', serve: 'Define a prioridade de cada região pelo nível, pela duração e pela frequência do esforço.', estruturas: 'Pescoço, ombros, tronco, membros superiores e inferiores', campos: RODGERS, calcular: rodgers,
    ref: 'Rodgers, S. H. (1992). A functional job evaluation technique. Occupational Medicine: State of the Art Reviews, 7(4):679-711. Rodgers, S. H. (1988). Job evaluation in worker fitness determination. Occupational Medicine: State of the Art Reviews, 3(2):219-239.',
    info: 'Preencha só as partes do corpo que importam na tarefa. Esforço: 1 baixo, 2 moderado, 3 pesado. Duração: 1 (menos de 6 s), 2 (6 a 20 s), 3 (20 a 30 s), 4 (mais de 30 s). Frequência: 1 (menos de 1 por minuto), 2 (1 a 5), 3 (mais de 5 a 15), 4 (mais de 15). As três notas formam um número (por exemplo, 322) que a matriz transforma em prioridade: baixo, moderado, alto ou muito alto. N/A quer dizer combinação impossível.' },
  kim_lhc: { nome: 'KIM – Movimentação de Cargas', titulo: 'KIM: movimentação manual de cargas', serve: 'Avaliação das operações de movimentação manual baseada em indicadores-chave.', estruturas: 'Coluna lombar e corpo inteiro', campos: KIM_LHC, calcular: misto(kimLhc), rotuloEscore: 'Pontuação total do risco ',
    ref: 'BAuA e LASI (2001). Avaliação das operações de movimentação manual baseada em indicadores-chave (KIM). Bundesanstalt für Arbeitsschutz und Arbeitsmedizin; Länderausschuss für Arbeitsschutz und Sicherheitstechnik.',
    info: '(Pontuação da carga + postura + condições de trabalho) × pontuação do tempo = pontuação total do risco. ' + FAIXAS_KIM },
  kim_pp: { nome: 'KIM – Empurrar e Puxar', titulo: 'KIM: empurrar e puxar', serve: 'Avaliação das operações de empurrar e puxar baseada em indicadores-chave.', estruturas: 'Corpo inteiro', campos: KIM_PP, calcular: misto(kimPp), rotuloEscore: 'Pontuação total do risco ',
    ref: 'BAuA e LASI (2001). Avaliação das operações de empurrar e puxar baseada em indicadores-chave (KIM). Bundesanstalt für Arbeitsschutz und Arbeitsmedizin; Länderausschuss für Arbeitsschutz und Sicherheitstechnik.',
    info: '(Pontuação do equipamento de transporte + velocidade do movimento + postura + condições de trabalho) × pontuação do tempo; para mulheres, × 1,3. ' + FAIXAS_KIM + ' Combinações sem número na tabela devem ser evitadas.' },
  kim_mho: { nome: 'KIM MHO – Operações Manuais', titulo: 'KIM MHO: operações manuais repetitivas', serve: 'Avalia trabalho repetitivo e força dos dedos, das mãos e dos braços, com peças de até cerca de 3 kg. Ex.: montar, costurar, separar, cortar, passar no caixa.', estruturas: 'Membros superiores (dedos, mãos e braços)', campos: KIM_MHO, calcular: kimMho, rotuloEscore: 'Pontuação total do risco ',
    ref: 'BAuA (2019). Key Indicator Method for assessing and designing physical workloads during Manual Handling Operations (KIM-MHO). Bundesanstalt für Arbeitsschutz und Arbeitsmedizin.',
    info: '(Força + pega + posição da mão e do braço + condições de trabalho + postura + organização do trabalho) × pontuação do tempo. Na força, marque só o que ocorre em um minuto típico. O app soma cada mão e vale a maior: se já souber qual é a mais exigida, preencha só essa. Acima de 90 movimentos por minuto a tabela não cobre. ' + FAIXAS_MHO },
  liberty: { nome: 'Liberty Mutual (Snook & Ciriello)', titulo: 'Liberty Mutual Tables (Snook & Ciriello): puxar e empurrar', serve: 'Tabelas psicofísicas: compara a dinamometria com a força máxima, percentil 90%.', estruturas: 'Membros superiores e coluna', campos: LIBERTY, calcular: misto(liberty),
    ref: 'ISO 11228-2:2007 Ergonomics – Manual handling – Pushing and pulling. Liberty Mutual Insurance, Manual materials handling guidelines. Ciriello, V. M.; Snook, S. H.; Hughes, G. (1993). Further studies of psychophysically determined maximum acceptable weights and forces. Human Factors.',
    info: 'Com o sexo, a altura da pega, a distância e a frequência, a tabela dá a força inicial e a de manutenção máximas aceitáveis (percentil 90). A distância usa a coluna igual ou maior; a frequência, o intervalo igual ou menor; a altura, a mais próxima.' },
  ocra: { nome: 'Checklist OCRA', titulo: 'Checklist OCRA: movimentos repetitivos', serve: 'Avalia o risco de lesão por repetição nos membros superiores, lado a lado.', estruturas: 'Membros superiores', campos: OCRA, calcular: ocra, rotuloEscore: 'Pontuação ',
    ref: 'Colombini, D. Método OCRA para análise e a prevenção do risco por movimentos repetitivos. São Paulo: LTr, 2008. Colombini, D.; Occhipinti, E. et al. Atualização Checklist OCRA, EPM, 2013.',
    info: 'Pontuação intrínseca = (frequência + força + postura + complementares) × multiplicador de recuperação. Pontuação final = pontuação intrínseca × fator de correção do tempo líquido de trabalho repetitivo. Até 7,5: aceitável (verde). 7,6 a 11: muito leve (amarela). 11,1 a 14: leve (vermelha leve). 14,1 a 22,5: médio (vermelha média). 22,6 ou mais: elevado (violeta). Vale o pior lado.' },
  ergos: { nome: 'ERGOS – Carga Mental', titulo: 'ERGOS: carga mental', serve: 'Avalia os fatores cognitivos e organizacionais da carga mental.', estruturas: 'Carga mental (fatores cognitivos)', campos: ERGOS, calcular: ergos, rotuloEscore: 'Pontuação ',
    ref: 'La valoración de la Carga Mental según el método ERGOS. Empresa Nacional de Siderurgia – ENSIDESA, 1989.',
    info: 'Soma das respostas × 0,83. De 0 a 30: satisfatório. De 31 a 60: aceitável. De 61 a 100: deve melhorar.' },
};
