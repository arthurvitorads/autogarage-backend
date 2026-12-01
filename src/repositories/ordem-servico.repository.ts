import { Prisma, type PrismaClient } from '@prisma/client'
import type {
  IManutOrdemServico,
  IManutEvidenciaOrdemServico,
  IManutClassificacaoOrdemServico,
  IManutItemOrdemServico,
  IFiltroOrdemServico,
  IMovimentoOrdemServico,
} from '../interfaces/ordem-servico.js'
import { MAX_ORDER_EVIDENCES } from '../interfaces/ordem-servico.js'
import { ApiError } from '../interfaces/error.js'

const selecionarResponsavel = {
  cn_pessoa: true,
  an_nome: true,
  an_razao_social: true,
  an_cargo: true,
} satisfies Prisma.CadPessoaSelect

const incluirResponsaveis = {
  orderBy: { cn_pessoa: 'asc' },
  select: { pessoa: { select: selecionarResponsavel } },
} satisfies Prisma.OrdOrdemServico$responsaveisArgs

const prioridadeStatus = new Map(
  ['ABERTO', 'EM_ANDAMENTO', 'FINALIZADO', 'CANCELADO'].map((status, indice) => [status, indice]),
)

export class OrdemServicoRepository {
  constructor(private readonly db: PrismaClient) {}

  viewClassificacao() {
    return this.db.ordClassificacaoOs.findMany({
      orderBy: { cn_classificacao_os: 'asc' },
    })
  }

  manutClassificacao(id: bigint | null, dados: IManutClassificacaoOrdemServico) {
    return id === null
      ? this.db.ordClassificacaoOs.create({ data: dados })
      : this.db.ordClassificacaoOs.update({
          where: { cn_classificacao_os: id },
          data: { ...dados, dt_alt: new Date() },
        })
  }

  async view(page: number, limit: number, search: string, filters: IFiltroOrdemServico = {}) {
    const where = this.filtrosConsulta(search, filters)
    return this.paginarPorStatus(where, page, limit, (tx, janela) =>
      tx.ordOrdemServico.findMany({
        ...janela,
        select: {
          cn_ordem: true,
          nm_numero: true,
          cn_classificacao_os: true,
          ca_status: true,
          an_placa: true,
          an_marca: true,
          an_modelo: true,
          dt_entrada: true,
          dt_previsao: true,
          dt_inicio: true,
          venda: { select: { cn_venda: true, ca_status: true } },
          pessoa: { select: { an_nome: true, an_razao_social: true } },
          _count: { select: { itens: true } },
        },
        orderBy: { nm_numero: 'desc' },
      }),
    )
  }

