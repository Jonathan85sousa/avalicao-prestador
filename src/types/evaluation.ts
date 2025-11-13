export interface Employee {
  id?: string;
  name: string;
  position: string;
  evaluatorName: string;
  trainingStartDate: string;
  trainingEndDate: string;
  evaluationDate: string;
}

export interface EvaluationCriteria {
  id: string;
  description: string;
  score: number;
}

export interface EvaluationSection {
  id: string;
  title: string;
  criteria: EvaluationCriteria[];
  total: number;
}

export interface Evaluation {
  id?: string;
  employee: Employee;
  sections: EvaluationSection[];
  totalScore: number;
  percentageScore: number;
  performanceLevel: 'critical' | 'unsatisfactory' | 'expected' | 'above' | 'excellent';
  evaluatorComments: string;
  employeeComments: string;
  employeeSignature?: string | null;
  createdAt: string;
  status: 'draft' | 'completed' | 'signed';
}

export const EVALUATION_CRITERIA = {
  behavioral: [
    'Cumpre a jornada de trabalho sem faltas injustificadas.',
    'Respeita os horários de entrada, intervalo e saída.',
    'Age com ética e responsabilidade em suas ações.',
    'Aceita orientações da liderança e respeita a hierarquia.',
    'Cumpre normas internas, regulamentos e código de conduta.'
  ],
  teamwork: [
    'Lida com conflitos de forma construtiva, equilibrando firmeza e empatia.',
    'Comunica-se de forma clara e assertiva.',
    'Estabelece relações de trabalho positivas e colaborativas.',
    'Demonstra empatia nas interações com colegas.',
    'Inspira confiança nas relações de trabalho.'
  ],
  technical: [
    'Demonstra habilidade técnica nas atividades.',
    'Possui conhecimento prático e teórico adequados.',
    'Organiza bem o tempo, mesmo diante de novas demandas.',
    'Apresenta ideias criativas e soluções inovadoras.',
    'Busca constantemente atualização e aprimoramento técnico.'
  ],
  potential: [
    'Aprende com rapidez e aplica novos conhecimentos.',
    'Recebe críticas de forma construtiva.',
    'Mantém equilíbrio emocional e bom desempenho sob pressão.',
    'Expressa-se com clareza e coerência, oralmente e por escrito.',
    'Demonstra liderança, assume responsabilidades e apoia a equipe.'
  ]
};

export const PERFORMANCE_LEVELS = {
  critical: { 
    min: 0, 
    max: 35, 
    label: 'Desempenho Crítico', 
    color: 'score-critical',
    description: 'Apresenta falhas recorrentes, comportamento ou entregas que comprometem o desempenho da equipe e da empresa. Exige plano de ação imediato, com acompanhamento da liderança e RH.'
  },
  unsatisfactory: { 
    min: 36, 
    max: 50, 
    label: 'Abaixo do Esperado', 
    color: 'score-unsatisfactory',
    description: 'Cumpre parcialmente as responsabilidades. Demonstra dificuldade técnica, comportamental ou relacional. Requer orientação, feedbacks regulares e capacitação.'
  },
  expected: { 
    min: 51, 
    max: 70, 
    label: 'Dentro do Esperado', 
    color: 'score-regular',
    description: 'Entrega suas atividades com qualidade aceitável e comportamento profissional. Pode melhorar consistência e/ou proatividade.'
  },
  above: { 
    min: 71, 
    max: 80, 
    label: 'Acima do Esperado', 
    color: 'score-good',
    description: 'Supera as metas e responsabilidades, entrega com qualidade e constância. Demonstra proatividade e espírito colaborativo.'
  },
  excellent: { 
    min: 81, 
    max: 100, 
    label: 'Destaque Significativo', 
    color: 'score-excellent',
    description: 'Atua com excelência, propõe melhorias além das suas atribuições formais, demonstra iniciativa, colaboração e responsabilidade ampliada. Contribui de forma estratégica para o time e a empresa.'
  }
};