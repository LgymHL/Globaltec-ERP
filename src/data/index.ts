export const today = "quinta-feira, 21 de maio de 2026";

export type ProjectStatus = "Em andamento" | "Atrasado" | "Concluído" | "Pausado";

export interface Project {
  name: string;
  type?: "Hardware" | "Software" | "Ambos";
  supervisor: string;
  deadline: string;
  value?: string;
  status: ProjectStatus;
  progress: number;
}

export const projects: Project[] = [
  { name: "Robô Zak v2", type: "Hardware", supervisor: "Diego Ferreira", deadline: "29/06/2026", value: "R$ 185.000", status: "Em andamento", progress: 72 },
  { name: "Kit Robótico Infantil", type: "Ambos", supervisor: "Ana Costa", deadline: "30/05/2026", value: "R$ 96.000", status: "Atrasado", progress: 38 },
  { name: "Biblioteca Digital Escolar", type: "Software", supervisor: "Elena Ramos", deadline: "14/07/2026", value: "R$ 240.000", status: "Em andamento", progress: 61 },
  { name: "Plataforma de Livros Interativos", type: "Software", supervisor: "Bruno Martins", deadline: "19/08/2026", value: "R$ 310.000", status: "Em andamento", progress: 45 },
  { name: "Portal Administrativo", type: "Software", supervisor: "Luís Rodrigo Lima", deadline: "31/08/2026", value: "R$ 75.000", status: "Em andamento", progress: 83 },
  { name: "Módulo de Curadoria de Conteúdo", type: "Software", supervisor: "Carla Souza", deadline: "09/06/2026", value: "R$ 58.000", status: "Atrasado", progress: 22 },
  { name: "Sistema de Sala de Aula Inteligente", type: "Ambos", supervisor: "Diego Ferreira", deadline: "30/09/2026", value: "R$ 420.000", status: "Em andamento", progress: 18 },
  { name: "App Pais & Escola", type: "Software", supervisor: "Elena Ramos", deadline: "29/07/2026", value: "R$ 95.000", status: "Pausado", progress: 55 },
  { name: "Kit Robótica Avançada STEM+", type: "Hardware", supervisor: "Ana Costa", deadline: "19/06/2026", value: "R$ 132.000", status: "Em andamento", progress: 67 },
];

export const recommendations = [
  { title: "Redistribuição de aprovações recomendada", text: "Afonso possui 40 entregas aguardando análise. A fila está acumulando há 3 dias — recomenda-se redistribuir aprovações entre Diego Ferreira e Ana Costa.", tag: "RH", color: "purple" },
  { title: "Alto risco de atraso — Robô Zak v2", text: "O projeto possui dependência crítica de 2 compras 'A caminho' e o firmware está 3 dias atrasado. Probabilidade de entrega no prazo: 68%.", tag: "Projeto", color: "destructive" },
  { title: "Compras 'A caminho' com prazo vencendo", text: "Compras com status 'A caminho' há mais de 7 dias devem ser verificadas junto aos fornecedores — 2 itens identificados sem atualização de rastreio.", tag: "Compras", color: "warning" },
  { title: "3 colaboradores acima de 85% de carga", text: "Diego Ferreira (95%), Ana Costa (92%) e Bruno Martins (88%) estão próximos do limite operacional. Redistribuição preventiva recomendada.", tag: "Equipe", color: "orange" },
];

export const criticalTasks = [
  { title: "Entrega do firmware v2.1", project: "Robô Zak", date: "2026-05-15" },
  { title: "Revisão do conteúdo Q2", project: "Biblioteca Digital", date: "2026-05-16" },
  { title: "Testes de integração API", project: "Portal Administrativo", date: "2026-05-17" },
  { title: "Entrega de kits montados", project: "Kit Robótico Infantil", date: "2026-05-18" },
];

