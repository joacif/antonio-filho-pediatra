import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

export const site = {
  nome: 'Dr. Antônio Filho',
  nomeLegal: 'Antonio Oliveira da Silva Filho Pediatra',
  crm: 'CRM/PE 13796',
  rqe: 'RQE 4142',
  whatsapp: '5587981325432',
  whatsappLabel: '(87) 98132-5432',
  telefone: '(87) 2151-0043',
  telefoneLink: 'tel:+558721510043',
  endereco: 'Galeria Rui Barbosa, 3º piso — Av. Rui Barbosa, Heliópolis, Garanhuns/PE',
  horario: 'Segunda a sexta, 8h às 18h',
  instagram: 'https://www.instagram.com/antoniofilhopediatra/',
  threads: 'https://www.threads.net/@antoniofilhopediatra',
  dominio: 'https://antoniofilhopediatra.com.br/',
  cnpj: '24.531.335/0001-02',
  google: { nota: 4.5, avaliacoes: 44, placeId: 'ChIJG30tnuEMBwcRO1lnns1P7Ss', data: '26/11/2026' },
};

export const arquivos = (path: string) => existsSync(resolve(process.cwd(), 'public', '.' + path));
export const sitePath = (path: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + '/' + path.replace(/^\//, '');
export const maps = 'https://www.google.com/maps/search/?api=1&query=Dr.+Antônio+Filho+Pediatra+Garanhuns&query_place_id=' + site.google.placeId;
export const reviewUrl = 'https://search.google.com/local/writereview?placeid=' + site.google.placeId;
export const nota = site.google.nota.toLocaleString('pt-BR');
