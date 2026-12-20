# Globaltec ERP System — Plano de Implementação

ERP corporativo escuro e responsivo, abrindo direto no Dashboard (sem login/landing). Dados 100% mockados em arquivos TypeScript. Assistente de IA simulado por palavras-chave (sem APIs externas).

## Stack
- React + TypeScript + TanStack Router (file-based, já configurado)
- Tailwind v4 com tokens semânticos em `src/styles.css` (paleta escura definida pelo usuário)
- shadcn/ui (Card, Table, Tabs, Dialog, Sheet, Badge, Button, Input, Progress)
- lucide-react para ícones
- Fonte Inter via Google Fonts

## Design tokens (src/styles.css)
Sobrescrever `:root` e `.dark` com a paleta solicitada, convertida para `oklch`:
- `--background` #060B14, `--sidebar` #070B13, `--topbar` #0B111D
- `--card` #111827, `--card-alt` #121C2B, `--border` #1E2A3D
- `--foreground` #F8FAFC, `--muted-foreground` #7184A3
- `--primary` (ciano) #14B8FF, `--success` #34D399, `--warning` #FACC15, `--destructive` #FB7185, `--accent-purple` #A78BFA, `--accent-orange` #FB923C
- Aplicar `dark` class no `<html>` por padrão (sempre dark)

## Estrutura de arquivos

```
src/
  routes/
    __root.tsx                  → shell com SidebarProvider + Topbar + Outlet + AI FAB
    index.tsx                   → Dashboard
    projetos.tsx
    meu-trabalho.tsx
    requerimentos.tsx
    compras.tsx                 → tabs Compras/Estoque
    fornecedores.tsx
    almoxarifado.tsx
    rh.tsx
    ponto.tsx
    calendario.tsx
    curadoria.tsx
    cargos.tsx
    categorias.tsx
    sobre.tsx
  components/
    layout/AppSidebar.tsx       → 260px, grupos PRINCIPAL/SUPRIMENTOS/GESTÃO/SISTEMA, badges, user card, footer versão
    layout/Topbar.tsx           → breadcrumb (via useRouterState), busca central, sino, avatar
    layout/PageHeader.tsx       → título + subtítulo + ação
    ai/AIAssistant.tsx          → FAB + Sheet drawer com chat simulado
    ai/aiResponses.ts           → função matchResponse(input) com regras por keywords
    shared/StatusBadge.tsx, ProgressBar.tsx, MetricCard.tsx, DataTable.tsx
  data/
    projects.ts, tasks.ts, requirements.ts, purchases.ts, stock.ts,
    suppliers.ts, hr.ts, attendance.ts, calendar.ts, curation.ts,
    roles.ts, categories.ts, dashboard.ts
```

## Páginas — conteúdo

Todos os textos, números, nomes, datas e itens vêm exatamente do briefing do usuário. Cada página segue o padrão: `<PageHeader>` + filtros/tabs quando aplicável + cards/tabela.

- **Dashboard**: 4 MetricCards (161 vermelho ALERTA / 29.343 amarelo / 12+ azul / 50 verde) → seção "Recomendações Inteligentes" (4 cards horizontais com tag colorida) → grid 2 colunas: tabela "Projetos Ativos" (8 linhas) | coluna direita com 3 cards (Resumo de Status com barras, Tarefas Críticas, Atividade Recente).
- **Projetos**: filtros pills + busca + tabela 9 linhas + botão "+ Novo Projeto". Botão "Analisar" (ícone Sparkles) abre Dialog "Análise Inteligente — Robô Zak v2" com barra de risco 68% e 4 cards (Tarefas Críticas, Sobrecarga, Dependências, Próximos Passos).
- **Meu Trabalho**: 4 cards "Sugestões da IA" + 5 cards de resumo (9/21/28/39/1) + filtros + tabela.
- **Requerimentos**: layout duas colunas (lista | painel detalhe). Botão "Resumir com IA" mostra resumo+sugestão inline.
- **Compras & Estoque**: Tabs. Aba Compras: bloco SmartBuy com input + botão "Analisar" (simula preenchimento de um card-resultado), 4 cards "Sugestões Inteligentes", tabela 3+ solicitações com chips de fluxo (Pendente → A caminho → Entregue → Estoque). Aba Estoque: tabela 8 itens.
- **Fornecedores**: tabela 7 linhas com estrelas, badge de confiança. Clique em fornecedor abre Dialog com "Score Inteligente" + recomendação textual.
- **Almoxarifado**: reusa a tabela de Estoque.
- **RH**: 4 cards resumo + tabela 8 colaboradores com barra de carga colorida (verde/amarelo/vermelho).
- **Ponto**: 4 cards + tabela 8 registros, badges por status.
- **Calendário**: tabela 8 eventos (vista de lista — calendário visual fora de escopo do briefing).
- **Curadoria**: tabela 6 itens.
- **Cargos**: tabela 10 cargos.
- **Categorias**: tabela 8 categorias.
- **Sobre**: 2 cards (Informações do Sistema + Módulos Disponíveis em grid).