export const recentActivity = [
  { who: "Ana Costa", what: "atualizou tarefa", target: "Calibração Servomotor" },
  { who: "Bruno Martins", what: "criou projeto", target: "Portal do Aluno v3" },
  { who: "Carla Souza", what: "aprovou compra", target: "Licença Adobe XD" },
  { who: "Diego Ferreira", what: "concluiu etapa", target: "MVP Robô Zak" },
  { who: "Elena Ramos", what: "reportou atraso em", target: "Biblioteca Digital" },
];

export const myWorkSuggestions = [
  { tag: "Tarefa prioritária", color: "primary", title: "Calibração dos Servomotores MG996R", text: "Esta tarefa bloqueou a fase de montagem final do Robô Zak v2. Cada dia de atraso impacta diretamente o prazo de entrega do projeto (30/06)." },
  { tag: "Risco de atraso detectado", color: "destructive", title: "Firmware Controller — prazo crítico", text: "A tarefa de revisão do firmware v2.1 está 3 dias atrasada. A IA estima 82% de probabilidade de não ser concluída até o prazo sem redistribuição." },
  { tag: "Redistribuição recomendada", color: "warning", title: "Lucas Mendes com 2 tarefas críticas simultâneas", text: "Recomenda-se mover 'Configuração CI/CD pipeline' para Bruno Martins (carga atual: 88%), liberando Lucas para focar no firmware." },
  { tag: "Alerta de sobrecarga", color: "orange", title: "Diego Ferreira — 95% de carga operacional", text: "Diego supervisiona 3 projetos críticos simultaneamente. Recomenda-se redistribuir a supervisão do Kit Robótica Avançada para Ana Costa." },
];

export type TaskStatus = "Não iniciada" | "Em andamento" | "Atrasada" | "Concluída";
export type TaskWeight = "Baixo" | "Médio" | "Alto" | "Crítico";

export const TASK_WEIGHT_VALUES: Record<TaskWeight, number> = {
  Baixo: 1,
  "Médio": 3,
  Alto: 6,
  "Crítico": 10,
};

export const TASK_WEIGHTS: TaskWeight[] = ["Baixo", "Médio", "Alto", "Crítico"];

export interface Task {
  task: string;
  project: string;
  deadline: string;
  priority: "Baixa" | "Média" | "Alta" | "Crítica";
  status: TaskStatus;
  assignee: string;
  weight: TaskWeight;
}

export const tasks: Task[] = [
  { task: "Calibração dos servomotores MG996R", project: "Robô Zak v2", deadline: "14/05/26", priority: "Crítica", status: "Atrasada", assignee: "Diego Ferreira", weight: "Crítico" },
  { task: "Revisão firmware v2.1", project: "Robô Zak v2", deadline: "15/05/26", priority: "Crítica", status: "Atrasada", assignee: "Lucas Mendes", weight: "Crítico" },
  { task: "Configuração CI/CD pipeline", project: "Portal Administrativo", deadline: "20/05/26", priority: "Alta", status: "Em andamento", assignee: "Lucas Mendes", weight: "Alto" },
  { task: "Design tela de login responsiva", project: "App Pais & Escola", deadline: "22/05/26", priority: "Média", status: "Em andamento", assignee: "Carla Souza", weight: "Médio" },
  { task: "Testes de integração API", project: "Portal Administrativo", deadline: "17/05/26", priority: "Alta", status: "Em andamento", assignee: "Bruno Martins", weight: "Alto" },
  { task: "Onboarding novo estagiário", project: "RH", deadline: "25/05/26", priority: "Baixa", status: "Não iniciada", assignee: "Luís Rodrigo Lima", weight: "Baixo" },
  { task: "Revisão de conteúdo Q2", project: "Biblioteca Digital", deadline: "16/05/26", priority: "Alta", status: "Em andamento", assignee: "Elena Ramos", weight: "Alto" },
  { task: "Aprovação de cotação Raspberry Pi", project: "Sistema Sala Inteligente", deadline: "18/05/26", priority: "Média", status: "Não iniciada", assignee: "Fernanda Oliveira", weight: "Médio" },
  { task: "Montagem Kit Robótica STEM+", project: "Kit Robótica Avançada STEM+", deadline: "28/05/26", priority: "Alta", status: "Em andamento", assignee: "Ana Costa", weight: "Alto" },
  { task: "Quiz interativo STEAM — conteúdo", project: "Biblioteca Digital", deadline: "10/05/26", priority: "Alta", status: "Atrasada", assignee: "Elena Ramos", weight: "Alto" },
];

