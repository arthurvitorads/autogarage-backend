import type { FatVenda, FatItemVenda } from '@prisma/client'

export class FaturamentoModel {
  static item(item: FatItemVenda) {
    return {
      ca_tipo: item.ca_tipo,
      cn_produto: item.cn_produto,
      cn_servico: item.cn_servico,
      an_descr: item.an_descr,
      qt_quantidade: Number(item.qt_quantidade),
      vl_unitario: Number(item.vl_unitario),
      vl_total: Number(item.vl_total),
    }
  }

  static paraResposta(venda: FatVenda & { itens: FatItemVenda[] }) {
    return {
      nm_ordem: venda.nm_ordem,
      ca_status: venda.ca_status,
      an_cliente: venda.an_cliente,
      ca_documento: venda.ca_documento,
      an_email: venda.an_email,
      an_telefone: venda.an_telefone,
      an_endereco: venda.an_endereco,
      an_obs: venda.an_obs,
      dt_faturamento: venda.dt_faturamento,
      dt_inc: venda.dt_inc,
      cn_venda: venda.cn_venda.toString(),
      cn_pessoa: venda.cn_pessoa.toString(),
      cn_ordem: venda.cn_ordem?.toString() ?? null,
      vl_total: Number(venda.vl_total),
      vl_desconto_prod: Number(venda.vl_desconto_prod),
      vl_acrescimo_prod: Number(venda.vl_acrescimo_prod),
      vl_desconto_serv: Number(venda.vl_desconto_serv),
      vl_acrescimo_serv: Number(venda.vl_acrescimo_serv),
      itens: venda.itens.map(FaturamentoModel.item),
    }
  }
}
