import type { CadServico } from '@prisma/client'

export class ServicoModel {
  static paraResposta(servico: CadServico) {
    return {
      cn_servico: servico.cn_servico,
      an_nome: servico.an_nome,
      an_categoria: servico.an_categoria,
      an_obs: servico.an_obs,
      bo_sts_reg: servico.bo_sts_reg,
      dt_inc: servico.dt_inc,
      dt_alt: servico.dt_alt,
      vl_preco: Number(servico.vl_preco),
    }
  }
}