export interface Requirement {
  id: number;
  type: "Alerta" | "Compra" | "Aprovação" | "Solicitação";
  status: "Pendente" | "Em análise" | "Aprovado";
  title: string;
  text: string;
  author: string;
  project: string;
  date: string;
  read: boolean;
}

export const requirements: Requirement[] = [
  { id: 1, type: "Alerta", status: "Pendente", title: "Atraso crítico no firmware v2.1 do Robô Zak", text: "O firmware está com 3 dias de atraso. Dependemos disso para a entrega da sprint. Solicito reunião de emergência.", author: "Diego Ferreira", project: "Firmware Controller Robô Zak", date: "14/05/26", read: false },
  { id: 2, type: "Compra", status: "Em análise", title: "Aprovação de compra — Raspberry Pi 4 (x10)", text: "Solicito aprovação para compra de 10 unidades de Raspberry Pi 4 no valor total de R$ 4.580,00 junto à RoboShop.", author: "Fernanda Oliveira", project: "Sistema Sala Inteligente", date: "14/05/26", read: false },
  { id: 3, type: "Aprovação", status: "Pendente", title: "Aprovação de protótipo Kit Robótica Avançada v1", text: "O protótipo foi montado e testado internamente. Aguardando aprovação da gerência para avançar à fase de produção.", author: "Ana Costa", project: "Kit Robótica Avançada STEM+", date: "14/05/26", read: false },
  { id: 4, type: "Solicitação", status: "Aprovado", title: "Solicitação de acesso ao ambiente de produção", text: "Preciso de acesso ao servidor de produção para finalizar o deploy do módulo de pagamentos.", author: "Lucas Mendes", project: "Portal Administrativo", date: "14/05/26", read: true },
  { id: 5, type: "Alerta", status: "Pendente", title: "Atraso em entrega de servomotores", text: "Fornecedor TechParts BR sinalizou atraso de 2 dias na entrega dos servomotores MG996R.", author: "Fernanda Oliveira", project: "Robô Zak v2", date: "13/05/26", read: false },
  { id: 6, type: "Compra", status: "Aprovado", title: "Compra de licenças Adobe XD aprovada", text: "Compra de 3 licenças anuais Adobe XD aprovada pela diretoria.", author: "Carla Souza", project: "Design UI", date: "12/05/26", read: true },
  { id: 7, type: "Solicitação", status: "Pendente", title: "Solicitação de equipamento — monitor 27\"", text: "Solicito aquisição de monitor 27\" para a estação de trabalho de desenvolvimento.", author: "Bruno Martins", project: "Portal Administrativo", date: "12/05/26", read: false },
];

export type PurchaseType =
  | "Item físico"
  | "Assinatura mensal"
  | "Licença digital"
  | "Serviço"
  | "Passagem"
  | "Hospedagem"
  | "Compra avulsa";

export interface Purchase {
  item: string;
  qty: number;
  supplier: string;
  requestedBy: string;
  project: string;
  total: string;
  type: PurchaseType;
  status: string;
  destination: string;
  flow: string;
}

