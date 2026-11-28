import type { CadServico } from '@prisma/client'

export class ServicoModel {
  static paraResposta(servico: CadServico) {
    return {
      ...servico,
      vl_preco: Number(servico.vl_preco),
    }
  }
}
