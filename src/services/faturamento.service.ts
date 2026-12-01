import { ApiResponse } from '../http/api-response.js'
import type { IFaturamentoRepository } from '../repositories/faturamento.repository.js'
import type {
  IFiltroRankingVenda,
  IFiltroRelatorioVenda,
  IManutVenda,
} from '../interfaces/faturamento.js'
import { FaturamentoModel } from '../models/faturamento.model.js'
import { ApiError } from '../interfaces/error.js'

export class FaturamentoService {
  constructor(private readonly faturamento: IFaturamentoRepository) {}

  async view(page: number, limit: number, search: string, filtros: IFiltroRelatorioVenda) {
    const { vendas, total } = await this.faturamento.view(page, limit, search, filtros)
    return ApiResponse.page({
      dados: vendas.map(({ cn_venda, vl_total, ...campos }) => ({
        ...campos,
        cn_venda: cn_venda.toString(),
        vl_total: Number(vl_total),
      })),
      pagination: ApiResponse.pagination(page, limit, total),
    })
  }

  viewResumo(filtros: IFiltroRelatorioVenda) {
    return this.faturamento.viewResumo(filtros)
  }

  async viewRelatorio(page: number, limit: number, filtros: IFiltroRelatorioVenda) {
    const { vendas, total } = await this.faturamento.viewRelatorio(page, limit, filtros)
    return ApiResponse.page({
      dados: vendas.map(({ cn_venda, cn_ordem, vl_total, ...venda }) => ({
        ...venda,
        cn_venda: cn_venda.toString(),
        bo_com_ordem: cn_ordem !== null,
        vl_total: Number(vl_total),
      })),
      pagination: ApiResponse.pagination(page, limit, total),
    })
  }

  async paramRelatorio() {
    const clientes = await this.faturamento.paramRelatorio()
    return clientes
      .map(({ cn_pessoa, an_nome, an_razao_social }) => ({
        cn_pessoa: cn_pessoa.toString(),
        an_cliente: an_nome ?? an_razao_social ?? '',
      }))
      .sort((a, b) => a.an_cliente.localeCompare(b.an_cliente, 'pt-BR'))
  }

  viewRanking(filtros: IFiltroRankingVenda) {
    return this.faturamento.viewRanking(filtros)
  }

  async detalhar(id: bigint) {
    const venda = await this.faturamento.detalhar(id)
    if (!venda) throw new ApiError(404, 'Venda não encontrada.')
    return FaturamentoModel.paraResposta(venda)
  }

  async manutInc(values: IManutVenda, uid: string, chave: string) {
    return FaturamentoModel.paraResposta(await this.faturamento.manutInc(values, uid, chave))
  }
  async manutFaturar(id: bigint, values: IManutVenda) {
    return FaturamentoModel.paraResposta(await this.faturamento.manutFaturar(id, values))
  }

  async manutCancelar(id: bigint) {
    await this.faturamento.manutCancelar(id)
    return null
  }

  async manutEstornar(id: bigint) {
    return FaturamentoModel.paraResposta(await this.faturamento.manutEstornar(id))
  }
}
