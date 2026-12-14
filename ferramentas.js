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
const SEXO = sel('sexo', 'Quem faz a tarefa', ['Homens', 'Mulheres']);
const NIVEL_KIM = [
  [10, 1, 'sobrecarga leve; é improvável haver sobrecarga física'],
  [25, 2, 'sobrecarga moderada; provável para pessoas com menos força, para quem vale reavaliar o posto'],
  [50, 3, 'sobrecarga alta; provável para pessoas normais; recomenda-se reavaliar o posto'],
  [Infinity, 4, 'sobrecarga muito elevada; é necessário reavaliar o posto'],
];
const kimNivel = t => NIVEL_KIM.find(([lim]) => t < lim);
const FAIXAS_KIM = 'Nível 1: menos de 10. Nível 2: de 10 a menos de 25. Nível 3: de 25 a menos de 50. Nível 4: 50 ou mais.';

// ---------- Suzanne Rodgers: análise de fadiga muscular ----------
const RG = DADOS.rodgers_regioes; // [região, baixo, moderado, pesado]
const REGIOES = [['pesc', 'Pescoço', 0], ['omb_d', 'Ombro direito', 1], ['omb_e', 'Ombro esquerdo', 1], ['tro', 'Tronco', 2], ['bra_d', 'Braço e antebraço direito', 3], ['bra_e', 'Braço e antebraço esquerdo', 3],
  ['pun_d', 'Punho, mão e dedos direito', 4], ['pun_e', 'Punho, mão e dedos esquerdo', 4], ['per_d', 'Perna e joelho direito', 5], ['per_e', 'Perna e joelho esquerdo', 5], ['pe_d', 'Tornozelo, pé e dedos direito', 6], ['pe_e', 'Tornozelo, pé e dedos esquerdo', 6]];
const VAZIO_RG = ['', 'Não avaliado'];
const RODGERS = REGIOES.flatMap(([id, nome, i]) => [
  { id: id + '_e', secao: nome, rotulo: nome + ': nível do esforço', opcional: true, ajuda: `Baixo: ${RG[i][1]} Moderado: ${RG[i][2]} Pesado: ${RG[i][3]}`, opcoes: [VAZIO_RG, ['0', 'Baixo (1)'], ['1', 'Moderado (2)'], ['2', 'Pesado (3)']] },
  { id: id + '_d', rotulo: nome + ': duração do esforço', opcional: true, opcoes: [VAZIO_RG, ['0', 'Menos de 6 s (1)'], ['1', '6 a 20 s (2)'], ['2', '20 a 30 s (3)'], ['3', 'Mais de 30 s (4)']] },
  { id: id + '_f', rotulo: nome + ': frequência do esforço', opcional: true, opcoes: [VAZIO_RG, ['0', 'Menos de 1 por minuto (1)'], ['1', '1 a 5 por minuto (2)'], ['2', 'Mais de 5 a 15 por minuto (3)'], ['3', 'Mais de 15 por minuto (4)']] },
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
    leitura: ['baixo risco de fadiga muscular', 'risco moderado de fadiga muscular', 'risco alto de fadiga muscular', 'risco muito alto de fadiga muscular'][pior],
    porque: 'Cada parte do corpo recebe três notas (esforço, duração e frequência). Juntas formam um número de três dígitos, que a matriz da planilha transforma em prioridade. Vale a pior parte.',
    passos: aval.map(a => ({ nome: a.nome, visto: 'pontuação ' + a.pts, efeito: a.nivel === 'N/A' ? 'N/A: combinação de duração e frequência que não existe' : a.nivel })),
    seMudar: [], avisos: [...(na.length ? ['N/A em ' + na.join(', ') + ': essa combinação de duração e frequência não é possível.'] : []), 'Matriz copiada da planilha da ergonomista; a conferir com o artigo original (Rodgers, 1992).'],
  };
}

