const STORAGE_KEY = 'facecrato_central_data_v1';

const defaultData = {
  occupations: [
    {
      id: 'occ-1',
      title: 'Eletrônica e Manutenção',
      description: 'Reparos em placas, soldas, fontes e equipamentos.',
      icon: 'Cpu',
      color: '#3b82f6'
    },
    {
      id: 'occ-2',
      title: 'Câmeras e Segurança',
      description: 'Instalação de CFTV, DVR, IP e alarmes residenciais.',
      icon: 'Shield',
      color: '#0ea5e9'
    },
    {
      id: 'occ-3',
      title: 'Serviços Elétricos Residenciais',
      description: 'Instalações, quadros de distribuição, tomadas e lustres.',
      icon: 'Zap',
      color: '#f59e0b'
    },
    {
      id: 'occ-4',
      title: 'Forro PVC e Montagem',
      description: 'Estruturas, acabamentos, revestimentos e montagem de móveis.',
      icon: 'Home',
      color: '#10b981'
    },
    {
      id: 'occ-5',
      title: 'Tecnologia, Redes e Termux',
      description: 'Servidores locais, scripts Bash, automação e redes Wi-Fi.',
      icon: 'Terminal',
      color: '#8b5cf6'
    },
    {
      id: 'occ-6',
      title: 'Desenvolvimento Digital',
      description: 'Web apps, JavaScript, Vite, HTML/CSS e PWAs.',
      icon: 'Code',
      color: '#ec4899'
    },
    {
      id: 'occ-7',
      title: 'Projetos Pessoais e Experimentais',
      description: 'Ideias criativas, hobbies e protótipos em geral.',
      icon: 'Lightbulb',
      color: '#6366f1'
    }
  ],
  projects: [
    {
      id: 'proj-1',
      occupationId: 'occ-1',
      title: 'Recuperação de Fonte ATX',
      description: 'Substituição de capacitores estufados e teste de carga.',
      status: 'Em andamento',
      priority: 'Alta',
      createdAt: new Date().toISOString()
    },
    {
      id: 'proj-2',
      occupationId: 'occ-5',
      title: 'Ambiente Termux Configurado',
      description: 'Git, Node.js e scripts de automação via linha de comando.',
      status: 'Concluído',
      priority: 'Média',
      createdAt: new Date().toISOString()
    }
  ],
  tasks: [
    {
      id: 'task-1',
      projectId: 'proj-1',
      title: 'Comprar capacitores 1000uF 25V',
      completed: false
    },
    {
      id: 'task-2',
      projectId: 'proj-1',
      title: 'Limpar placa com álcool isopropílico',
      completed: true
    }
  ],
  notes: [
    {
      id: 'note-1',
      occupationId: 'occ-3',
      title: 'Bitolas de fios padrão',
      content: 'Iluminação: 1.5mm² | Tomadas comuns: 2.5mm² | Chuveiro/Ar: 4mm² ou 6mm².',
      updatedAt: new Date().toISOString()
    }
  ]
};

class Store {
  constructor() {
    this.state = this.load();
    this.listeners = [];
  }

  load() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Erro ao carregar dados:', e);
    }
    return defaultData;
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      this.notify();
    } catch (e) {
      console.error('Erro ao salvar dados:', e);
    }
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    this.listeners.forEach(listener => listener(this.state));
  }

  getOccupations() {
    return this.state.occupations;
  }

  getProjects(occupationId = null) {
    if (occupationId) {
      return this.state.projects.filter(p => p.occupationId === occupationId);
    }
    return this.state.projects;
  }

  getTasks(projectId) {
    return this.state.tasks.filter(t => t.projectId === projectId);
  }

  getNotes(occupationId = null) {
    if (occupationId) {
      return this.state.notes.filter(n => n.occupationId === occupationId);
    }
    return this.state.notes;
  }

  addOccupation(occupation) {
    const newOcc = { id: 'occ-' + Date.now(), ...occupation };
    this.state.occupations.push(newOcc);
    this.save();
    return newOcc;
  }

  updateOccupation(id, updatedData) {
    this.state.occupations = this.state.occupations.map(o => o.id === id ? { ...o, ...updatedData } : o);
    this.save();
  }

  deleteOccupation(id) {
    this.state.occupations = this.state.occupations.filter(o => o.id !== id);
    this.state.projects = this.state.projects.filter(p => p.occupationId !== id);
    this.state.notes = this.state.notes.filter(n => n.occupationId !== id);
    this.save();
  }

  addProject(project) {
    const newProj = { id: 'proj-' + Date.now(), createdAt: new Date().toISOString(), ...project };
    this.state.projects.push(newProj);
    this.save();
    return newProj;
  }

  updateProject(id, updatedData) {
    this.state.projects = this.state.projects.map(p => p.id === id ? { ...p, ...updatedData } : p);
    this.save();
  }

  deleteProject(id) {
    this.state.projects = this.state.projects.filter(p => p.id !== id);
    this.state.tasks = this.state.tasks.filter(t => t.projectId !== id);
    this.save();
  }

  addTask(task) {
    const newTask = { id: 'task-' + Date.now(), completed: false, ...task };
    this.state.tasks.push(newTask);
    this.save();
    return newTask;
  }

  toggleTask(id) {
    this.state.tasks = this.state.tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    this.save();
  }

  deleteTask(id) {
    this.state.tasks = this.state.tasks.filter(t => t.id !== id);
    this.save();
  }

  addNote(note) {
    const newNote = { id: 'note-' + Date.now(), updatedAt: new Date().toISOString(), ...note };
    this.state.notes.push(newNote);
    this.save();
    return newNote;
  }

  updateNote(id, updatedData) {
    this.state.notes = this.state.notes.map(n => n.id === id ? { ...n, ...updatedData, updatedAt: new Date().toISOString() } : n);
    this.save();
  }

  deleteNote(id) {
    this.state.notes = this.state.notes.filter(n => n.id !== id);
    this.save();
  }

  exportData() {
    return JSON.stringify(this.state, null, 2);
  }

  importData(jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed && parsed.occupations && parsed.projects) {
        this.state = parsed;
        this.save();
        return true;
      }
    } catch (e) {
      console.error('Erro ao importar JSON:', e);
    }
    return false;
  }

  resetData() {
    this.state = defaultData;
    this.save();
  }
}

export const store = new Store();
