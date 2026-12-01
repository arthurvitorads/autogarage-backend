import { Prisma, type PrismaClient } from '@prisma/client'
import type {
  IFiltroRankingVenda,
  IFiltroRelatorioVenda,
  IManutVenda,
  TStatusVenda,
} from '../interfaces/faturamento.js'
import { ApiError } from '../interfaces/error.js'
import { createHash } from 'node:crypto'

const incluirItens = {
  itens: { orderBy: { cn_item_venda: 'asc' } },
} satisfies Prisma.FatVendaInclude
type TVenda = Prisma.FatVendaGetPayload<{ include: typeof incluirItens }>
type TProdutoQuantidade = { cn_produto?: number | null; qt_quantidade: Prisma.Decimal.Value }

export class FaturamentoRepository {
  constructor(private readonly db: PrismaClient) {}

  async view(page: number, limit: number, search: string, filtros: IFiltroRelatorioVenda) {
    const digitos = search.replace(/^0+/, '')
    const codigo = /^\d{1,19}$/.test(digitos) ? BigInt(digitos) : null
    const where: Prisma.FatVendaWhereInput = {
      ...(filtros.status?.length ? { ca_status: { in: filtros.status } } : {}),
      ...(filtros.inicio || filtros.fim ? { dt_inc: this.intervalo(filtros) } : {}),
      ...(search
        ? {
            OR: [
              { an_cliente: { contains: search, mode: 'insensitive' } },
              ...(codigo !== null && codigo <= 9223372036854775807n ? [{ cn_venda: codigo }] : []),
              ...(codigo !== null && codigo <= 2147483647n ? [{ nm_ordem: Number(codigo) }] : []),
            ],
          }
        : {}),
    }
    const [vendas, total] = await this.db.$transaction([
      this.db.fatVenda.findMany({
        where,
        select: {
          cn_venda: true,
          nm_ordem: true,
          an_cliente: true,
          ca_status: true,
          vl_total: true,
          dt_inc: true,
          dt_faturamento: true,
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { cn_venda: 'desc' },
      }),
      this.db.fatVenda.count({ where }),
    ])
    return { vendas, total }
  }

  async viewResumo(filtros: IFiltroRelatorioVenda) {
    const [contagens, meses] = await this.db.$transaction([
      this.db.fatVenda.groupBy({
        by: ['ca_status'],
        where: { dt_inc: this.intervalo(filtros) },
        _count: { _all: true },
      }),
      this.db.$queryRaw<
        { mes: string; total: Prisma.Decimal; produtos: Prisma.Decimal; servicos: Prisma.Decimal }[]
      >`
        with periodo as (
          select date_trunc('month', now() at time zone 'America/Sao_Paulo') as atual
        ), meses as (
          select generate_series(atual - interval '11 months', atual, interval '1 month') as mes
          from periodo
        ), vendas as (
          select v.*, date_trunc('month', v.dt_faturamento at time zone 'America/Sao_Paulo') as mes
          from fat_venda v cross join periodo p
          where v.ca_status = 'FATURADA'
            and v.dt_faturamento >= ((p.atual - interval '11 months') at time zone 'America/Sao_Paulo')
            and v.dt_faturamento < ((p.atual + interval '1 month') at time zone 'America/Sao_Paulo')
        ), totais as (
          select v.mes, sum(v.vl_total) as total,
            sum(coalesce(i.produtos, 0) + v.vl_acrescimo_prod - v.vl_desconto_prod) as produtos,
            sum(coalesce(i.servicos, 0) + v.vl_acrescimo_serv - v.vl_desconto_serv) as servicos
          from vendas v
          cross join lateral (
            select sum(vl_total) filter (where ca_tipo = 'PROD') as produtos,
                   sum(vl_total) filter (where ca_tipo = 'SERV') as servicos
            from fat_item_venda where cn_venda = v.cn_venda
          ) i
          group by v.mes
        )
        select to_char(m.mes, 'YYYY-MM') as mes, coalesce(t.total, 0) as total,
          coalesce(t.produtos, 0) as produtos, coalesce(t.servicos, 0) as servicos
        from meses m left join totais t on t.mes = m.mes
        order by m.mes
      `,
    ])
    return {
      contagens: Object.fromEntries(
        contagens.map(({ ca_status, _count }) => [ca_status, _count._all]),
      ),
      meses: meses.map(({ mes, total, produtos, servicos }) => ({
        mes,
        total: Number(total),
        produtos: Number(produtos),
        servicos: Number(servicos),
      })),
    }
  }

  async viewRelatorio(page: number, limit: number, filtros: IFiltroRelatorioVenda) {
    const where: Prisma.FatVendaWhereInput = {
      ...(filtros.status?.length ? { ca_status: { in: filtros.status } } : {}),
      ...(filtros.cliente?.length ? { cn_pessoa: { in: filtros.cliente } } : {}),
      ...(filtros.comOrdem === undefined
        ? {}
        : { cn_ordem: filtros.comOrdem ? { not: null } : null }),
      ...(filtros.inicio || filtros.fim ? { dt_inc: this.intervalo(filtros) } : {}),
    }
    const [vendas, total] = await this.db.$transaction([
      this.db.fatVenda.findMany({
        where,
        select: {
          cn_venda: true,
          cn_ordem: true,
          nm_ordem: true,
          an_cliente: true,
          ca_status: true,
          vl_total: true,
          dt_inc: true,
          dt_faturamento: true,
        },
        orderBy: { cn_venda: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.db.fatVenda.count({ where }),
    ])
    return { vendas, total }
  }

  paramRelatorio() {
    return this.db.cadPessoa.findMany({
      where: { vendas: { some: {} } },
      select: { cn_pessoa: true, an_nome: true, an_razao_social: true },
      orderBy: [{ an_nome: 'asc' }, { an_razao_social: 'asc' }, { cn_pessoa: 'asc' }],
    })
  }

  async viewRanking(filtros: IFiltroRankingVenda) {
    const grupos = await this.db.fatItemVenda.groupBy({
      by: ['ca_tipo', 'cn_produto', 'cn_servico'],
      where: {
        ...(filtros.tipo?.length ? { ca_tipo: { in: filtros.tipo } } : {}),
        venda: { ca_status: 'FATURADA', dt_faturamento: { not: null, ...this.intervalo(filtros) } },
      },
      _sum: { qt_quantidade: true },
      _max: { an_descr: true },
      orderBy: [
        { _sum: { qt_quantidade: 'desc' } },
        { ca_tipo: 'asc' },
        { cn_produto: 'asc' },
        { cn_servico: 'asc' },
      ],
    })
    return grupos.map((item) => ({
      ca_tipo: item.ca_tipo,
      codigo: item.cn_produto ?? item.cn_servico,
      an_descr: item._max.an_descr ?? '',
      qt_quantidade: Number(item._sum.qt_quantidade ?? 0),
    }))
  }

  private intervalo(filtros: IFiltroRankingVenda | IFiltroRelatorioVenda) {
    return {
      ...(filtros.inicio ? { gte: filtros.inicio } : {}),
      ...(filtros.fim ? { lte: filtros.fim } : {}),
    }
  }

  detalhar(id: bigint) {
    return this.db.fatVenda.findUnique({ where: { cn_venda: id }, include: incluirItens })
  }

  manutInc(values: IManutVenda, uid: string, chave: string) {
    const hash = createHash('sha256')
      .update(
        JSON.stringify(values, (_key, value) =>
          typeof value === 'bigint' ? value.toString() : value,
        ),
      )
      .digest('hex')
    return this.transacao(async (tx) => {
      const repetida = await tx.fatVenda.findUnique({
        where: { ca_chave_requisicao: chave },
        include: incluirItens,
      })
      if (repetida) {
        if (repetida.ca_id_firebase !== uid || repetida.ca_hash_requisicao !== hash)
          throw new ApiError(409, 'Chave da requisição já utilizada em outra venda.')
        return repetida
      }

      const ordem = values.cn_ordem === null ? null : await this.buscarOrdem(tx, values.cn_ordem)
      if (ordem?.venda) throw new ApiError(409, 'Esta O.S. já possui uma venda registrada.')
      if (ordem && ordem.cn_pessoa !== values.cn_pessoa)
        throw new ApiError(400, 'O cliente deve ser o mesmo da O.S.')
      const dados = await this.prepararVenda(tx, values, [], ordem?.itens ?? [])
      return tx.fatVenda.create({
        data: {
          ...dados.data,
          cn_ordem: values.cn_ordem,
          nm_ordem: ordem?.nm_numero ?? null,
          ca_id_firebase: uid,
          ca_chave_requisicao: chave,
          ca_hash_requisicao: hash,
          itens: { create: dados.itens },
        },
        include: incluirItens,
      })
    })
  }

  manutFaturar(id: bigint, values: IManutVenda) {
    return this.transacao(async (tx) => {
      const venda = await this.buscarVenda(tx, id, 'ABERTA')
      if (values.cn_ordem !== venda.cn_ordem)
        throw new ApiError(400, 'O vínculo com a O.S. não pode ser alterado.')
      const ordem = venda.cn_ordem === null ? null : await this.buscarOrdem(tx, venda.cn_ordem)
      if (ordem && ordem.cn_pessoa !== values.cn_pessoa)
        throw new ApiError(400, 'O cliente deve ser o mesmo da O.S.')
      const dados = await this.prepararVenda(tx, values, venda.itens, ordem?.itens ?? [])
      await this.movimentarEstoque(tx, dados.itens, ordem?.itens ?? [], false)
      const agora = new Date()
      return tx.fatVenda.update({
        where: { cn_venda: id },
        data: {
          ...dados.data,
          ca_status: 'FATURADA',
          dt_faturamento: agora,
          dt_alt: agora,
          itens: { deleteMany: {}, create: dados.itens },
        },
        include: incluirItens,
      })
    })
  }

  manutCancelar(id: bigint) {
    return this.transacao(async (tx) => {
      const venda = await this.buscarVenda(tx, id, 'ABERTA', 'FATURADA')
      if (venda.ca_status === 'FATURADA') {
        const ordem = venda.cn_ordem === null ? null : await this.buscarOrdem(tx, venda.cn_ordem)
        await this.movimentarEstoque(tx, venda.itens, ordem?.itens ?? [], true)
      }
      return tx.fatVenda.update({
        where: { cn_venda: id },
        data: { ca_status: 'CANCELADA', cn_ordem: null, dt_alt: new Date() },
        select: { cn_venda: true },
      })
    })
  }

  manutEstornar(id: bigint) {
    return this.transacao(async (tx) => {
      const venda = await this.buscarVenda(tx, id, 'FATURADA')
      const ordem = venda.cn_ordem === null ? null : await this.buscarOrdem(tx, venda.cn_ordem)
      await this.movimentarEstoque(tx, venda.itens, ordem?.itens ?? [], true)
      return tx.fatVenda.update({
        where: { cn_venda: id },
        data: { ca_status: 'ABERTA', dt_faturamento: null, dt_alt: new Date() },
        include: incluirItens,
      })
    })
  }

  private transacao<T>(operacao: (tx: Prisma.TransactionClient) => Promise<T>) {
    return this.db.$transaction(operacao, {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
    })
  }

  private async buscarVenda(tx: Prisma.TransactionClient, id: bigint, ...statuses: TStatusVenda[]) {
    const venda = await tx.fatVenda.findUnique({ where: { cn_venda: id }, include: incluirItens })
    if (!venda) throw new ApiError(404, 'Venda não encontrada.')
    if (!statuses.some((status) => venda.ca_status === status))
      throw new ApiError(409, 'Operação indisponível para o status da venda.')
    return venda
  }

  private async buscarOrdem(tx: Prisma.TransactionClient, id: bigint) {
    const ordem = await tx.ordOrdemServico.findUnique({
      where: { cn_ordem: id },
      include: { itens: { include: { produto: true } }, venda: { select: { cn_venda: true } } },
    })
    if (!ordem || ordem.ca_status !== 'FINALIZADO')
      throw new ApiError(409, 'A O.S. deve estar finalizada para registrar ou faturar a venda.')
    return ordem
  }

  private async prepararVenda(
    tx: Prisma.TransactionClient,
    values: IManutVenda,
    anteriores: TVenda['itens'],
    itensOrdem: Awaited<ReturnType<FaturamentoRepository['buscarOrdem']>>['itens'],
  ) {
    const pessoa = await tx.cadPessoa.findUnique({
      where: { cn_pessoa: values.cn_pessoa },
      include: { endereco: { include: { estado: { select: { ca_uf: true } } } } },
    })
    if (!pessoa) throw new ApiError(404, 'Cliente não encontrado.')
    if (values.cn_ordem === null && (!pessoa.bo_sts_reg || !pessoa.bo_categ_cliente))
      throw new ApiError(400, 'Selecione um cliente ativo.')

    const idsProdutos = values.itens.flatMap((item) =>
      item.cn_produto === null ? [] : [item.cn_produto],
    )
    const idsServicos = values.itens.flatMap((item) =>
      item.cn_servico === null ? [] : [item.cn_servico],
    )
    const [produtos, servicos] = await Promise.all([
      tx.cadProduto.findMany({ where: { cn_produto: { in: idsProdutos } } }),
      tx.cadServico.findMany({ where: { cn_servico: { in: idsServicos } } }),
    ])
    const itens = values.itens.map((item) => {
      const anterior = anteriores.find(
        (linha) =>
          linha.ca_tipo === item.ca_tipo &&
          linha.cn_produto === item.cn_produto &&
          linha.cn_servico === item.cn_servico,
      )
      const origem = itensOrdem.find(
        (linha) => linha.cn_produto === item.cn_produto && linha.cn_servico === item.cn_servico,
      )
      const produto = produtos.find((registro) => registro.cn_produto === item.cn_produto)
      const catalogo =
        produto ?? servicos.find((registro) => registro.cn_servico === item.cn_servico)
      if (!catalogo?.bo_sts_reg && !anterior && !origem)
        throw new ApiError(400, 'Selecione um produto ou serviço ativo.')
      return {
        ...item,
        an_descr: anterior?.an_descr ?? origem?.an_descr ?? catalogo?.an_nome ?? '',
        ca_unidade: anterior?.ca_unidade ?? origem?.ca_unidade ?? produto?.ca_unidade ?? '',
        vl_custo: anterior?.vl_custo ?? origem?.produto?.vl_custo ?? produto?.vl_custo ?? 0,
        vl_total: new Prisma.Decimal(item.qt_quantidade)
          .mul(item.vl_unitario)
          .toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP),
      }
    })

    const { vl_desconto_prod, vl_acrescimo_prod, vl_desconto_serv, vl_acrescimo_serv } = values
    const totalGrupo = (tipo: 'PROD' | 'SERV', desconto: number, acrescimo: number) => {
      const total = itens
        .reduce(
          (soma, item) =>
            item.ca_tipo === tipo ? soma.add(item.vl_total as Prisma.Decimal.Value) : soma,
          new Prisma.Decimal(0),
        )
        .add(acrescimo)
        .sub(desconto)
      if (total.isNegative())
        throw new ApiError(400, 'O desconto excede o valor do grupo de itens.')
      return total
    }
    const vl_total = totalGrupo('PROD', vl_desconto_prod, vl_acrescimo_prod).add(
      totalGrupo('SERV', vl_desconto_serv, vl_acrescimo_serv),
    )
    if (vl_total.mul(100).greaterThan(Number.MAX_SAFE_INTEGER))
      throw new ApiError(400, 'Total da venda excede o limite permitido.')
    const endereco = pessoa.endereco
    return {
      itens,
      data: {
        cn_pessoa: pessoa.cn_pessoa,
        an_cliente: pessoa.an_nome ?? pessoa.an_razao_social ?? '',
        ca_documento: pessoa.ca_cpf ?? pessoa.ca_cnpj ?? '',
        an_email: pessoa.an_email ?? '',
        an_telefone: pessoa.an_telefone ?? '',
        an_endereco: endereco
          ? [
              endereco.an_logradouro,
              endereco.an_numero,
              endereco.an_complemento,
              endereco.an_bairro,
              endereco.an_cidade,
              endereco.estado?.ca_uf,
              endereco.ca_cep,
            ]
              .filter(Boolean)
              .join(', ')
          : '',
        an_obs: values.an_obs,
        vl_desconto_prod,
        vl_acrescimo_prod,
        vl_desconto_serv,
        vl_acrescimo_serv,
        vl_total,
      },
    }
  }

  private async movimentarEstoque(
    tx: Prisma.TransactionClient,
    venda: TProdutoQuantidade[],
    ordem: TProdutoQuantidade[],
    estorno: boolean,
  ) {
    // A O.S. já movimentou o estoque. O faturamento aplica somente a diferença.
    const saldos = new Map<number, Prisma.Decimal>()
    for (const [itens, sinal] of [
      [venda, 1],
      [ordem, -1],
    ] as const) {
      for (const item of itens) {
        if (item.cn_produto == null) continue
        const variacao = new Prisma.Decimal(item.qt_quantidade).mul(estorno ? -sinal : sinal)
        saldos.set(
          item.cn_produto,
          (saldos.get(item.cn_produto) ?? new Prisma.Decimal(0)).add(variacao),
        )
      }
    }
    for (const [cn_produto, quantidade] of [...saldos].sort(([a], [b]) => a - b)) {
      if (quantidade.isZero()) continue
      const { count } = await tx.cadProduto.updateMany({
        where: {
          cn_produto,
          ...(quantidade.isPositive() ? { qt_estoque: { gte: quantidade } } : {}),
        },
        data: { qt_estoque: { decrement: quantidade }, dt_alt: new Date() },
      })
      if (!count) throw new ApiError(409, 'Estoque insuficiente para o produto ' + cn_produto + '.')
    }
  }
}

export type IFaturamentoRepository = Pick<
  FaturamentoRepository,
  | 'view'
  | 'viewResumo'
  | 'viewRelatorio'
  | 'paramRelatorio'
  | 'viewRanking'
  | 'detalhar'
  | 'manutInc'
  | 'manutFaturar'
  | 'manutCancelar'
  | 'manutEstornar'
>
