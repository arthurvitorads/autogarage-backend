export type TStatusVenda = 'ABERTA' | 'CANCELADA' | 'FATURADA'

export interface IItemVendaEntrada {
  ca_tipo: 'PROD' | 'SERV'
  cn_produto: number | null
  cn_servico: number | null
  qt_quantidade: number
  vl_unitario: number
}

export interface IManutVenda {
  cn_pessoa: bigint
  cn_ordem: bigint | null
  an_obs: string
  vl_desconto_prod: number
  vl_acrescimo_prod: number
  vl_desconto_serv: number
  vl_acrescimo_serv: number
  itens: IItemVendaEntrada[]
}

export interface IFiltroRelatorioVenda {
  inicio?: Date
  fim?: Date
  status?: TStatusVenda[]
  cliente?: bigint[]
  comOrdem?: boolean
}

export interface IFiltroRankingVenda {
  inicio?: Date
  fim?: Date
  tipo?: IItemVendaEntrada['ca_tipo'][]
}
