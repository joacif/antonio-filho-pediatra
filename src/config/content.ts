export const navigation = [
  ['Atendimento', '#atendimento'], ['Sobre', '#sobre'], ['Instagram', '#instagram'],
  ['Dúvidas', '#duvidas'], ['Avaliações', '#avaliacoes'], ['Contato', '#contato'],
];

export const services = [
  { title: 'Consultas de rotina', text: 'Acompanhamento do crescimento, desenvolvimento, alimentação e sono.', phases: 'bebe crianca adolescente' },
  { title: 'Primeiras consultas', text: 'Amamentação, cólica e os cuidados dos primeiros meses.', phases: 'bebe' },
  { title: 'Febre e viroses', text: 'Avaliação pediátrica e orientação sobre o uso de antibióticos.', phases: 'crianca' },
  { title: 'Asma, rinite e alergias', text: 'Avaliação das crises e orientação para a família sobre prevenção.', phases: 'crianca' },
  { title: 'Vacinas', text: 'Orientação sobre o calendário vacinal de cada fase.', phases: 'bebe crianca adolescente' },
  { title: 'Saúde do adolescente', text: 'Acompanhamento do desenvolvimento, com espaço para o adolescente falar.', phases: 'adolescente' },
];

export const phases = [
  { value: 'bebe', shortLabel: 'Bebê', label: 'Recém-nascido e bebê', message: 'primeira' },
  { value: 'crianca', shortLabel: 'Criança', label: 'Criança', message: 'crianca' },
  { value: 'adolescente', shortLabel: 'Adolescente', label: 'Adolescente', message: 'adolescente' },
] as const;

export const timeline = [
  { year: '2001', title: 'Formação em Medicina', detail: 'Universidade Federal de Alagoas' },
  { year: '2004', title: 'Residência em Pediatria', detail: 'Hospital Universitário Oswaldo Cruz, UPE' },
  { year: '2007', title: 'Título de especialista', detail: 'Sociedade Brasileira de Pediatria' },
  { year: '2023', title: 'Mestrado pela UPE', detail: 'Pesquisa sobre anticorpos maternos após a vacinação' },
];

export const faq = [
  { question: 'Como agendo?', contact: 'agendamento' },
  { question: 'Atende convênio?', answer: 'Confirme os convênios com a equipe antes de agendar.', contact: 'equipe' },
  { question: 'Qual o valor da consulta?', answer: 'Consulte os valores e as formas de pagamento com a equipe.', contact: 'equipe' },
  { question: 'A partir de que idade atende?', answer: 'O atendimento acompanha do recém-nascido à adolescência.' },
  { question: 'O retorno está incluído?', answer: 'Confirme as condições e o prazo do retorno com a equipe.', contact: 'equipe' },
];
