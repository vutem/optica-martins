/**
 * Dados institucionais da loja. Tudo que aparece no rodapé, nos botões de
 * WhatsApp e no agendamento sai daqui. Campos vazios são ocultados ou trocados
 * por um caminho alternativo (ex.: sem WhatsApp, o contato vai para o Instagram).
 */
export const site = {
  name: 'Óptica Martins',
  shortName: 'Martins',
  tagline: 'Veja o mundo com uma nova perspectiva.',
  about:
    'Uma ótica feita para quem enxerga os óculos como parte de quem é. Curadoria de armações, orientação sobre lentes e atendimento sem pressa.',
  instagram: { handle: 'opticamartins', url: 'https://www.instagram.com/opticamartins/' },
  /** Somente dígitos, com DDI e DDD. Ex.: '5511999999999'. */
  whatsapp: '',
  phone: '',
  email: '',
  /** Linhas do endereço exibidas no rodapé. Deixe vazio para ocultar. */
  address: [] as string[],
  mapsUrl: '',
  hours: [
    { label: 'Segunda a sexta', value: '9h às 18h' },
    { label: 'Sábado', value: '9h às 13h' },
    { label: 'Domingo', value: 'Fechado' },
  ],
  /**
   * Marcas parceiras com autorização de uso de logotipo.
   * Só adicione marcas com autorização formal. Sem marcas, a faixa mostra os
   * pilares da curadoria da loja.
   */
  brands: [] as { name: string; logo: string; url?: string }[],
  installments: { max: 10, minValue: 50 },
}

export function whatsappLink(message: string) {
  if (site.whatsapp) return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`
  return `https://ig.me/m/${site.instagram.handle}`
}

export const contactChannelLabel = site.whatsapp ? 'WhatsApp' : 'Instagram Direct'
