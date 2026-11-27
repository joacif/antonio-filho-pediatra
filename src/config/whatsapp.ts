import { site } from './site';
export const WA_MSGS = {
  geral: 'Olá! Vim pelo site e quero agendar uma consulta com o Dr. Antônio.',
  primeira: 'Olá! Vim pelo site e quero agendar a primeira consulta do meu bebê.',
  rotina: 'Olá! Vim pelo site e quero agendar uma consulta de rotina.',
  respiratorio: 'Olá! Vim pelo site e quero agendar uma consulta sobre asma, rinite ou alergia.',
  vacinas: 'Olá! Vim pelo site e tenho dúvidas sobre vacinas.',
  adolescente: 'Olá! Vim pelo site e quero agendar uma consulta para adolescente.',
  crianca: 'Olá! Vim pelo site e quero agendar uma consulta para meu filho.',
};
export const waLink = (m = WA_MSGS.geral) => 'https://wa.me/' + site.whatsapp + '?text=' + encodeURIComponent(m);
