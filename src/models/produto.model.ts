import type { CadProduto } from '@prisma/client'

export class ProdutoModel {
  static paraResposta(produto: CadProduto) {
    return {
      cn_produto: produto.cn_produto,
      an_nome: produto.an_nome,
      an_referencia: produto.an_referencia,
      an_categoria: produto.an_categoria,
      an_marca: produto.an_marca,
      ca_unidade: produto.ca_unidade,
      an_obs: produto.an_obs,
      bo_sts_reg: produto.bo_sts_reg,
      dt_inc: produto.dt_inc,
      dt_alt: produto.dt_alt,
      vl_custo: Number(produto.vl_custo),
      vl_venda: Number(produto.vl_venda),
      qt_estoque: Number(produto.qt_estoque),
      qt_estoque_min: Number(produto.qt_estoque_min),
    }
  }
}
