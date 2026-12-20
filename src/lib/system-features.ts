export type FeatureDetail = {
  title: string;
  description: string;
  items: string[];
};

export type FeatureModule = {
  icon: string; // lucide name for UI mapping
  title: string;
  tagline: string;
  route?: string;
  audience: string;
  details: FeatureDetail[];
};

export type FeatureGroup = {
  group: string;
  blurb: string;
  items: FeatureModule[];
};

export const SYSTEM_VERSION = "2.4.1";
export const SYSTEM_UPDATED = "14/05/2026";

export const FEATURE_GROUPS: FeatureGroup[] = [
  {
    group: "Núcleo Operacional",
    blurb:
      "Painel executivo, gestão de portfólio, execução individual e comunicação interna — o circuito completo do dia a dia.",
    items: [
      {
        icon: "LayoutDashboard",
        title: "Dashboard Executivo",
        tagline: "Visão consolidada da operação em uma única tela.",
        route: "/",
        audience: "Diretoria, gerência, supervisores",
        details: [
          {
            title: "Indicadores em tempo real",
            description: "Métricas principais calculadas a partir dos dados ativos do ERP.",
            items: [
              "Total de projetos ativos, em risco e concluídos no período",
              "Receita contratada e consumo de orçamento agregados",
              "Distribuição de carga da equipe e disponibilidade operacional",
              "Volume de tarefas abertas, atrasadas e concluídas no dia",
            ],
          },
          {
            title: "Tarefas críticas e atividade recente",
            description: "Feed priorizado do que exige atenção imediata.",
            items: [
              "Lista de tarefas com prazo vencido ou estouro previsto",
              "Histórico cronológico de ações da equipe nas últimas 24h",
              "Ações rápidas: nova tarefa, novo requerimento, abrir Kosmus",
            ],
          },
          {
            title: "Recomendações Kosmus",
            description: "Insights gerados pela IA com base em todos os módulos.",
            items: [
              "Identificação de gargalos por pessoa, projeto e fornecedor",
              "Sugestões de redistribuição de carga e priorização",
              "Alertas preventivos de risco de atraso por projeto",
            ],
          },
        ],
      },
      {
        icon: "FolderKanban",
        title: "Projetos",
        tagline: "Portfólio com governança, orçamento e rastreabilidade.",
        route: "/projetos",
        audience: "Gerentes de projeto, supervisores, diretoria",
        details: [
          {
            title: "Listagem e visão geral",
            description: "Tabela de projetos com filtros, busca e indicadores visuais.",
            items: [
              "Status (Em andamento, Atrasado, Concluído, Pausado) e progresso percentual",
              "Supervisor responsável, prazo final e valor contratado",
              "Modal de resumo ao clicar com objetivo, orçamento consumido e contadores",
              "Barra de consumo de orçamento colorida (verde ≤70% · amarelo 71–90% · vermelho >90%)",
            ],
          },
          {
            title: "Página de edição dedicada",
            description: "Rota /projetos/:id/editar com edição completa do projeto.",
            items: [
              "Edição de tipo, supervisor, prazo, valor, status e progresso",
              "Gestão da equipe alocada (adicionar / remover membros)",
              "Criação de novas tarefas vinculadas ao projeto",
              "Persistência das edições via overlays salvos localmente",
            ],
          },
          {
            title: "Exclusão segura em duas etapas",
            description: "Fluxo de exclusão protegido contra ações acidentais.",
            items: [
              "1ª confirmação: aviso de ação irreversível",
              "2ª confirmação: usuário deve digitar o nome exato do projeto",
              "Botão 'Excluir definitivamente' só ativa após match exato (case sensitive)",
            ],
          },
          {
            title: "Relatório de execução",
            description: "Exportação de PDF do projeto com tarefas e aprovações.",
            items: [
              "Tarefas concluídas com executor, data e descrição da entrega",
              "Assinaturas digitais de etapas aprovadas (hash de rastreabilidade)",
              "Pendências (tarefas ainda abertas com responsável e prazo)",
              "Disponível também via Kosmus pelo comando 'gerar relatório do projeto X'",
            ],
          },
        ],
      },
      {
        icon: "ListChecks",
        title: "Meu Trabalho",
        tagline: "Tarefas do usuário logado com priorização automática.",
        route: "/meu-trabalho",
        audience: "Todos os colaboradores",
        details: [
          {
            title: "Sistema de peso e priorização",
            description: "Cada tarefa carrega um peso que dirige ordenação e carga.",
            items: [
              "Pesos: Baixo (1), Médio (3), Alto (6), Crítico (10) — padrão Médio",
              "Ordenação automática do mais crítico ao mais leve",
              "Barrinha visual (PriorityBar) substituindo pílulas de texto",
            ],
          },
          {
            title: "Criação e conclusão de tarefas",
            description: "Formulário único de criar/editar com validações.",
            items: [
              "Campo peso embutido no formulário (sem tela separada)",
              "Conclusão exige descrição da entrega com mínimo de 10 palavras",
              "Bloqueio do status 'Concluída' sem descrição preenchida",
              "Registro de executor e timestamp na conclusão",
            ],
          },
        ],
      },
      {
        icon: "Mail",
        title: "Requerimentos",
        tagline: "Central de Alertas, Compras, Aprovações e Solicitações.",
        route: "/requerimentos",
        audience: "Todos — gestão por gerência e diretoria",
        details: [
          {
            title: "Tipos suportados",
            description: "Quatro categorias com fluxos próprios.",
            items: [
              "Alerta — sinalização de problema ou risco",
              "Compra — solicitação de aquisição com vínculo a projeto",
              "Aprovação — pedido de validação de etapa ou entrega",
              "Solicitação — requisições gerais (acesso, recurso, equipamento)",
            ],
          },
          {
            title: "Filtros, busca e leitura",
            description: "Triagem rápida do volume diário.",
            items: [
              "Filtros por tipo (Alerta/Compra/Aprovação/Solicitação) e status de leitura",
              "Busca textual em título, autor e projeto",
              "Marcação de lido/não lido por item",
              "Painel lateral com detalhes do item selecionado",
            ],
          },
          {
            title: "Resumo automático com IA",
            description: "Kosmus resume cada requerimento sob demanda.",
            items: [
              "Botão 'Resumir com IA' por item",
              "Resumo grounded nos dados reais do ERP",
            ],
          },
        ],
      },
      {
        icon: "Sparkles",
        title: "Assistente Kosmus (IA)",
        tagline: "Inteligência interna grounded nos dados do ERP.",
        route: "/assistente",
        audience: "Todos os colaboradores",
        details: [
          {
            title: "Identidade e conhecimento",
            description: "Kosmus conhece a empresa e o sistema.",
            items: [
              "Identidade própria (nome, ícone e persona dedicados)",
              "Conhecimento institucional sobre Globaltec, ByLAB, Biblioteca Móvel e missão",
              "Respostas baseadas em dados reais; nunca inventa números, pessoas ou prazos",
              "Quando não sabe, indica explicitamente e sugere o gestor responsável",
            ],
          },
          {
            title: "Conversas e histórico",
            description: "Múltiplas threads persistidas no navegador.",
            items: [
              "Painel lateral acessível em qualquer tela",
              "Página dedicada /assistente com lista de conversas",
              "Criar, alternar e excluir threads",
            ],
          },
          {
            title: "Ações executáveis (tools)",
            description: "Kosmus pode operar o sistema sob confirmação.",
            items: [
              "Criar requerimento (Alerta/Compra/Aprovação/Solicitação)",
              "Criar tarefa atribuída a um responsável",
              "Atualizar status de tarefa e de projeto",
              "Gerar relatório PDF de execução do projeto",
              "Toda ação passa por card de confirmação antes de executar",
            ],
          },
        ],
      },
    ],
  },
  {
    group: "Gestão de Pessoas",
    blurb: "Estrutura organizacional, jornada e agenda da operação.",
    items: [
      {
        icon: "Users",
        title: "RH",
        tagline: "Colaboradores, cargos e estrutura.",
        route: "/rh",
        audience: "RH, diretoria, gestores",
        details: [
          {
            title: "Cadastro e indicadores",
            description: "Visão centralizada da equipe.",
            items: [
              "Lista de funcionários com cargo, área e contato",
              "Indicadores de carga e disponibilidade derivados das tarefas",
              "Visão de gestores para sobrecarga por colaborador",
            ],
          },
        ],
      },
      {
        icon: "Clock",
        title: "Ponto",
        tagline: "Registro de jornada com geolocalização do navegador.",
        route: "/ponto",
        audience: "Todos os colaboradores",
        details: [
          {
            title: "Bater entrada / saída",
            description: "Marcação direta pelo navegador.",
            items: [
              "Captura de coordenadas GPS no momento da batida",
              "Histórico do dia visível na própria tela",
              "Persistência da marcação no dispositivo",
            ],
          },
        ],
      },
      {
        icon: "Calendar",
        title: "Calendário",
        tagline: "Prazos, entregas e marcos.",
        route: "/calendario",
        audience: "Todos os colaboradores",
        details: [
          {
            title: "Agenda integrada",
            description: "Eventos cruzados com projetos e tarefas.",
            items: [
              "Visualização mensal de entregas e reuniões",
              "Marcos relacionados aos projetos ativos",
            ],
          },
        ],
      },
      {
        icon: "Briefcase",
        title: "Cargos",
        tagline: "Catálogo de funções e áreas.",
        route: "/cargos",
        audience: "RH e gestores",
        details: [
          {
            title: "Estrutura organizacional",
            description: "Referência de funções.",
            items: ["Cargos com áreas e responsabilidades", "Base para a alocação em projetos"],
          },
        ],
      },
    ],
  },
  {
    group: "Suprimentos",
    blurb: "Compras, fornecedores e estoque conectados ao restante do ERP.",
    items: [
      {
        icon: "ShoppingCart",
        title: "Compras & Estoque",
        tagline: "Solicitações, pedidos e controle financeiro.",
        route: "/compras",
        audience: "Compras, financeiro, gestores",
        details: [
          {
            title: "Nova compra",
            description: "Formulário com classificação obrigatória.",
            items: [
              "Tipo obrigatório: Com Estoque ou Operacional",
              "Vínculo a projeto, solicitante, categoria e fornecedor",
              "Status do pedido (Pendente, Aprovado, A caminho, Recebido)",
            ],
          },
          {
            title: "Relatórios filtráveis",
            description: "Exportação financeira por período e tipo.",
            items: [
              "PDF formatado com cabeçalho da marca e total",
              "Excel (.xlsx) com coluna de valor como moeda BRL",
              "Filtros por tipo de compra, período e fornecedor",
            ],
          },
        ],
      },
      {
        icon: "Truck",
        title: "Fornecedores",
        tagline: "Cadastro e relacionamento.",
        route: "/fornecedores",
        audience: "Compras e gestores",
        details: [
          {
            title: "Cadastro categorizado",
            description: "Base de fornecedores aderente ao ERP.",
            items: [
              "Categorias, contatos e histórico de compras",
              "Sugestões da Kosmus por categoria de produto",
            ],
          },
        ],
      },
      {
        icon: "Warehouse",
        title: "Almoxarifado",
        tagline: "Itens físicos em estoque.",
        route: "/almoxarifado",
        audience: "Compras, operações e produção",
        details: [
          {
            title: "Controle de saldo",
            description: "Visão do que entra e sai.",
            items: [
              "Saldo atual por item",
              "Itens críticos e sugestões de reposição",
            ],
          },
        ],
      },
    ],
  },
  {
    group: "Conteúdo e Catálogos",
    blurb: "Curadoria pedagógica e taxonomia que estrutura o sistema.",
    items: [
      {
        icon: "BookOpen",
        title: "Curadoria",
        tagline: "Conteúdo pedagógico do portfólio educacional.",
        route: "/curadoria",
        audience: "Pedagógico e produto",
        details: [
          {
            title: "Acervo didático",
            description: "Conteúdos publicados e em revisão.",
            items: ["Apostilas, vídeos, e-books e quizzes", "Vinculação a projetos pedagógicos"],
          },
        ],
      },
      {
        icon: "Tags",
        title: "Categorias",
        tagline: "Taxonomia transversal do ERP.",
        route: "/categorias",
        audience: "Administradores",
        details: [
          {
            title: "Organização por área",
            description: "Categorias usadas por todos os módulos.",
            items: ["Pedagógico, TI, Operações e RH", "Base de filtros e relatórios"],
          },
        ],
      },
    ],
  },
  {
    group: "Plataforma",
    blurb: "Configurações transversais e experiência do usuário.",
    items: [
      {
        icon: "Palette",
        title: "Temas e identidade",
        tagline: "Modo claro e escuro com tokens semânticos.",
        audience: "Todos os colaboradores",
        details: [
          {
            title: "Preferências visuais",
            description: "Alternância persistente entre temas.",
            items: [
              "Toggle Sol/Lua no topo do sistema",
              "Preferência salva no navegador",
              "Componentes adaptados via design tokens",
            ],
          },
        ],
      },
      {
        icon: "Info",
        title: "Sobre",
        tagline: "Documentação viva do que está implementado.",
        route: "/sobre",
        audience: "Toda a empresa",
        details: [
          {
            title: "Catálogo de funcionalidades",
            description: "Esta página, mantida em paridade com o produto.",
            items: [
              "Visão por grupo, módulo e detalhes",
              "Exportação em PDF executivo formatado",
            ],
          },
        ],
      },
    ],
  },
];

export function totalModules(): number {
  return FEATURE_GROUPS.reduce((acc, g) => acc + g.items.length, 0);
}

export function totalCapabilities(): number {
  return FEATURE_GROUPS.reduce(
    (acc, g) =>
      acc +
      g.items.reduce(
        (a, m) => a + m.details.reduce((x, d) => x + d.items.length, 0),
        0,
      ),
    0,
  );
}