  private paginarPorStatus<T>(
    where: Prisma.OrdOrdemServicoWhereInput,
    page: number,
    limit: number,
    consultar: (
      tx: Prisma.TransactionClient,
      janela: { where: Prisma.OrdOrdemServicoWhereInput; skip: number; take: number },
    ) => PromiseLike<T[]>,
  ) {
    return this.db.$transaction(
      async (tx) => {
        const grupos = await tx.ordOrdemServico.groupBy({
          by: ['ca_status'],
          where,
          _count: { _all: true },
        })
        grupos.sort(
          (a, b) =>
            (prioridadeStatus.get(a.ca_status) ?? prioridadeStatus.size) -
              (prioridadeStatus.get(b.ca_status) ?? prioridadeStatus.size) ||
            a.ca_status.localeCompare(b.ca_status),
        )

        const total = grupos.reduce((soma, grupo) => soma + grupo._count._all, 0)
        const consultas: PromiseLike<T[]>[] = []
        let skip = (page - 1) * limit
        let restante = limit
        for (const { ca_status, _count } of grupos) {
          if (restante === 0) break
          if (skip >= _count._all) {
            skip -= _count._all
            continue
          }

          const take = Math.min(restante, _count._all - skip)
          consultas.push(consultar(tx, { where: { AND: [where, { ca_status }] }, skip, take }))
          restante -= take
          skip = 0
        }

        const ordens = (await Promise.all(consultas)).flat()
        return { ordens, total }
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
    )
  }

  private filtrosConsulta(search: string, filters: IFiltroOrdemServico) {
    const where: Prisma.OrdOrdemServicoWhereInput = search
      ? {
          OR: [
            {
              an_placa: {
                contains: search.replace(/[\s-]/g, ''),
                mode: 'insensitive',
              },
            },
            { an_modelo: { contains: search, mode: 'insensitive' } },
            { an_marca: { contains: search, mode: 'insensitive' } },
            { pessoa: { an_nome: { contains: search, mode: 'insensitive' } } },
            {
              pessoa: {
                an_razao_social: { contains: search, mode: 'insensitive' },
              },
            },
            ...(/^\d+$/.test(search) && Number(search) <= 2147483647
              ? [{ nm_numero: Number(search) }]
              : []),
          ],
        }
      : {}
    if (filters.cliente?.length) where.cn_pessoa = { in: filters.cliente }
    if (filters.status?.length) where.ca_status = { in: filters.status }
    if (filters.classificacao?.length) where.cn_classificacao_os = { in: filters.classificacao }
    if (filters.marca?.length) where.an_marca = { in: filters.marca, mode: 'insensitive' }
    if (filters.modelo?.length) where.an_modelo = { in: filters.modelo, mode: 'insensitive' }
    if (filters.inicio || filters.fim)
      where.dt_entrada = {
        ...(filters.inicio ? { gte: filters.inicio } : {}),
        ...(filters.fim ? { lte: filters.fim } : {}),
      }
    return where
  }

  async viewRelatorio(page: number, limit: number, filters: IFiltroOrdemServico) {
    const where = this.filtrosConsulta('', filters)
    return this.paginarPorStatus(where, page, limit, (tx, janela) =>
      tx.ordOrdemServico.findMany({
        ...janela,
        select: {
          nm_numero: true,
          ca_status: true,
          dt_entrada: true,
          dt_previsao: true,
          an_placa: true,
          an_marca: true,
          an_modelo: true,
          pessoa: { select: { an_nome: true, an_razao_social: true } },
        },
        orderBy: { nm_numero: 'desc' },
      }),
    )
  }

  paramClientesRelatorio() {
    return this.db.cadPessoa.findMany({
      where: { ordens: { some: {} } },
      select: { cn_pessoa: true, an_nome: true, an_razao_social: true },
      orderBy: [{ an_nome: 'asc' }, { an_razao_social: 'asc' }, { cn_pessoa: 'asc' }],
    })
  }

  paramFuncionarios() {
    return this.db.cadPessoa.findMany({
      where: { bo_sts_reg: true, bo_categ_func: true },
      select: selecionarResponsavel,
      orderBy: [{ an_nome: 'asc' }, { an_razao_social: 'asc' }],
    })
  }

  async consultarPlaca(placa: string) {
    const veiculo = await this.db.cadVeiculo.findUnique({
      where: { an_placa: placa },
      select: {
        nm_ano: true,
        an_cor: true,
        modelo: { select: { an_descr: true, marca: { select: { an_descr: true } } } },
      },
    })
    if (!veiculo) return null
    return {
      an_marca: veiculo.modelo.marca.an_descr,
      an_modelo: veiculo.modelo.an_descr,
      nm_ano: veiculo.nm_ano,
      an_cor: veiculo.an_cor,
    }
  }

  async paramVeiculos() {
    const marcas = await this.db.cadMarcaVeiculo.findMany({
      orderBy: { an_descr: 'asc' },
      select: {
        cn_marca_veiculo: true,
        an_descr: true,
        modelos: {
          select: { cn_mod_veiculo: true, an_descr: true },
          orderBy: { an_descr: 'asc' },
        },
      },
    })
    return marcas.map((marca) => ({
      cn_marca_veiculo: marca.cn_marca_veiculo,
      an_marca: marca.an_descr,
      modelos: marca.modelos,
    }))
  }

  manutMarcaVeiculo(id: number | null, an_descr: string) {
    const data = { an_descr, ca_chave: an_descr.toLowerCase() }
    if (id === null) return this.db.cadMarcaVeiculo.create({ data })

    return this.db.$transaction(
      async (transaction) => {
        const where = { cn_marca_veiculo: id }
        const anterior = await transaction.cadMarcaVeiculo.findUniqueOrThrow({ where })
        const marca = await transaction.cadMarcaVeiculo.update({ where, data })
        if (anterior.an_descr !== an_descr) {
          await transaction.ordOrdemServico.updateMany({
            where: { an_marca: { equals: anterior.an_descr, mode: 'insensitive' } },
            data: { an_marca: an_descr },
          })
        }
        return marca
      },
      { isolationLevel: 'Serializable' },
    )
  }

  manutModeloVeiculo(id: number | null, cn_marca_veiculo: number, an_descr: string) {
    const data = { cn_marca_veiculo, an_descr, ca_chave: an_descr.toLowerCase() }
    return this.db.$transaction(
      async (transaction) => {
        const marca = await transaction.cadMarcaVeiculo.findUnique({ where: { cn_marca_veiculo } })
        if (!marca) throw new ApiError(400, 'Selecione uma marca cadastrada.')
        if (id === null) return transaction.cadModeloVeiculo.create({ data })

        const where = { cn_mod_veiculo: id }
        const anterior = await transaction.cadModeloVeiculo.findUniqueOrThrow({
          where,
          include: { marca: true },
        })
        const modelo = await transaction.cadModeloVeiculo.update({ where, data })
        if (anterior.an_descr !== an_descr || anterior.cn_marca_veiculo !== cn_marca_veiculo) {
          await transaction.ordOrdemServico.updateMany({
            where: {
              an_marca: { equals: anterior.marca.an_descr, mode: 'insensitive' },
              an_modelo: { equals: anterior.an_descr, mode: 'insensitive' },
            },
            data: { an_marca: marca.an_descr, an_modelo: an_descr },
          })
        }
        return modelo
      },
      { isolationLevel: 'Serializable' },
    )
  }

  private async gravarVeiculo(transaction: Prisma.TransactionClient, dados: IManutOrdemServico) {
    const marca = await transaction.cadMarcaVeiculo.findUnique({
      where: { ca_chave: dados.an_marca.toLowerCase() },
    })
    if (!marca) throw new ApiError(400, 'Selecione uma marca cadastrada.')
    const modelo = await transaction.cadModeloVeiculo.findUnique({
      where: {
        cn_marca_veiculo_ca_chave: {
          cn_marca_veiculo: marca.cn_marca_veiculo,
          ca_chave: dados.an_modelo.toLowerCase(),
        },
      },
    })
    if (!modelo) throw new ApiError(400, 'Selecione um modelo cadastrado para a marca.')
    const atributos = {
      cn_mod_veiculo: modelo.cn_mod_veiculo,
      nm_ano: dados.nm_ano,
      an_cor: dados.an_cor,
    }
    await transaction.cadVeiculo.upsert({
      where: { an_placa: dados.an_placa },
      create: { an_placa: dados.an_placa, ...atributos },
      update: { ...atributos, dt_alt: new Date() },
    })
    return { an_marca: marca.an_descr, an_modelo: modelo.an_descr }
  }

  viewEvidencias(id: bigint) {
    return this.db.ordEvidenciaOs.findMany({
      where: { cn_ordem: id },
      orderBy: { cn_evidencia: 'asc' },
    })
  }

  detalhar(id: bigint) {
    return this.db.ordOrdemServico.findUnique({
      where: { cn_ordem: id },
      include: {
        venda: { select: { cn_venda: true, ca_status: true } },
        pessoa: true,
        responsaveis: incluirResponsaveis,
        itens: { orderBy: { cn_item: 'asc' } },
      },
    })
  }

  manutIncEvidencia(cn_ordem: bigint, dados: IManutEvidenciaOrdemServico) {
    return this.db.$transaction(
      async (transaction) => {
        await this.buscarOrdemEditavel(transaction, cn_ordem)
        const count = await transaction.ordEvidenciaOs.count({ where: { cn_ordem } })
        if (count >= MAX_ORDER_EVIDENCES)
          throw new ApiError(400, 'Uma ordem pode ter até cinco imagens.')
        return transaction.ordEvidenciaOs.create({ data: { ...dados, cn_ordem } })
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    )
  }

  manutAltDescricaoEvidencia(cn_ordem: bigint, cn_evidencia: bigint, an_descr: string) {
    return this.db.$transaction(
      async (transaction) => {
        await this.buscarOrdemEditavel(transaction, cn_ordem)
        const { count } = await transaction.ordEvidenciaOs.updateMany({
          where: { cn_ordem, cn_evidencia },
          data: { an_descr },
        })
        if (!count) throw new ApiError(404, 'Imagem não encontrada nesta ordem de serviço.')
        return { an_descr }
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    )
  }

  private async buscarOrdemEditavel(transaction: Prisma.TransactionClient, id: bigint) {
    const ordem = await transaction.ordOrdemServico.findUnique({
      where: { cn_ordem: id },
    })
    if (!ordem) throw new ApiError(404, 'Ordem de serviço não encontrada.')
    if (ordem.ca_status === 'FINALIZADO' || ordem.ca_status === 'CANCELADO')
      throw new ApiError(409, 'Esta ordem está encerrada e permite apenas consulta.')
    return ordem
  }

  manutMovimentar(id: bigint, dados: IMovimentoOrdemServico) {
    return this.db.$transaction(
      async (transaction) => {
        const ordem = await transaction.ordOrdemServico.findUnique({
          where: { cn_ordem: id },
          include: { venda: { select: { ca_status: true } } },
        })
        if (!ordem) throw new ApiError(404, 'Ordem de serviço não encontrada.')
        if (dados.acao === 'REABRIR') {
          if (
            ordem.ca_status !== 'FINALIZADO' ||
            (ordem.venda && ordem.venda.ca_status !== 'CANCELADA')
          )
            throw new ApiError(409, 'Só é possível reabrir uma O.S. finalizada sem venda ativa.')
        } else if (ordem.ca_status === 'FINALIZADO' || ordem.ca_status === 'CANCELADO') {
          throw new ApiError(409, 'Esta ordem está encerrada e permite apenas consulta.')
        }
        if (
          (dados.acao === 'INICIAR' && ordem.ca_status !== 'ABERTO') ||
          (dados.acao === 'FINALIZAR' && ordem.ca_status !== 'EM_ANDAMENTO')
        )
          throw new ApiError(409, 'Ação indisponível para o status atual da ordem.')
        const agora = new Date()
        const data =
          dados.acao === 'REABRIR'
            ? { ca_status: 'ABERTO' }
            : dados.acao === 'INICIAR'
              ? { ca_status: 'EM_ANDAMENTO', dt_inicio: agora }
              : dados.acao === 'FINALIZAR'
                ? { ca_status: 'FINALIZADO', dt_finalizacao: agora }
                : {
                    ca_status: 'CANCELADO',
                    dt_cancelamento: agora,
                    an_motivo_cancelamento: dados.an_motivo_cancelamento,
                  }
        if (dados.acao === 'CANCELAR') {
          const produtos = await transaction.ordItemOs.groupBy({
            by: ['cn_produto'],
            where: { cn_ordem: id, ca_tipo: 'PRODUTO', cn_produto: { not: null } },
            _sum: { qt_quantidade: true },
            orderBy: { cn_produto: 'asc' },
          })
          for (const { cn_produto, _sum } of produtos) {
            if (cn_produto === null || _sum.qt_quantidade === null) continue
            await transaction.cadProduto.update({
              where: { cn_produto },
              data: { qt_estoque: { increment: _sum.qt_quantidade }, dt_alt: agora },
            })
          }
        }
        return transaction.ordOrdemServico.update({
          where: { cn_ordem: id },
          data: dados.acao === 'REABRIR' ? data : { ...data, dt_alt: agora },
          include: {
            venda: { select: { cn_venda: true, ca_status: true } },
            pessoa: true,
            responsaveis: incluirResponsaveis,
            itens: true,
          },
        })
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    )
  }

  manutOrdemServico(id: bigint | null, dados: IManutOrdemServico) {
    return this.db.$transaction(
      async (transaction) => {
        const { cn_responsaveis, evidencias = [], descricoes_evidencias = [], ...data } = dados
        const existente = id === null ? null : await this.buscarOrdemEditavel(transaction, id)
        const pessoa = await transaction.cadPessoa.findUnique({
          where: { cn_pessoa: data.cn_pessoa },
        })
        if (!pessoa?.bo_sts_reg || !pessoa.bo_categ_cliente)
          throw new ApiError(400, 'Selecione um cliente ativo.')
        if (data.cn_classificacao_os !== null) {
          const classificacao = await transaction.ordClassificacaoOs.findUnique({
            where: { cn_classificacao_os: data.cn_classificacao_os },
          })
          if (!classificacao?.bo_sts_reg)
            throw new ApiError(400, 'Selecione uma classificação ativa.')
        }

        let nomeResponsavel = existente?.an_responsavel ?? ''
        if (cn_responsaveis !== undefined) {
          const anteriores =
            id === null
              ? []
              : await transaction.ordResponsavelOs.findMany({
                  where: { cn_ordem: id },
                  select: { cn_pessoa: true },
                })
          const pessoas = await transaction.cadPessoa.findMany({
            where: {
              cn_pessoa: { in: cn_responsaveis },
              OR: [
                { bo_sts_reg: true, bo_categ_func: true },
                { cn_pessoa: { in: anteriores.map((pessoa) => pessoa.cn_pessoa) } },
              ],
            },
            select: selecionarResponsavel,
            orderBy: { an_nome: 'asc' },
          })
          if (pessoas.length !== cn_responsaveis.length)
            throw new ApiError(400, 'Selecione funcionários ativos como responsáveis.')
          nomeResponsavel = pessoas
            .map((pessoa) => pessoa.an_nome ?? pessoa.an_razao_social ?? '')
            .join(', ')
        }

        const veiculo = await this.gravarVeiculo(transaction, dados)
        const dadosOrdem = {
          ...data,
          ...veiculo,
          an_responsavel: nomeResponsavel,
        }
        const order =
          id === null
            ? await transaction.ordOrdemServico.create({ data: dadosOrdem })
            : await transaction.ordOrdemServico.update({
                where: { cn_ordem: id },
                data: { ...dadosOrdem, dt_alt: new Date() },
              })

        if (cn_responsaveis !== undefined) {
          const where = { cn_ordem: order.cn_ordem }
          if (id !== null) await transaction.ordResponsavelOs.deleteMany({ where })
          if (cn_responsaveis.length)
            await transaction.ordResponsavelOs.createMany({
              data: cn_responsaveis.map((cn_pessoa) => ({ ...where, cn_pessoa })),
            })
        }

        for (const { cn_evidencia, an_descr } of descricoes_evidencias) {
          const { count } = await transaction.ordEvidenciaOs.updateMany({
            where: { cn_ordem: order.cn_ordem, cn_evidencia },
            data: { an_descr },
          })
          if (!count) throw new ApiError(400, 'A imagem não pertence a esta ordem de serviço.')
        }

        if (evidencias.length) {
          const where = { cn_ordem: order.cn_ordem }
          const count = await transaction.ordEvidenciaOs.count({ where })
          if (count + evidencias.length > MAX_ORDER_EVIDENCES)
            throw new ApiError(400, 'Uma ordem pode ter até cinco imagens.')
          await transaction.ordEvidenciaOs.createMany({
            data: evidencias.map((evidence) => ({ ...evidence, ...where })),
          })
        }

        return transaction.ordOrdemServico.findUniqueOrThrow({
          where: { cn_ordem: order.cn_ordem },
          include: {
            venda: { select: { cn_venda: true, ca_status: true } },
            pessoa: true,
            responsaveis: incluirResponsaveis,
            itens: { orderBy: { cn_item: 'asc' } },
          },
        })
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    )
  }

  manutItem(codigoOrdem: bigint, codigoItem: bigint | null, dados: IManutItemOrdemServico) {
    return this.db.$transaction(
      async (transaction) => {
        await this.buscarOrdemEditavel(transaction, codigoOrdem)
        const existente =
          codigoItem === null
            ? null
            : await transaction.ordItemOs.findFirst({
                where: { cn_item: codigoItem, cn_ordem: codigoOrdem },
              })
        if (codigoItem !== null && !existente)
          throw new ApiError(404, 'Item não encontrado nesta ordem.')
        const acumulado =
          codigoItem === null && dados.ca_tipo === 'PRODUTO'
            ? await transaction.ordItemOs.findFirst({
                where: { cn_ordem: codigoOrdem, ca_tipo: 'PRODUTO', cn_produto: dados.cn_produto },
                orderBy: { cn_item: 'asc' },
              })
            : null
        const quantidade = new Prisma.Decimal(dados.qt_quantidade).plus(
          acumulado?.qt_quantidade ?? 0,
        )
        if (quantidade.greaterThan('999999999.999'))
          throw new ApiError(400, 'Quantidade do item excede o limite permitido.')
        const valorUnitario = acumulado?.vl_unitario ?? dados.vl_unitario
        // Restore the previous movement before applying the new one; rollback covers both.
        if (existente?.cn_produto != null)
          await transaction.cadProduto.update({
            where: { cn_produto: existente.cn_produto },
            data: {
              qt_estoque: { increment: existente.qt_quantidade },
              dt_alt: new Date(),
            },
          })
        let descricao: string
        let unidade = ''
        if (dados.ca_tipo === 'PRODUTO') {
          const produto = await transaction.cadProduto.findUnique({
            where: { cn_produto: dados.cn_produto! },
          })
          if (!produto?.bo_sts_reg) throw new ApiError(400, 'Produto inativo ou inexistente.')
          const result = await transaction.cadProduto.updateMany({
            where: {
              cn_produto: produto.cn_produto,
              qt_estoque: { gte: dados.qt_quantidade },
            },
            data: {
              qt_estoque: { decrement: dados.qt_quantidade },
              dt_alt: new Date(),
            },
          })
          if (result.count !== 1) throw new ApiError(409, 'Estoque insuficiente para este item.')
          descricao = produto.an_nome
          unidade = produto.ca_unidade
        } else {
          const servico = await transaction.cadServico.findUnique({
            where: { cn_servico: dados.cn_servico! },
          })
          if (!servico?.bo_sts_reg) throw new ApiError(400, 'Serviço inativo ou inexistente.')
          descricao = servico.an_nome
        }
        const total = quantidade.mul(valorUnitario).toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP)
        if (total.mul(100).greaterThan(Number.MAX_SAFE_INTEGER))
          throw new ApiError(400, 'Total do item excede o limite permitido.')
        const data = {
          ...dados,
          qt_quantidade: quantidade,
          vl_unitario: valorUnitario,
          cn_ordem: codigoOrdem,
          an_descr: descricao,
          ca_unidade: unidade,
          vl_total: total,
        }
        const idItem = codigoItem ?? acumulado?.cn_item ?? null
        const item =
          idItem === null
            ? await transaction.ordItemOs.create({ data })
            : await transaction.ordItemOs.update({
                where: { cn_item: idItem },
                data: { ...data, dt_alt: new Date() },
              })
        const soma = await transaction.ordItemOs.aggregate({
          where: { cn_ordem: codigoOrdem },
          _sum: { vl_total: true },
        })
        if (soma._sum.vl_total?.mul(100).greaterThan(Number.MAX_SAFE_INTEGER))
          throw new ApiError(400, 'Total da ordem excede o limite permitido.')
        await transaction.ordOrdemServico.update({
          where: { cn_ordem: codigoOrdem },
          data: { dt_alt: new Date() },
        })
        return item
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    )
  }

  manutRemoverItem(codigoOrdem: bigint, codigoItem: bigint) {
    return this.db.$transaction(
      async (transaction) => {
        await this.buscarOrdemEditavel(transaction, codigoOrdem)
        const item = await transaction.ordItemOs.findFirst({
          where: { cn_item: codigoItem, cn_ordem: codigoOrdem },
        })
        if (!item) throw new ApiError(404, 'Item não encontrado nesta ordem.')
        if (item.cn_produto !== null)
          await transaction.cadProduto.update({
            where: { cn_produto: item.cn_produto },
            data: {
              qt_estoque: { increment: item.qt_quantidade },
              dt_alt: new Date(),
            },
          })
        await transaction.ordItemOs.delete({ where: { cn_item: codigoItem } })
        await transaction.ordOrdemServico.update({
          where: { cn_ordem: codigoOrdem },
          data: { dt_alt: new Date() },
        })
        return { cn_item: codigoItem.toString() }
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    )
  }
}

export type IOrdemServicoRepository = Pick<
  OrdemServicoRepository,
  | 'viewClassificacao'
  | 'manutClassificacao'
  | 'view'
  | 'viewRelatorio'
  | 'paramClientesRelatorio'
  | 'detalhar'
  | 'paramFuncionarios'
  | 'consultarPlaca'
  | 'paramVeiculos'
  | 'manutMarcaVeiculo'
  | 'manutModeloVeiculo'
  | 'viewEvidencias'
  | 'manutIncEvidencia'
  | 'manutAltDescricaoEvidencia'
  | 'manutOrdemServico'
  | 'manutMovimentar'
  | 'manutItem'
  | 'manutRemoverItem'
>