export const purchases: Purchase[] = [
  { item: "Servomotor MG996R (x50)", qty: 50, supplier: "TechParts BR", requestedBy: "Diego Ferreira", project: "Robô Zak v2", total: "R$ 990,00", type: "Item físico", status: "A caminho", destination: "Almox-A1", flow: "A caminho" },
  { item: "Raspberry Pi 4 (4GB) (x10)", qty: 10, supplier: "RoboShop Componentes", requestedBy: "Fernanda Oliveira", project: "Sistema Sala Inteligente", total: "R$ 4.580,00", type: "Item físico", status: "Pendente", destination: "Almox-B1", flow: "Pendente" },
  { item: "Licença Adobe XD (anual)", qty: 3, supplier: "DataSoft Licenças", requestedBy: "Carla Souza", project: "Design UI", total: "R$ 2.880,00", type: "Licença digital", status: "Registrado", destination: "Time Design", flow: "Registrado" },
  { item: "Adaptador Wi-Fi USB", qty: 20, supplier: "Expresso Eletrônicos", requestedBy: "Bruno Martins", project: "Kit Robótico", total: "R$ 1.180,00", type: "Item físico", status: "A caminho", destination: "Almox-A2", flow: "A caminho" },
  { item: "Sensor HC-SR04 (x40)", qty: 40, supplier: "TechParts BR", requestedBy: "Diego Ferreira", project: "Robô Zak v2", total: "R$ 720,00", type: "Item físico", status: "Estoque", destination: "Almox-A3", flow: "Estoque" },
  { item: "Arduino Mega 2560 (x15)", qty: 15, supplier: "RoboShop Componentes", requestedBy: "Ana Costa", project: "Kit Infantil", total: "R$ 2.250,00", type: "Item físico", status: "Entregue", destination: "Almox-A1", flow: "Entregue" },
  { item: "Assinatura GitHub Teams", qty: 1, supplier: "DataSoft Licenças", requestedBy: "Luís Rodrigo Lima", project: "Todos", total: "R$ 1.440,00", type: "Assinatura mensal", status: "Pago", destination: "Time Tech", flow: "Pago" },
  { item: "Caixas alumínio (x30)", qty: 30, supplier: "AlumiBox Embalagens", requestedBy: "Ana Costa", project: "Kit Robótica STEM+", total: "R$ 660,00", type: "Item físico", status: "Pendente", destination: "Almox-A2", flow: "Pendente" },
  { item: "Assinatura ChatGPT Team", qty: 1, supplier: "OpenAI", requestedBy: "Bruno Martins", project: "Todos", total: "R$ 1.200,00", type: "Assinatura mensal", status: "Pago", destination: "Time Tech", flow: "Pago" },
  { item: "Passagem aérea SLZ → GRU", qty: 2, supplier: "LATAM", requestedBy: "Luís Rodrigo Lima", project: "Treinamento Q2", total: "R$ 1.890,00", type: "Passagem", status: "Aprovado", destination: "RH", flow: "Aprovado" },
  { item: "Hospedagem equipe treinamento", qty: 1, supplier: "Hotel Maksoud", requestedBy: "Luís Rodrigo Lima", project: "Treinamento Q2", total: "R$ 3.400,00", type: "Hospedagem", status: "Registrado", destination: "RH", flow: "Registrado" },
  { item: "Serviço de manutenção CFTV", qty: 1, supplier: "SeguraTec", requestedBy: "Mônica Teixeira", project: "Infra Sede", total: "R$ 780,00", type: "Serviço", status: "Pago", destination: "Operações", flow: "Pago" },
];

export const physicalFlowSteps = ["Pendente", "A caminho", "Entregue", "Estoque"];
export const serviceFlowSteps = ["Pendente", "Aprovado", "Pago", "Registrado"];

export const physicalPurchaseTypes: PurchaseType[] = ["Item físico"];
export const serviceLikePurchaseTypes: PurchaseType[] = [
  "Assinatura mensal",
  "Licença digital",
  "Serviço",
  "Passagem",
  "Hospedagem",
  "Compra avulsa",
];

export interface ExpenseItem {
  name: string;
  category: string;
  requestedBy: string;
  sector: string;
  recurrence: "Mensal" | "Anual" | "Avulsa";
  value: string;
  status: string;
  project: string;
}

