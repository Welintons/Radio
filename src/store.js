const STORAGE_KEY = 'facecrato_central_ocupacoes_v1';

const defaultOccupations = [
  {
    id: 'eletronica',
    title: 'Eletrônica e Manutenção',
    description: 'Reparos, solda, multímetro e bancada.',
    icon: '⚡',
    color: '#f59e0b',
    tasks: [
      { id: 't1', title: 'Organizar gaveta de resistores e capacitores', completed: true },
      { id: 't2', title: 'Calibrar multímetro digital', completed: false },
      { id: 't3', title: 'Soldar placa de circuito do amplificador', completed: false }
    ],
    projects: [
      { id: 'p1', name: 'Fonte de bancada regulável 0-30V', status: 'Em andamento' },
      { id: 'p2', name: 'Estação de retrabalho recondicionada', status: 'Planejado' }
    ],
    notes: [
      { id: 'n1', title: 'Esquema elétrico da fonte', content: 'Transformador 24V 3A com regulador LM317.' }
    ]
  },
  {
    id: 'cameras',
    title: 'Câmeras e Segurança',
    description: 'CFTV, DVR, IP cameras e cabeamento.',
    icon: '📷',
    color: '#3b82f6',
    tasks: [
      { id: 't4', title: 'Testar fontes 12V 5A das câmeras do corredor', completed: true },
      { id: 't5', title: 'Configurar acesso remoto via aplicativo', completed: false }
    ],
    projects: [
      { id: 'p3', name: 'Upgrade para câmeras Full HD Noturnas', status: 'Concluído' }
    ],
    notes: [
      { id: 'n2', title: 'Senhas e IPs dos DVRs', content: 'Manter em local seguro. IP padrão: 192.168.1.100' }
    ]
  },
  {
    id: 'eletrica',
    title: 'Serviços Elétricos Residenciais',
    description: 'Instalações, disjuntores, tomadas e luminárias.',
    icon: '💡',
    color: '#eab308',
    tasks: [
      { id: 't6', title: 'Substituir disjuntor da cozinha por 32A', completed: false },
      { id: 't7', title: 'Instalar tomadas aterradas na bancada', completed: true }
    ],
    projects: [
      { id: 'p4', name: 'Automação de iluminação com relé wifi', status: 'Em andamento' }
    ],
    notes: [
      { id: 'n3', title: 'Norma NBR 5410', content: 'Fase vermelho/preto, Neutro azul claro, Terra verde/amarelo.' }
    ]
  },
  {
    id: 'pvc',
    title: 'Forro PVC e Montagem',
    description: 'Estruturas, acabamento, teto e divisórias.',
    icon: '🏠',
    color: '#10b981',
    tasks: [
      { id: 't8', title: 'Comprar perfis U e cantoneiras de acabamento', completed: true },
      { id: 't9', title: 'Montar estrutura metálica superior', completed: false }
    ],
    projects: [
      { id: 'p5', name: 'Instalação de forro PVC na oficina', status: 'Em andamento' }
    ],
    notes: [
      { id: 'n4', title: 'Medidas da oficina', content: '4m x 3m = 12m² de forro necessário mais 10% perda.' }
    ]
  },
  {
    id: 'termux',
    title: 'Tecnologia, Redes e Termux',
    description: 'CLI, scripts shell, servidores locais e git.',
    icon: '⌨️',
    color: '#06b6d4',
    tasks: [
      { id: 't10', title: 'Atualizar pacotes pkg update && pkg upgrade', completed: true },
      { id: 't11', title: 'Configurar chaves SSH para GitHub', completed: true }
    ],
    projects: [
      { id: 'p6', name: 'Servidor Node.js rodando local no Termux', status: 'Concluído' }
    ],
    notes: [
      { id: 'n5', title: 'Atalhos úteis Termux', content: 'Volume Down + C para interromper processos.' }
    ]
  },
  {
    id: 'dev',
    title: 'Desenvolvimento Digital',
    description: 'JavaScript, HTML5, CSS3, Vite e PWA.',
    icon: '💻',
    color: '#6366f1',
    tasks: [
      { id: 't12', title: 'Estruturar arquitetura modular Vite', completed: true },
      { id: 't13', title: 'Implementar modo escuro responsivo', completed: true }
    ],
    projects: [
      { id: 'p7', name: 'Facecrato Central de Ocupações', status: 'Em andamento' }
    ],
    notes: [
      { id: 'n6', title: 'Regras de código', content: 'Vanilla JS puro, sem dependências externas.' }
    ]
  },
  {
    id: 'projetos',
    title: 'Projetos Pessoais e Experimentais',
    description: 'Ideias livres, protótipos e testes criativos.',
    icon: '🚀',
    color: '#ec4899',
    tasks: [
      { id: 't14', title: 'Esboçar diagrama do novo inventário', completed: false }
    ],
    projects: [
      { id: 'p8', name: 'Laboratório de automação caseira', status: 'Planejado' }
    ],
    notes: [
      { id: 'n7', title: 'Ideias gerais', content: 'Criar rotinas de backup automático semanal.' }
    ]
  }
];

export const Store = {
  getState() {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      this.saveState(defaultOccupations);
      return defaultOccupations;
    }
    try {
      return JSON.parse(data);
    } catch (e) {
      return defaultOccupations;
    }
  },

  saveState(occupations) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(occupations));
  },

  getTheme() {
    return localStorage.getItem('facecrato_theme') || 'dark';
  },

  setTheme(theme) {
    localStorage.setItem('facecrato_theme', theme);
  },

  exportData() {
    const state = this.getState();
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `facecrato-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },

  importData(jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      if (Array.isArray(parsed)) {
        this.saveState(parsed);
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  }
};