// ---------- KIM: movimentação manual de cargas (levantar, segurar, transportar) ----------
const TEMPO_PTS = [1, 2, 4, 6, 8, 10];
const KIM_LHC = [
  sel('tipo', 'Tipo de operação', ['Elevar ou deslocar (menos de 5 s cada)', 'Segurar (mais de 5 s)', 'Transportar (mais de 5 m)']),
  sel('tempo', 'Quanto no dia de trabalho', ['Menos de 10 vezes; ou menos de 5 min segurando; ou menos de 300 m', '10 a menos de 40 vezes; ou 5 a 15 min; ou 300 m a menos de 1 km', '40 a menos de 200 vezes; ou 15 min a menos de 1 h; ou 1 a menos de 4 km',
    '200 a menos de 500 vezes; ou 1 h a menos de 2 h; ou 4 a menos de 8 km', '500 a menos de 1000 vezes; ou 2 h a menos de 4 h; ou 8 a menos de 16 km', '1000 vezes ou mais; ou 4 h ou mais; ou 16 km ou mais'],
  { ajuda: 'Use a medida do tipo de operação: vezes por dia (elevar), tempo total segurando (segurar) ou distância total no dia (transportar).' }),
  SEXO,
  { id: 'carga', rotulo: 'Carga efetiva (kg)', ajuda: 'A força real para mover a carga, que nem sempre é o peso. Ao inclinar uma caixa, por exemplo, conta só metade do peso. Em branco, usa o peso das Perguntas.', opcional: true },
  sel('postura', 'Postura e posição da carga', ['Tronco ereto, sem flexão; carga próxima ao corpo', 'Tronco ligeiramente flexionado à frente ou em rotação; carga um pouco distante do corpo', 'Tronco em flexão e rotação; carga distante do corpo ou acima do ombro',
    'Tronco em flexão e rotação ao mesmo tempo; carga muito distante; pouca estabilidade em pé; agachado ou ajoelhado'], { ajuda: 'Use a posição típica, não a mais extrema.' }),
  sel('cond', 'Condições de trabalho', ['Boas: espaço suficiente, sem obstáculos, piso e iluminação adequados', 'Espaço restrito, piso desnivelado, pouca luz ou outras condições desfavoráveis', 'Espaço muito limitado ou carga instável (por exemplo, mover pacientes)']),
];
function kimLhc(v, fatos = {}) {
  const c = num(v.carga) ?? (typeof fatos.carga === 'number' ? fatos.carga : null);
  const faltam = faltando(KIM_LHC, v); if (c == null) faltam.splice(Math.min(faltam.length, 2), 0, 'Carga efetiva'); if (faltam.length) return { faltam };
  const m = v.sexo === '1', pc = m ? (c < 5 ? 1 : c < 10 ? 2 : c < 15 ? 4 : c < 25 ? 7 : 25) : (c < 10 ? 1 : c < 20 ? 2 : c < 30 ? 4 : c < 40 ? 7 : 25);
  const pp = [1, 2, 4, 8][+v.postura], pd = [0, 1, 2][+v.cond], pt = TEMPO_PTS[+v.tempo], soma = pc + pp + pd, t = soma * pt, [, n, leitura] = kimNivel(t);
  const muda = [[pp > 1, 'Manter o tronco ereto e a carga perto do corpo.', (pc + 1 + pd) * pt], [pd > 0, 'Melhorar o espaço, o piso e a iluminação.', (pc + pp) * pt], [+v.tempo > 0, 'Reduzir a quantidade, o tempo ou a distância no dia.', soma * TEMPO_PTS[+v.tempo - 1]]].filter(x => x[0] && x[2] < t).sort((a, b) => a[2] - b[2]);
  return {
    valor: t, escore: String(t), prob: [1, 2, 3, 3][n - 1], acao: n === 1 ? '' : muda.slice(0, 2).map(x => x[1]).join(' ') || 'Reduzir a carga.', leitura: 'nível ' + n + ': ' + leitura,
    porque: `Carga (${pc}) + postura (${pp}) + condições (${pd}) = ${soma}, vezes o tempo (${pt}) = ${t}. ${FAIXAS_KIM}`,
    passos: [{ nome: 'Carga efetiva', visto: br(c) + ' kg, ' + (m ? 'mulheres' : 'homens') + (num(v.carga) == null ? ' (peso das Perguntas)' : ''), efeito: pc + ' pontos' }, { nome: 'Postura', visto: KIM_LHC[4].opcoes[+v.postura + 1][1], efeito: pp + ' pontos' },
      { nome: 'Condições', visto: KIM_LHC[5].opcoes[+v.cond + 1][1], efeito: pd + ' pontos' }, { nome: 'Tempo', visto: KIM_LHC[1].opcoes[+v.tempo + 1][1], efeito: 'multiplica por ' + pt }],
    seMudar: muda.slice(0, 3).map(x => ({ acao: x[1], de: String(t), para: String(x[2]) })),
    avisos: ['As fronteiras entre as faixas não são rígidas: dependem da técnica de trabalho e das condições.'],
  };
}