export const expenses: ExpenseItem[] = [
  { name: "Assinatura ChatGPT Team", category: "IA / SaaS", requestedBy: "Bruno Martins", sector: "Tecnologia", recurrence: "Mensal", value: "R$ 1.200,00", status: "Pago", project: "Todos" },
  { name: "Licença Adobe XD", category: "Design", requestedBy: "Carla Souza", sector: "Design", recurrence: "Anual", value: "R$ 2.880,00", status: "Registrado", project: "Design UI" },
  { name: "Assinatura GitHub Teams", category: "Dev Tools", requestedBy: "Luís Rodrigo Lima", sector: "Tecnologia", recurrence: "Mensal", value: "R$ 1.440,00", status: "Pago", project: "Todos" },
  { name: "Passagem aérea SLZ → GRU", category: "Logística", requestedBy: "Luís Rodrigo Lima", sector: "RH", recurrence: "Avulsa", value: "R$ 1.890,00", status: "Aprovado", project: "Treinamento Q2" },
  { name: "Hospedagem equipe treinamento", category: "Logística", requestedBy: "Luís Rodrigo Lima", sector: "RH", recurrence: "Avulsa", value: "R$ 3.400,00", status: "Registrado", project: "Treinamento Q2" },
  { name: "Serviço de manutenção CFTV", category: "Serviços", requestedBy: "Mônica Teixeira", sector: "Operações", recurrence: "Avulsa", value: "R$ 780,00", status: "Pago", project: "Infra Sede" },
  { name: "API de IA — OpenAI", category: "IA / SaaS", requestedBy: "Bruno Martins", sector: "Tecnologia", recurrence: "Mensal", value: "R$ 2.100,00", status: "Pago", project: "Plataforma Livros" },
  { name: "Plataforma SaaS Figma", category: "Design", requestedBy: "Carla Souza", sector: "Design", recurrence: "Mensal", value: "R$ 960,00", status: "Pago", project: "Todos" },
];

/** Project summary used by the project detail drawer. */
export interface ProjectSummary {
  riskLevel: "Baixo" | "Médio" | "Alto";
  riskPercent: number;
  budget: string;
  tasks: { task: string; assignee: string; deadline: string; priority: string; status: string }[];
  stages: { stage: string; progress: number; blockers: string; forecast: string }[];
  linkedRequirements: { title: string; type: string; author: string; status: string; date: string }[];
  linkedPurchases: { item: string; type: PurchaseType; supplier: string; status: string; impact: string }[];
  aiRecommendations: {
    risk: string;
    bottlenecks: string[];
    pendingDeps: string[];
    nextSteps: string[];
  };
}

export const projectSummaries: Record<string, ProjectSummary> = {
  "Robô Zak v2": {
    riskLevel: "Alto",
    riskPercent: 68,
    budget: "R$ 185.000",
    tasks: [
      { task: "Calibração dos servomotores MG996R", assignee: "Diego Ferreira", deadline: "14/05/26", priority: "Crítica", status: "Atrasada" },
      { task: "Revisão firmware v2.1", assignee: "Lucas Mendes", deadline: "15/05/26", priority: "Crítica", status: "Atrasada" },
      { task: "Testes integrados de chassi", assignee: "Ana Costa", deadline: "22/05/26", priority: "Alta", status: "Em andamento" },
    ],
    stages: [
      { stage: "Montagem mecânica", progress: 85, blockers: "Aguardando servomotores", forecast: "20/05/26" },
      { stage: "Firmware v2.1", progress: 60, blockers: "Atraso de 3 dias", forecast: "25/05/26" },
      { stage: "Testes finais", progress: 20, blockers: "Depende firmware", forecast: "10/06/26" },
    ],
    linkedRequirements: [
      { title: "Atraso crítico no firmware v2.1", type: "Alerta", author: "Diego Ferreira", status: "Pendente", date: "14/05/26" },
      { title: "Atraso em entrega de servomotores", type: "Alerta", author: "Fernanda Oliveira", status: "Pendente", date: "13/05/26" },
    ],
    linkedPurchases: [
      { item: "Servomotor MG996R (x50)", type: "Item físico", supplier: "TechParts BR", status: "A caminho", impact: "Bloqueia montagem" },
      { item: "Sensor HC-SR04 (x40)", type: "Item físico", supplier: "TechParts BR", status: "Estoque", impact: "OK" },
    ],
    aiRecommendations: {
      risk: "Alto — 68% de chance de atraso na entrega final.",
      bottlenecks: ["Firmware v2.1 com 3 dias de atraso", "Diego Ferreira sobrecarregado a 95%", "Ana Costa sobrecarregada a 92%"],
      pendingDeps: ["50 servomotores MG996R — A caminho", "40 sensores HC-SR04 — entregues"],
      nextSteps: [
        "Confirmar rastreio das compras pendentes com TechParts BR.",
        "Priorizar revisão do firmware com Lucas Mendes.",
        "Redistribuir tarefas de Diego Ferreira para Rafael Nunes.",
        "Registrar decisão nos requerimentos do projeto.",
      ],
    },
  },
};

