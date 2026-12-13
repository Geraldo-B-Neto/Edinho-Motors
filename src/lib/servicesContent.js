/*
 * Serviços da loja (conteúdo de exemplo: revisar com o cliente).
 * Cada um vira a página /servicos/<slug>.
 */
const faq = (question, answer) => ({ _key: question, question, answer })

export const fallbackServices = [
  {
    _id: 'service-troca',
    slug: 'troca-e-catira',
    icon: 'swap',
    title: 'Troca e catira',
    tagline: 'Seu usado entra no negócio e a gente calcula a volta na hora, para os dois lados.',
    intro:
      'Traga o seu carro, moto ou utilitário. A avaliação é feita no pátio, com a tabela FIPE na tela, e a proposta sai no mesmo atendimento.',
    modalities: [
      {
        name: 'Troca com volta',
        description: 'Seu veículo entra como parte do pagamento e você completa a diferença.',
        features: ['Volta à vista, no Pix ou financiada', 'Seu carro avaliado na hora', 'Transferência feita pela loja'],
      },
      {
        name: 'Troca por um mais barato',
        description: 'Quer reduzir? Você troca por um veículo de menor valor e recebe a diferença.',
        features: ['Volta paga para você', 'Ideal para quitar dívidas ou investir', 'Pagamento no fechamento'],
      },
      {
        name: 'Troca de carro financiado',
        description: 'Ainda está pagando? A loja quita o saldo devedor e desconta da avaliação.',
        features: ['Consulta do saldo com o banco', 'Quitação feita pela loja', 'Tudo descrito no contrato'],
      },
    ],
    steps: [
      { title: 'Mande os dados', text: 'Marca, modelo, ano e km pelo site ou WhatsApp. Fotos ajudam.' },
      { title: 'Avaliação', text: 'Referência FIPE na hora e avaliação presencial em cerca de 30 minutos.' },
      { title: 'Proposta', text: 'Valor da troca, volta e forma de pagamento, tudo por escrito.' },
      { title: 'Saia de carro novo', text: 'Documentação e transferência por nossa conta.' },
    ],
    faq: [
      faq('Como vocês avaliam meu carro?', 'Usamos a tabela FIPE como referência e conferimos estado, quilometragem, documentação e histórico no pátio. O valor final sai na avaliação presencial.'),
      faq('Aceitam carro financiado na troca?', 'Sim. Consultamos o saldo devedor com o banco, quitamos e descontamos esse valor da avaliação.'),
      faq('Posso trocar por um carro mais barato e receber a diferença?', 'Pode. Nesse caso a volta é paga para você no fechamento do negócio.'),
      faq('Aceitam moto ou caminhão na troca?', 'Sim, trabalhamos com carros, motos, utilitários e caminhões.'),
    ],
    ctaTitle: 'Quanto vale o seu carro na troca?',
  },
  {
    _id: 'service-compra',
    slug: 'compramos-seu-carro',
    icon: 'cash',
    title: 'Compramos seu carro',
    tagline: 'Venda rápida, sem anúncio, sem estranho em casa e com pagamento seguro.',
    intro: 'Não quer trocar? Compramos seu veículo à vista, com avaliação justa e pagamento no ato da transferência.',
    modalities: [
      {
        name: 'Venda à vista',
        description: 'Avaliação, proposta e pagamento no mesmo dia.',
        features: ['Pagamento via TED ou Pix', 'Sem taxa de anúncio', 'Transferência por nossa conta'],
      },
      {
        name: 'Carro com dívida',
        description: 'Compramos mesmo financiado, quitando o saldo com o banco.',
        features: ['Consulta do saldo devedor', 'Você recebe a diferença', 'Baixa do gravame'],
      },
      {
        name: 'Frota e empresas',
        description: 'Renovação de frota com compra de vários veículos.',
        features: ['Avaliação em lote', 'Nota fiscal', 'Retirada no local'],
      },
    ],
    steps: [
      { title: 'Dados do veículo', text: 'Envie modelo, ano, km e fotos.' },
      { title: 'Pré-avaliação', text: 'Faixa de valor pela FIPE e pelo estado informado.' },
      { title: 'Vistoria', text: 'Conferência rápida no pátio ou no seu endereço.' },
      { title: 'Pagamento', text: 'Dinheiro na conta e documento transferido.' },
    ],
    faq: [
      faq('Quanto tempo leva?', 'Em geral, avaliação e pagamento acontecem no mesmo dia, se a documentação estiver em ordem.'),
      faq('Preciso levar o carro até a loja?', 'O ideal é sim, mas para utilitários e frotas podemos ir até você.'),
      faq('Quais documentos preciso?', 'CRLV, documento com foto do proprietário e o manual e a chave reserva, se tiver.'),
      faq('Compram carro com multa?', 'Sim. Multas e débitos são descontados do valor e quitados pela loja.'),
    ],
    ctaTitle: 'Quer vender sem dor de cabeça?',
  },
  {
    _id: 'service-financiamento',
    slug: 'financiamento',
    icon: 'percent',
    title: 'Financiamento',
    tagline: 'Simulação em vários bancos para achar a parcela que cabe no seu bolso.',
    intro: 'Enviamos sua ficha para os bancos parceiros e trazemos a melhor condição. Seu usado pode ser a entrada.',
    modalities: [
      {
        name: 'CDC tradicional',
        description: 'Financiamento direto com o banco, de 12 a 60 meses.',
        features: ['Entrada a partir de 20%', 'Taxas negociadas', 'Resposta no mesmo dia'],
      },
      {
        name: 'Troca como entrada',
        description: 'Seu carro atual vira a entrada e o restante é financiado.',
        features: ['Sem dinheiro na mão', 'Avaliação na hora', 'Parcelas menores'],
      },
      {
        name: 'Refinanciamento da volta',
        description: 'Financie só a diferença da troca.',
        features: ['Valor menor financiado', 'Menos juros no total', 'Prazos flexíveis'],
      },
    ],
    steps: [
      { title: 'Simule', text: 'Monte entrada e prazo no simulador do site.' },
      { title: 'Ficha', text: 'Nome, CPF e renda: enviamos aos bancos.' },
      { title: 'Aprovação', text: 'Comparamos as respostas e trazemos a melhor.' },
      { title: 'Retirada', text: 'Assinatura do contrato e chave na mão.' },
    ],
    faq: [
      faq('A simulação do site é a parcela final?', 'Não. É uma estimativa com taxa de referência; a parcela final depende da análise de crédito.'),
      faq('Consigo financiar com nome restrito?', 'Depende do banco. Enviamos para parceiros com políticas diferentes.'),
      faq('Qual a entrada mínima?', 'Normalmente 20% do valor do veículo, mas o seu usado pode cobrir essa parte.'),
      faq('Posso quitar antes?', 'Sim, com desconto proporcional dos juros, conforme a lei.'),
    ],
    ctaTitle: 'Simule a parcela do seu próximo carro.',
  },
  {
    _id: 'service-consignacao',
    slug: 'consignacao',
    icon: 'store',
    title: 'Consignação',
    tagline: 'Deixe seu veículo à venda no nosso pátio e com os nossos anúncios.',
    intro: 'Você define o valor mínimo, a gente expõe, anuncia nas redes e atende os interessados.',
    modalities: [
      {
        name: 'Pátio + redes',
        description: 'Exposição na loja e divulgação no Instagram e no TikTok.',
        features: ['Fotos e vídeo profissionais', 'Atendimento dos interessados', 'Test drive acompanhado'],
      },
      {
        name: 'Somente anúncio',
        description: 'O carro fica com você e nós cuidamos da divulgação.',
        features: ['Anúncio nas redes da loja', 'Triagem dos contatos', 'Agendamento de visitas'],
      },
      {
        name: 'Consignação com troca',
        description: 'Ao vender, o valor já entra na compra do seu próximo carro.',
        features: ['Sem pressa para vender', 'Melhor valor de mercado', 'Troca facilitada'],
      },
    ],
    steps: [
      { title: 'Avaliação', text: 'Definimos juntos o valor de venda.' },
      { title: 'Contrato', text: 'Prazo, comissão e responsabilidades por escrito.' },
      { title: 'Divulgação', text: 'Fotos, vídeo e anúncio nas redes.' },
      { title: 'Venda', text: 'Você recebe o valor combinado.' },
    ],
    faq: [
      faq('Quanto custa?', 'A comissão é combinada no contrato e só é cobrada se o carro for vendido.'),
      faq('E se eu precisar do carro?', 'Na modalidade "somente anúncio", o carro fica com você.'),
      faq('Quem cuida do test drive?', 'Sempre acompanhado por um vendedor da loja.'),
      faq('Por quanto tempo fica consignado?', 'O prazo padrão é de 30 dias, renovável.'),
    ],
    ctaTitle: 'Venda pelo melhor valor sem perder tempo.',
  },
  {
    _id: 'service-documentacao',
    slug: 'documentacao',
    icon: 'doc',
    title: 'Documentação',
    tagline: 'Transferência, vistoria e regularização sem fila.',
    intro: 'Cuidamos da papelada da compra e da troca, com laudo cautelar e transferência no Detran.',
    modalities: [
      {
        name: 'Transferência',
        description: 'Comunicação de venda e transferência para o novo dono.',
        features: ['Reconhecimento de firma', 'Vistoria', 'Novo CRLV'],
      },
      {
        name: 'Laudo cautelar',
        description: 'Laudo de procedência para comprar e vender com segurança.',
        features: ['Histórico de leilão e sinistro', 'Conferência de chassi e motor', 'Relatório por escrito'],
      },
      {
        name: 'Regularização',
        description: 'Débitos, multas e baixa de gravame.',
        features: ['Consulta de débitos', 'Quitação de multas', 'Baixa do financiamento'],
      },
    ],
    steps: [
      { title: 'Consulta', text: 'Levantamos débitos e restrições.' },
      { title: 'Laudo', text: 'Cautelar com empresa credenciada.' },
      { title: 'Detran', text: 'Vistoria e transferência.' },
      { title: 'Entrega', text: 'Documento novo em mãos.' },
    ],
    faq: [
      faq('A transferência está inclusa?', 'Nas compras e trocas feitas na loja, a transferência é por nossa conta.'),
      faq('O que é o laudo cautelar?', 'Uma vistoria que confirma a procedência do veículo: chassi, motor, leilão e sinistro.'),
      faq('Quanto tempo demora?', 'Normalmente de 3 a 10 dias úteis, conforme o Detran.'),
      faq('Fazem só a documentação, sem compra?', 'Sim, sob consulta.'),
    ],
    ctaTitle: 'Comprou ou trocou? A papelada é com a gente.',
  },
]