// ---------- KIM: empurrar e puxar ----------
const ROLAR = [[0.5, 0.5, 0.5, 0.5, 0.5], [1, 1, 1, 1, 1], [1.5, 2, 2, 1.5, 2], [2, 4, 3, 2, 4], [3, null, 4, 3, null], [4, null, 5, 4, null], [5, null, null, 5, null], [null, null, null, null, null]];
const FX_ROLAR = [50, 100, 200, 300, 400, 600, 1000, Infinity];
const KIM_PP = [
  sel('tempo', 'Quanto no dia de trabalho', ['Menos de 10 vezes; ou menos de 300 m', '10 a menos de 40 vezes; ou 300 m a menos de 1 km', '40 a menos de 200 vezes; ou 1 a menos de 4 km', '200 a menos de 500 vezes; ou 4 a menos de 8 km', '500 a menos de 1000 vezes; ou 8 a menos de 16 km', '1000 vezes ou mais; ou 16 km ou mais'],
    { ajuda: 'Até 5 m de distância (ou com pausas frequentes): vezes por dia. Acima de 5 m: distância total no dia.' }),
  SEXO,
  sel('mov', 'Como a carga se move', ['Rolando (com rodas ou rolada)', 'Deslizando (arrastada)']),
  { id: 'massa', rotulo: 'Massa a mover (kg)' },
  sel('equip', 'Equipamento de transporte (se rola)', ['Sem auxílio: a carga é rolada', 'Carrinho de mão', 'Base com rodízios, carros de transporte, trolleys', 'Transpaleteira, racks com rodízios, mesas transportadoras', 'Ponte rolante, balancim, manipulador'], { opcional: true }),
  sel('prec', 'Precisão do posicionamento', ['Baixa: sem distância definida; a carga pode rolar até parar', 'Alta: a carga deve ser posicionada e parada com precisão; muda muito de direção']),
  sel('vel', 'Velocidade do movimento', ['Lenta (menos de 0,8 m/s)', 'Rápida (0,8 a 1,3 m/s)'], { ajuda: 'Andar normal é cerca de 1 m/s.' }),
  sel('postura', 'Postura', ['Tronco ereto, não flexionado', 'Tronco ligeiramente flexionado à frente ou em rotação (puxa com um lado)', 'Corpo baixo, inclinado na direção do movimento, ou ajoelhado', 'Tronco em flexão e rotação ao mesmo tempo'], { ajuda: 'Use a posição típica. Ignore a inclinação maior só ao arrancar ou frear.' }),
  sel('cond', 'Condições de trabalho', ['Boas: piso plano, sem obstáculos, rodas em bom estado', 'Restritas: piso sujo ou irregular, inclinação suave, alguns obstáculos, rodas gastas', 'Difíceis: piso sem pavimento, buracos, desníveis, inclinação; o carrinho roda com dificuldade',
    'Complicadas: degraus, escadas, inclinação acima de 5 graus, ou restritas e difíceis juntas']),
];
function kimPp(v) {
  const faltam = faltando(KIM_PP, v); if (v.mov === '0' && (v.equip ?? '') === '') faltam.push('Equipamento de transporte'); if (faltam.length) return { faltam };
  const ms = num(v.massa), rola = v.mov === '0';
  const pm = rola ? ROLAR[FX_ROLAR.findIndex(l => ms < l)][+v.equip] : ms < 10 ? 1 : ms < 25 ? 2 : ms < 50 ? 4 : null;
  if (pm == null) return { valor: Infinity, escore: 'fora da tabela', prob: 3, acao: 'Usar outro equipamento ou dividir a carga.', leitura: 'esta combinação de massa e ' + (rola ? 'equipamento' : 'deslizamento') + ' deve ser evitada: as forças podem passar da capacidade da pessoa',
    porque: 'A tabela do método não dá pontuação para esta combinação.', passos: [], seMudar: [], avisos: [] };
  const pv = [[1, 2], [2, 4]][+v.prec][+v.vel], pp = [1, 2, 4, 8][+v.postura], pd = [0, 2, 4, 8][+v.cond], pt = TEMPO_PTS[+v.tempo], soma = pm + pv + pp + pd, f = v.sexo === '1' ? 1.3 : 1, t = Math.round(soma * pt * f * 10) / 10, [, n, leitura] = kimNivel(t);
  const muda = [[pp > 1, 'Manter o tronco ereto ao empurrar ou puxar.', (pm + pv + 1 + pd) * pt * f], [pd > 0, 'Melhorar o piso, tirar obstáculos e manter as rodas em bom estado.', (pm + pv + pp) * pt * f], [pv > 1, 'Reduzir a velocidade ou a exigência de precisão.', (pm + 1 + pp + pd) * pt * f]].filter(x => x[0] && x[2] < t).sort((a, b) => a[2] - b[2]);
  return {
    valor: t, escore: br(t), prob: [1, 2, 3, 3][n - 1], acao: n === 1 ? '' : muda.slice(0, 2).map(x => x[1]).join(' ') || 'Reduzir a massa ou usar um equipamento melhor.', leitura: 'nível ' + n + ': ' + leitura,
    porque: `Massa e equipamento (${String(pm).replace('.', ',')}) + velocidade (${pv}) + postura (${pp}) + condições (${pd}) = ${String(soma).replace('.', ',')}, vezes o tempo (${pt})${f > 1 ? ', vezes 1,3 (mulheres)' : ''} = ${br(t)}. ${FAIXAS_KIM}`,
    passos: [{ nome: 'Massa e equipamento', visto: br(ms, 0) + ' kg, ' + (rola ? KIM_PP[4].opcoes[+v.equip + 1][1].toLowerCase() : 'deslizando'), efeito: String(pm).replace('.', ',') + ' pontos' }, { nome: 'Precisão e velocidade', visto: KIM_PP[5].opcoes[+v.prec + 1][1].split(':')[0].toLowerCase() + ', ' + KIM_PP[6].opcoes[+v.vel + 1][1].toLowerCase(), efeito: pv + ' pontos' },
      { nome: 'Postura', visto: KIM_PP[7].opcoes[+v.postura + 1][1], efeito: pp + ' pontos' }, { nome: 'Condições', visto: KIM_PP[8].opcoes[+v.cond + 1][1].split(':')[0], efeito: pd + ' pontos' }, { nome: 'Tempo', visto: KIM_PP[0].opcoes[+v.tempo + 1][1], efeito: 'multiplica por ' + pt }],
    seMudar: muda.slice(0, 3).map(x => ({ acao: x[1], de: br(t), para: br(x[2]) })), avisos: ['As fronteiras entre as faixas não são rígidas: dependem da técnica de trabalho e das condições.'],
  };
}