export const smartBuySuggestions = [
  { kind: "Menor preço", supplier: "TechParts BR", desc: "Servomotor MG996R — R$ 18,90/un", tag: "Economia", color: "success" },
  { kind: "Entrega mais rápida", supplier: "Expresso Eletrônicos", desc: "Adaptador Wi-Fi USB — entrega em 2 dias", tag: "Rapidez", color: "primary" },
  { kind: "Melhor custo-benefício", supplier: "RoboShop", desc: "Kit sensor ultrassônico + garantia 12m", tag: "Recomendado", color: "purple" },
  { kind: "Menor taxa de atraso", supplier: "DataSoft Licenças", desc: "0.3% de atraso histórico — Licença IA", tag: "Confiável", color: "warning" },
];

export const stock = [
  { item: "Servomotor MG996R", location: "Almox-A1", category: "Hardware", qty: 48, project: "Robô Zak", status: "Disponível" },
  { item: "Adaptador Wi-Fi USB", location: "Almox-A2", category: "Hardware", qty: 12, project: "Kit Robótico", status: "Disponível" },
  { item: "Raspberry Pi 4 (4GB)", location: "Almox-B1", category: "Hardware", qty: 5, project: "Portal Admin", status: "Reservado" },
  { item: "Arduino Mega 2560", location: "Almox-A1", category: "Hardware", qty: 20, project: "Kit Infantil", status: "Em uso" },
  { item: "Licença Adobe XD", location: "Digital", category: "Licença", qty: 3, project: "Design UI", status: "Disponível" },
  { item: "Assinatura GitHub Teams", location: "Digital", category: "Assinatura", qty: 1, project: "Todos", status: "Em uso" },
  { item: "Sensor Ultrassônico HC-SR04", location: "Almox-A3", category: "Hardware", qty: 35, project: "Robô Zak", status: "Disponível" },
  { item: "Protoboard 830 pontos", location: "Almox-A1", category: "Hardware", qty: 15, project: "Kit Robótico", status: "Disponível" },
];

export const suppliers = [
  { name: "TechParts BR", cnpj: "12.456.789/0001-34", category: "Hardware", orders: 87, delay: 4.2, rating: 5, trust: "Alta", status: "Ativo" },
  { name: "RoboShop Componentes", cnpj: "98.765.432/0001-12", category: "Hardware", orders: 54, delay: 8.1, rating: 4, trust: "Alta", status: "Ativo" },
  { name: "DataSoft Licenças", cnpj: "45.678.901/0001-56", category: "Software", orders: 32, delay: 0.3, rating: 5, trust: "Alta", status: "Ativo" },
  { name: "Expresso Eletrônicos", cnpj: "23.456.789/0001-78", category: "Hardware", orders: 41, delay: 12.5, rating: 3, trust: "Média", status: "Ativo" },
  { name: "Logística EduTech", cnpj: "67.890.123/0001-90", category: "Logística", orders: 29, delay: 18.2, rating: 2, trust: "Baixa", status: "Ativo" },
  { name: "CloudEdge Services", cnpj: "34.567.890/0001-23", category: "Serviços", orders: 15, delay: 0, rating: 5, trust: "Alta", status: "Ativo" },
  { name: "AlumiBox Embalagens", cnpj: "56.789.012/0001-45", category: "Logística", orders: 22, delay: 6.8, rating: 3, trust: "Média", status: "Ativo" },
];