## Sidebar
- 260px desktop, `collapsible="offcanvas"` em mobile via shadcn Sidebar
- Header: ícone Globe azul + "Globaltec" + subtítulo "ERP SYSTEM"
- User card: avatar "GP", "Gabriel Paiva", "Administrador"
- Grupos com labels: PRINCIPAL / SUPRIMENTOS / GESTÃO / SISTEMA
- Badges (12, 39) à direita dos itens
- Item ativo: bg `primary/10`, texto/ícone `primary`, borda-l azul
- Footer: "v2.4.1 · Globaltec © 2026"

## Topbar
- Altura ~56px, fixa, `backdrop-blur` glassmorphism
- Esquerda: SidebarTrigger (visível em todos os tamanhos) + breadcrumb derivado da rota atual
- Centro: Input com ícone Search "Buscar no sistema..."
- Direita: Bell com dot vermelho, avatar "GP", "Gabriel P." (oculto em mobile)

## Globaltec AI Assistant
- `<button>` fixo `bottom-6 right-6`, redondo, gradiente azul, ícone Sparkles, sombra glow
- Tooltip "Assistente de IA" no hover
- Clique → `<Sheet side="right">` (largura `sm:max-w-md`, em mobile ocupa tela quase toda)
- Body com blur de fundo (Sheet overlay já provê)
- Header: ícone IA + título + subtítulo + X
- Mensagem inicial + chips de sugestões (10 chips clicáveis que enviam a pergunta)
- Input multi-linha: Enter envia, Shift+Enter quebra; botão Send (avião de papel)
- Antes de cada resposta: indicador "digitando..." (3 dots animados) por ~700ms
- `aiResponses.ts`: função que normaliza input (lowercase, sem acento) e testa arrays de keywords retornando uma das ~20 respostas pré-definidas no briefing; fallback padrão
- Histórico em `useState`, não persiste

## Responsividade
- Desktop ≥1024: sidebar fixa
- Tablet/mobile: sidebar offcanvas via hambúrguer
- Tabelas: wrapper com `overflow-x-auto` + bordas; em telas < 640px breakpoints podem manter scroll horizontal (briefing aceita "scroll horizontal elegante")
- Grids de cards: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`

## Ordem de execução
1. Tokens em `styles.css` + Inter + dark class
2. Mock data files
3. Layout (Sidebar, Topbar, __root, AIAssistant + responses)
4. Dashboard + Projetos (com modal Analisar)
5. Meu Trabalho + Requerimentos (com resumo IA)
6. Compras (tabs + SmartBuy) + Fornecedores (modal score) + Almoxarifado
7. RH + Ponto + Calendário + Curadoria
8. Cargos + Categorias + Sobre
9. QA visual em desktop e mobile via preview

## Fora de escopo
- Backend / Lovable Cloud (tudo mock)
- Autenticação (app abre direto no Dashboard)
- APIs de IA reais
- Calendário visual mensal (apenas lista, conforme dados do briefing)
- CRUD real (botões "+ Novo" são visuais)