// ---------- Liberty Mutual (Snook & Ciriello): forças aceitáveis para empurrar e puxar ----------
const LM_DIST = [[2, [6, 12, 60, 120, 300, 1800, 28800]], [7.5, [15, 22, 60, 120, 300, 1800, 28800]], [15, [25, 35, 60, 120, 300, 1800, 28800]], [30, [60, 120, 300, 1800, 28800]], [45, [60, 120, 300, 1800, 28800]], [60, [120, 300, 1800, 28800]]];
const LM_FREQ = [[6, '6 s'], [12, '12 s'], [15, '15 s'], [22, '22 s'], [25, '25 s'], [35, '35 s'], [60, '1 min'], [120, '2 min'], [300, '5 min'], [1800, '30 min'], [28800, '8 h']];
const LIBERTY = [
  sel('acao', 'Ação', ['Empurrar', 'Puxar']), SEXO,
  { id: 'alt', rotulo: 'Altura da pega (cm)', ajuda: 'Do chão até as mãos.' }, { id: 'dist', rotulo: 'Distância percorrida (m)' },
  sel('freq', 'Uma ação a cada', LM_FREQ.map(x => x[1])),
  { id: 'fi', rotulo: 'Força inicial medida (kg)', ajuda: 'Com dinamômetro: a força para tirar a carga do lugar.' }, { id: 'fm', rotulo: 'Força de manutenção medida (kg)', ajuda: 'Com dinamômetro: a força para manter a carga em movimento.' },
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
const FORCA = [['Sem força relevante', 0], ['Moderada (Borg 3 e 4), 1/3 do tempo', 2], ['Moderada, cerca de metade do tempo', 4], ['Moderada, mais da metade do tempo', 6], ['Moderada, quase todo o tempo', 8],
  ['Forte ou muito forte (Borg 5 a 7), 2 s a cada 10 min', 4], ['Forte, 1% do tempo', 8], ['Forte, 5% do tempo', 16], ['Forte, mais de 10% do tempo (inaceitável)', 24],
  ['Quase máxima (Borg 8 ou mais), 2 s a cada 10 min', 6], ['Quase máxima, 1% do tempo', 12], ['Quase máxima, 5% do tempo', 24], ['Quase máxima, mais de 10% do tempo (inaceitável)', 32]];
const OMBRO = [['Braços apoiados ou abaixo do ombro', 0], ['Braços sem apoio, levantados pelo menos metade do tempo', 1], ['Quase na altura do ombro, cerca de 10% do tempo', 2], ['Quase na altura do ombro, cerca de 1/3 do tempo', 6], ['Quase na altura do ombro, mais da metade do tempo', 12], ['Quase na altura do ombro, quase o tempo todo', 24]];
const TERCO = o => [['Não', 0], ['Cerca de 1/3 do tempo', 2], ['Mais da metade do tempo', 4], ['Quase o tempo todo', 8]];
const lado = (id, rotulo, l, extra = {}) => ['d', 'e'].map(s => sel(id + '_' + s, rotulo + (s === 'd' ? ' – direito' : ' – esquerdo'), l.map(x => x[0]), extra));
const [FORCA_D, FORCA_E] = lado('forca', 'Força (escala de Borg)', FORCA), [OMBRO_D, OMBRO_E] = lado('ombro', 'Ombro', OMBRO);
const OCRA = [
  { id: 'efetivo', secao: 'Tempos do turno', rotulo: 'Duração efetiva do turno (min)', ajuda: 'Desconte o que não é trabalho, como o DDS.' }, { id: 'pausas', rotulo: 'Pausas (min)', ajuda: 'Todas as pausas, sem a refeição.' },
  { id: 'refeicao', rotulo: 'Refeição dentro do turno (min)', ajuda: 'Se for fora do horário de trabalho, ponha 0.' }, { id: 'naorep', rotulo: 'Trabalho não repetitivo (min)', ajuda: 'Limpeza, abastecimento, setup, preparar equipamento.' },
  { id: 'ciclos', rotulo: 'Ciclos ou peças por turno' },
  { id: 'acoes_d', secao: 'Frequência', rotulo: 'Ações técnicas por ciclo – direito' }, { id: 'acoes_e', rotulo: 'Ações técnicas por ciclo – esquerdo' },
  sel('interr', 'Dá para fazer breves interrupções?', ['Sim', 'Não: ritmo totalmente imposto pela máquina']),
  ...lado('est', 'Preensão estática', [['Menos de 50% do ciclo', 0], ['Pelo menos 5 s, ocupando 2/3 do ciclo', 2.5], ['Pelo menos 5 s, ocupando o ciclo todo', 4.5]]),
  { ...sel('horas', 'Horas sem recuperação adequada', ['0', '1', '2', '3', '4', '5', '6', '7', '8']), secao: 'Recuperação', ajuda: 'Conte a última hora antes da refeição e a última do turno como recuperadas.' },
  { ...FORCA_D, secao: 'Força' }, FORCA_E,
  { ...OMBRO_D, secao: 'Postura' }, OMBRO_E, sel('cabeca', 'Mãos acima da cabeça?', ['Não', 'Sim (dobra a nota do ombro)']),
  ...lado('cot', 'Cotovelo: flexão, extensão ou prono-supinação amplas ou bruscas', TERCO()), ...lado('pun', 'Punho: desvios extremos ou posições incômodas', TERCO()),
  ...lado('mao', 'Mãos e dedos: pinça, preensão palmar ou em gancho', TERCO()), sel('estereo', 'Estereotipia (gestos idênticos repetidos)', ['Não', 'Moderada: mais da metade do tempo, ou ciclo de 8 a 15 s', 'Elevada: quase o tempo todo, ou ciclo menor que 8 s']),
  { ...sel('fis', 'Fatores físicos complementares', ['Nenhum', 'Um deles mais da metade do tempo (luvas ruins, arranques, golpes, frio, vibração, compressão, precisão)', 'Um ou mais quase o tempo todo', 'Ferramenta com vibração elevada (martelete, lixadeira)']), secao: 'Fatores complementares' },
  sel('org', 'Fatores organizacionais', ['Nenhum', 'Ritmo da máquina, mas com "pulmão" para acelerar ou desacelerar', 'Ritmo totalmente determinado pela máquina']),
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
    porque: `Lado ${ladoTxt}: (frequência ${br(x.fr)} + força ${br(x.fo, 0)} + postura ${br(x.po)} + complementares ${br(compl, 0)}) × recuperação ${String(rec).replace('.', ',')} = ${br(x.intr)}; vezes o fator do tempo líquido (${br(liq, 0)} min) ${String(fator).replace('.', ',')} = ${br(x.final)}. Direito ${br(d.final)}, esquerdo ${br(e.final)}.`,
    passos: [{ nome: 'Tempo líquido repetitivo', visto: br(liq, 0) + ' min; ciclo de ' + br(ciclo) + ' s', efeito: 'multiplica por ' + String(fator).replace('.', ',') },
      { nome: 'Frequência', visto: br(x.apm) + ' ações por minuto', efeito: br(x.fr) }, { nome: 'Força', visto: FORCA[+v['forca_' + x.s]][0], efeito: br(x.fo, 0) },
      { nome: 'Postura', visto: 'maior nota entre ombro, cotovelo, punho e mão, mais a estereotipia', efeito: br(x.po) }, { nome: 'Complementares', visto: 'físicos e organizacionais', efeito: br(compl, 0) },
      { nome: 'Recuperação', visto: v.horas + ' h sem recuperação adequada', efeito: 'multiplica por ' + String(rec).replace('.', ',') }],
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
  rodgers: { nome: 'Suzanne Rodgers', titulo: 'Suzanne Rodgers: fadiga muscular', serve: 'Prioriza as partes do corpo pelo esforço, pela duração e pela frequência.', estruturas: 'Pescoço, ombros, tronco, membros superiores e inferiores', campos: RODGERS, calcular: rodgers,
    ref: 'Rodgers, S. H. (1992). A functional job evaluation technique. Occupational Medicine: State of the Art Reviews, 7(4):679-711. Rodgers, S. H. (1988). Job evaluation in worker fitness determination. Occupational Medicine: State of the Art Reviews, 3(2):219-239.',
    info: 'Preencha só as partes do corpo que importam na tarefa. Esforço: 1 baixo, 2 moderado, 3 pesado. Duração: 1 (menos de 6 s), 2 (6 a 20 s), 3 (20 a 30 s), 4 (mais de 30 s). Frequência: 1 (menos de 1 por minuto), 2 (1 a 5), 3 (mais de 5 a 15), 4 (mais de 15). As três notas formam um número (por exemplo, 322) que a matriz transforma em prioridade: baixo, moderado, alto ou muito alto. N/A quer dizer combinação impossível.' },
  kim_lhc: { nome: 'KIM – Movimentação de Cargas', titulo: 'KIM: levantar, segurar e transportar cargas', serve: 'Avalia a sobrecarga de levantar, segurar ou carregar peso ao longo do dia.', estruturas: 'Coluna lombar e corpo inteiro', campos: KIM_LHC, calcular: kimLhc, rotuloEscore: 'Pontuação ',
    ref: 'BAuA e LASI (2001). Avaliação das operações de movimentação manual baseada em indicadores-chave (KIM). Bundesanstalt für Arbeitsschutz und Arbeitsmedizin; Länderausschuss für Arbeitsschutz und Sicherheitstechnik.',
    info: '(Carga + postura + condições) × tempo. ' + FAIXAS_KIM },
  kim_pp: { nome: 'KIM – Empurrar e Puxar', titulo: 'KIM: empurrar e puxar', serve: 'Avalia a sobrecarga de empurrar ou puxar carrinhos e cargas.', estruturas: 'Corpo inteiro', campos: KIM_PP, calcular: kimPp, rotuloEscore: 'Pontuação ',
    ref: 'BAuA e LASI (2001). Avaliação das operações de empurrar e puxar baseada em indicadores-chave (KIM). Bundesanstalt für Arbeitsschutz und Arbeitsmedizin; Länderausschuss für Arbeitsschutz und Sicherheitstechnik.',
    info: '(Massa e equipamento + velocidade + postura + condições) × tempo; para mulheres, vezes 1,3. ' + FAIXAS_KIM + ' Combinações sem número na tabela devem ser evitadas.' },
  liberty: { nome: 'Liberty Mutual (Snook & Ciriello)', titulo: 'Liberty Mutual: forças para empurrar e puxar', serve: 'Compara as forças medidas com o dinamômetro com o máximo aceitável para 90% da população.', estruturas: 'Membros superiores e coluna', campos: LIBERTY, calcular: liberty,
    ref: 'ISO 11228-2:2007 Ergonomics – Manual handling – Pushing and pulling. Liberty Mutual Insurance, Manual materials handling guidelines. Ciriello, V. M.; Snook, S. H.; Hughes, G. (1993). Further studies of psychophysically determined maximum acceptable weights and forces. Human Factors.',
    info: 'Com o sexo, a altura da pega, a distância e a frequência, a tabela dá a força inicial e a de manutenção máximas aceitáveis (percentil 90). A distância usa a coluna igual ou maior; a frequência, o intervalo igual ou menor; a altura, a mais próxima.' },
  ocra: { nome: 'Checklist OCRA', titulo: 'Checklist OCRA: movimentos repetitivos', serve: 'Avalia o risco de lesão por repetição nos membros superiores, lado a lado.', estruturas: 'Membros superiores', campos: OCRA, calcular: ocra, rotuloEscore: 'Pontuação ',
    ref: 'Colombini, D. Método OCRA para análise e a prevenção do risco por movimentos repetitivos. São Paulo: LTr, 2008. Colombini, D.; Occhipinti, E. et al. Atualização Checklist OCRA, EPM, 2013.',
    info: '(Frequência + força + postura + complementares) × recuperação × fator do tempo líquido. Até 7,5: aceitável (verde). 7,6 a 11: muito leve (amarela). 11,1 a 14: leve (vermelha leve). 14,1 a 22,5: médio (vermelha média). 22,6 ou mais: elevado (violeta). Vale o pior lado.' },
  ergos: { nome: 'ERGOS – Carga Mental', titulo: 'ERGOS: carga mental', serve: 'Avalia os fatores cognitivos e organizacionais da carga mental.', estruturas: 'Carga mental (fatores cognitivos)', campos: ERGOS, calcular: ergos, rotuloEscore: 'Pontuação ',
    ref: 'La valoración de la Carga Mental según el método ERGOS. Empresa Nacional de Siderurgia – ENSIDESA, 1989.',
    info: 'Soma das respostas × 0,83. De 0 a 30: satisfatório. De 31 a 60: aceitável. De 61 a 100: deve melhorar.' },
};