export const hr = [
  { name: "Fernanda Oliveira", role: "Analista de Suprimentos", dept: "Operações", email: "fernanda@globaltec.com.br", load: 65, status: "Ativo" },
  { name: "Rafael Nunes", role: "Estagiário de TI", dept: "Tecnologia", email: "rafael@globaltec.com.br", load: 55, status: "Ativo" },
  { name: "Mônica Teixeira", role: "Analista Financeiro", dept: "Financeiro", email: "monica@globaltec.com.br", load: 0, status: "Afastado" },
  { name: "Luís Rodrigo Lima", role: "Administrador", dept: "Sistema", email: "luis@globaltec.com.br", load: 75, status: "Ativo" },
  { name: "Ana Costa", role: "Gerente de Projetos", dept: "Projetos", email: "ana@globaltec.com.br", load: 92, status: "Ativo" },
  { name: "Bruno Martins", role: "Desenvolvedor Sênior", dept: "Tecnologia", email: "bruno@globaltec.com.br", load: 88, status: "Ativo" },
  { name: "Carla Souza", role: "Designer UX/UI", dept: "Design", email: "carla@globaltec.com.br", load: 70, status: "Ativo" },
  { name: "Diego Ferreira", role: "Especialista em Robótica", dept: "Projetos", email: "diego@globaltec.com.br", load: 95, status: "Ativo" },
];

export const attendance = [
  { name: "Diego Ferreira", date: "13/05/2026", in: "08:02", out: "19:45", hours: "11.5h", extra: "+3.5h", status: "Hora extra" },
  { name: "Bruno Martins", date: "13/05/2026", in: "09:15", out: "18:30", hours: "9h", extra: "+1h", status: "Normal" },
  { name: "Ana Costa", date: "13/05/2026", in: "08:45", out: "18:00", hours: "9h", extra: "+1h", status: "Normal" },
  { name: "Carla Souza", date: "13/05/2026", in: "09:00", out: "18:00", hours: "9h", extra: "—", status: "Home office" },
  { name: "Lucas Mendes", date: "13/05/2026", in: "09:30", out: "18:30", hours: "9h", extra: "+1h", status: "Atraso" },
  { name: "Rafael Nunes", date: "13/05/2026", in: "09:00", out: "18:00", hours: "9h", extra: "—", status: "Normal" },
  { name: "Fernanda Oliveira", date: "13/05/2026", in: "08:30", out: "17:30", hours: "9h", extra: "—", status: "Normal" },
  { name: "Mônica Teixeira", date: "13/05/2026", in: "—", out: "—", hours: "—", extra: "—", status: "Falta" },
];

export const calendarEvents = [
  { event: "Revisão Sprint #14", project: "Projeto Robô Zak", datetime: "2026-05-15 09:00", type: "Reunião", responsible: "Diego Ferreira" },
  { event: "Entrega Kit Robótico v2", project: "Kit Robótico Infantil", datetime: "2026-05-16 18:00", type: "Prazo", responsible: "Ana Costa" },
  { event: "Demo Biblioteca Digital", project: "Biblioteca Digital", datetime: "2026-05-18 14:00", type: "Apresentação", responsible: "Elena Ramos" },
  { event: "Onboarding Novos Dev", project: "RH", datetime: "2026-05-19 10:00", type: "Treinamento", responsible: "Luís Rodrigo" },
  { event: "Checkpoint Q2", project: "Portal Administrativo", datetime: "2026-05-21 15:00", type: "Reunião", responsible: "Bruno Martins" },
  { event: "Entrega Firmware 3.1", project: "Plataforma Livros", datetime: "2026-05-23 17:00", type: "Prazo", responsible: "Carla Souza" },
  { event: "Workshop Curadoria", project: "Curadoria Conteúdo", datetime: "2026-05-26 09:00", type: "Treinamento", responsible: "Equipe Pedagógica" },
  { event: "Review de Contratos", project: "Financeiro", datetime: "2026-05-28 11:00", type: "Reunião", responsible: "Direção" },
];

