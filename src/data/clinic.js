/**
 * Fonte única de verdade factual.
 *
 * ┌──────────────────────────────────────────────────────────────────────┐
 * │  REGRA DESTE FICHEIRO                                                │
 * │  Nada aqui pode ser inventado. Cada valor tem de vir de material     │
 * │  fornecido pela clínica. Onde a informação está em conflito ou por   │
 * │  confirmar, fica marcado com CONFIRMAR e NUNCA é resolvido por       │
 * │  suposição silenciosa.                                               │
 * └──────────────────────────────────────────────────────────────────────┘
 */

export const clinic = {
  name: 'Clínica Dentária Dr. Nuno Alves Pereira',
  shortName: 'Clínica Dentária Dr. Nuno Alves Pereira',
  founded: 2000,

  director: {
    name: 'Dr. Nuno Alves Pereira',
    role: 'Director clínico',
    degree: 'Licenciado em Medicina Dentária',
    school: 'Egas Moniz — Cooperativa de Ensino Superior',
  },

  address: {
    street: 'Rua Cândido dos Reis, n.º 318, Loja 2',
    postal: '2775-558',
    city: 'Carcavelos',
    country: 'Portugal',
    region: 'Cascais',
    lat: 38.6896861,
    lng: -9.3356474,
  },

  phone: {
    display: '969 159 553',
    tel: '+351969159553',
    // Rede móvel nacional — sem custos adicionais além da tarifa do operador.
    note: 'Chamada para a rede móvel nacional',
  },

  /**
   * WhatsApp — confirmado pelo cliente como activo neste número.
   * A mensagem pré-preenchida evita a primeira fricção ("o que escrevo?") e
   * faz chegar à clínica um pedido já legível em vez de um "olá".
   */
  whatsapp: {
    href:
      'https://wa.me/351969159553?text=' +
      encodeURIComponent('Olá! Gostaria de marcar uma consulta na clínica.'),
    label: 'WhatsApp',
  },

  /**
   * CONFIRMAR ANTES DO LANÇAMENTO — endereço de e-mail
   * ---------------------------------------------------
   * Foram encontrados dois endereços em uso, sem forma de determinar qual é o
   * canal oficial:
   *   (a) clinicadentariadrnunoalvespereira@outlook.pt
   *   (b) clinica.nap@gmail.com
   * Está publicado (a) por corresponder ao nome completo da marca e ser o
   * formato habitualmente usado como contacto institucional. NÃO é uma
   * decisão validada pela clínica. Trocar ou eliminar antes de publicar.
   */
  email: {
    primary: 'clinicadentariadrnunoalvespereira@outlook.pt',
    alternate: 'clinica.nap@gmail.com',
    confirmed: false,
  },

  hours: [
    { day: 'Segunda a sexta', slots: ['09:00 — 13:00', '15:00 — 20:00'], schema: ['Mo', 'Tu', 'We', 'Th', 'Fr'] },
    { day: 'Sábado', slots: ['09:00 — 13:00', '15:00 — 18:30'], schema: ['Sa'], note: 'O horário de sábado pode variar.' },
    { day: 'Domingo', slots: ['Encerrado'], schema: ['Su'], closed: true },
  ],

  social: [
    { label: 'Facebook', href: 'https://facebook.com/clinicadrnunoalvespereira', confirmed: true },
    /**
     * CONFIRMAR ANTES DO LANÇAMENTO — Instagram
     * Existem duas referências: @clinicadrnunoalvespereira e @cldentariadrnap.
     * Publicado o primeiro por ser idêntico ao identificador do Facebook, o que
     * o torna o mais provável. Verificar antes de publicar.
     */
    { label: 'Instagram', href: 'https://instagram.com/clinicadrnunoalvespereira', confirmed: false },
    { label: 'YouTube', href: 'https://youtube.com/@ClinicaNap', confirmed: true },
  ],
}

/**
 * Áreas clínicas.
 *
 * `price`  — valor publicado pela clínica, em euros. `null` quando não existe
 *            valor confirmado. Nunca estimar.
 * `code`   — numeração FDI (notação dentária internacional), usada como sistema
 *            de indexação editorial do site. É uma escolha gráfica: os números
 *            são reais enquanto notação, não representam dentes tratados.
 */
export const areas = [
  {
    code: '11',
    name: 'Observação e diagnóstico',
    price: 20,
    meta: '30 min',
    note: 'O primeiro passo. Avaliação do estado geral e definição do que é preciso fazer — ou do que não é.',
  },
  {
    code: '12',
    name: 'Medicina Dentária',
    price: 20,
    note: 'Consulta de medicina dentária geral.',
  },
  {
    code: '13',
    name: 'Odontopediatria',
    price: 25,
    note: 'Medicina dentária dedicada a crianças.',
  },
  {
    code: '14',
    name: 'Cirurgia Oral',
    price: 35,
  },
  {
    code: '15',
    name: 'Estética Dentária',
    price: 35,
  },
  {
    code: '16',
    name: 'Patologia Oral',
    price: 35,
  },
  {
    code: '17',
    name: 'Periodontologia',
    price: 35,
  },
  {
    code: '18',
    name: 'Branqueamento dentário',
    price: 150,
    meta: 'Inclui destartarização',
  },
  {
    code: '21',
    name: 'Próteses Totais Acrílicas',
    price: 230,
    from: true, // valor publicado pela clínica como "desde 230 €/arcada"
    unit: '/ arcada',
    meta: 'Pagamento a prestações',
    note: 'Detalhes e condições de pagamento a combinar.',
  },
]

/**
 * Especialidades referenciadas pela clínica sem valor publicado.
 * Apresentadas como áreas — sem preço, sem descrição clínica inventada.
 */
export const specialties = [
  { code: '22', name: 'Endodontia' },
  { code: '23', name: 'Prostodontia' },
  { code: '24', name: 'Implantologia Oral' },
  { code: '25', name: 'Ortodontia' },
]

export const conventions = [
  'ACP',
  'Advantage Saúde',
  'AOFA',
  'Cheque Dentista',
  'INCM',
  'Medicare',
  'Ordem dos Advogados',
  'SAMS Quadros',
]

export const nav = [
  { id: 'clinica', label: 'A clínica', code: '12' },
  { id: 'desde-2000', label: 'Desde 2000', code: '13' },
  { id: 'areas', label: 'Áreas e valores', code: '14' },
  { id: 'direcao', label: 'Direcção clínica', code: '15' },
  { id: 'espaco', label: 'O espaço', code: '16' },
  { id: 'convenios', label: 'Convénios', code: '17' },
  { id: 'contacto', label: 'Contacto', code: '18' },
]

/** Ano corrente, para a contagem de anos em actividade. */
export const currentYear = new Date().getFullYear()
export const yearsActive = currentYear - clinic.founded
