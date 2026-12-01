import { ApiError } from '../interfaces/error.js'
import type {
  IFiltroRankingVenda,
  IFiltroRelatorioVenda,
  IManutVenda,
  TStatusVenda,
} from '../interfaces/faturamento.js'
import { DataValidator as Data } from './data.validator.js'
import { OrdemServicoValidator } from './ordem-servico.validator.js'

export class FaturamentoValidator {
  static manut(body: unknown): IManutVenda {
    const data = Data.object(body)
    if (!Array.isArray(data.itens) || !data.itens.length || data.itens.length > 200)
      throw new ApiError(400, 'Informe entre 1 e 200 itens para a venda.')
    return {
      cn_pessoa: Data.id(data.cn_pessoa),
      cn_ordem: data.cn_ordem == null ? null : Data.id(data.cn_ordem),
      an_obs: Data.text(data.an_obs, 'a observação', false),
      vl_desconto_prod: this.valor(data.vl_desconto_prod),
      vl_acrescimo_prod: this.valor(data.vl_acrescimo_prod),
      vl_desconto_serv: this.valor(data.vl_desconto_serv),
      vl_acrescimo_serv: this.valor(data.vl_acrescimo_serv),
      itens: data.itens.map((entrada) => {
        const item = Data.object(entrada)
        const tipo = item.ca_tipo
        if (tipo !== 'PROD' && tipo !== 'SERV') throw new ApiError(400, 'Tipo de item inválido.')
        return {
          ...OrdemServicoValidator.manutItem({
            ...item,
            ca_tipo: tipo === 'PROD' ? 'PRODUTO' : 'SERVICO',
          }),
          ca_tipo: tipo,
        }
      }),
    }
  }

  static chave(body: unknown) {
    const chave = Data.text(Data.object(body).ca_chave_requisicao, 'a chave da requisição')
    if (!/^[a-f0-9-]{36}$/i.test(chave)) throw new ApiError(400, 'Chave da requisição inválida.')
    return chave
  }

  private static status(status: unknown): TStatusVenda {
    if (status === 'ABERTA' || status === 'CANCELADA' || status === 'FATURADA') return status
    throw new ApiError(400, 'Status da venda inválido.')
  }

  static relatorio(body: unknown): IFiltroRelatorioVenda {
    const data = Data.object(body ?? {})
    const status = Data.filtroLista(data.ca_status).map(this.status)
    const cliente = Data.filtroLista(data.cn_pessoa).map(Data.id)
    const vinculos = [...new Set(Data.filtroLista(data.bo_com_ordem).map(Data.boolean))]
    return {
      ...this.periodo(data),
      ...(status.length ? { status } : {}),
      ...(cliente.length ? { cliente } : {}),
      ...(vinculos.length === 1 ? { comOrdem: vinculos[0] } : {}),
    }
  }

  static ranking(body: unknown): IFiltroRankingVenda {
    const data = Data.object(body ?? {})
    const tipo = [
      ...new Set(
        Data.filtroLista(data.ca_tipo).map((value) => {
          if (value === 'PROD' || value === 'SERV') return value
          throw new ApiError(400, 'Tipo de item inválido.')
        }),
      ),
    ]
    return { ...this.periodo(data), ...(tipo.length === 1 ? { tipo } : {}) }
  }

  private static periodo(data: Record<string, unknown>) {
    const inicio =
      data.inicio == null ? undefined : new Date(Data.text(data.inicio, 'a data inicial'))
    const fim = data.fim == null ? undefined : new Date(Data.text(data.fim, 'a data final'))
    if (
      (inicio && !Number.isFinite(inicio.getTime())) ||
      (fim && !Number.isFinite(fim.getTime())) ||
      (inicio && fim && inicio > fim)
    )
      throw new ApiError(400, 'Período inválido.')
    return { ...(inicio ? { inicio } : {}), ...(fim ? { fim } : {}) }
  }

  private static valor(value: unknown) {
    return Data.decimal(value ?? 0, 'o valor do ajuste', 2, 999999999.99)
  }
}