export const curation = [
  { content: "Apostila de Robótica Básica", project: "Curadoria Conteúdo", curator: "Carla Souza", format: "PDF", status: "Em andamento", deadline: "2026-05-20" },
  { content: "Vídeos Kit Robótico v3", project: "Kit Robótico Infantil", curator: "Ana Costa", format: "Vídeo", status: "Concluído", deadline: "2026-04-30" },
  { content: "Manual do Professor — IA Educacional", project: "Plataforma Livros", curator: "Bruno Martins", format: "PDF", status: "Em andamento", deadline: "2026-05-25" },
  { content: "Quiz Interativo STEAM", project: "Biblioteca Digital", curator: "Elena Ramos", format: "Interativo", status: "Atrasado", deadline: "2026-05-10" },
  { content: "E-book Programação para Crianças", project: "Portal do Aluno v3", curator: "Diego Ferreira", format: "E-book", status: "Em andamento", deadline: "2026-05-28" },
  { content: "Banco de Questões Física", project: "Biblioteca Digital", curator: "Carla Souza", format: "Banco", status: "Concluído", deadline: "2026-04-25" },
];

export const roles = [
  { role: "Administrador", area: "Sistema", desc: "Acesso total ao sistema", people: 2, status: "Ativo" },
  { role: "Gerente de Projetos", area: "Projetos", desc: "Gestão de projetos e equipes", people: 4, status: "Ativo" },
  { role: "Desenvolvedor Sênior", area: "Tecnologia", desc: "Desenvolvimento de software e firmware", people: 8, status: "Ativo" },
  { role: "Desenvolvedor Pleno", area: "Tecnologia", desc: "Desenvolvimento com supervisão", people: 10, status: "Ativo" },
  { role: "Designer UX/UI", area: "Design", desc: "Prototipagem e design de interfaces", people: 3, status: "Ativo" },
  { role: "Curador de Conteúdo", area: "Conteúdo", desc: "Produção e revisão de material educacional", people: 5, status: "Ativo" },
  { role: "Analista de Suprimentos", area: "Operações", desc: "Gestão de compras e estoque", people: 2, status: "Ativo" },
  { role: "Especialista em Robótica", area: "Projetos", desc: "Montagem e calibração de kits", people: 6, status: "Ativo" },
  { role: "Estagiário de TI", area: "Tecnologia", desc: "Suporte e desenvolvimento sob supervisão", people: 4, status: "Ativo" },
  { role: "Analista Financeiro", area: "Financeiro", desc: "Controle orçamentário e relatórios", people: 2, status: "Ativo" },
];

export const categories = [
  { name: "Hardware Robótico", area: "Projetos", desc: "Peças e componentes para robôs e kits", items: 142, status: "Ativo" },
  { name: "Software Educacional", area: "Projetos", desc: "Plataformas, apps e sistemas web", items: 89, status: "Ativo" },
  { name: "Conteúdo Pedagógico", area: "Curadoria", desc: "Apostilas, vídeos, e-books e quizzes", items: 310, status: "Ativo" },
  { name: "Infraestrutura TI", area: "Tecnologia", desc: "Servidores, redes e licenças", items: 34, status: "Ativo" },
  { name: "Suprimentos de Escritório", area: "Operações", desc: "Papelaria, mobiliário, café e afins", items: 56, status: "Ativo" },
  { name: "Treinamentos e Cursos", area: "RH", desc: "Cursos externos, workshops e certificações", items: 18, status: "Ativo" },
  { name: "Logística e Transporte", area: "Operações", desc: "Fretes, passagens e hospedagem", items: 27, status: "Ativo" },
  { name: "Assinaturas e Licenças", area: "TI", desc: "Plataformas SaaS, APIs e ferramentas digitais", items: 41, status: "Ativo" },
];

export const aboutModules = [
  "Dashboard","Tarefas","Compras","Fornecedores","RH","Calendário","Cargos","Projetos","Requerimentos","Estoque","Almoxarifado","Ponto","Curadoria","Categorias",
];