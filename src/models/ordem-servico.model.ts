import type { CadPessoa, OrdItemOs, OrdOrdemServico, OrdClassificacaoOs } from '@prisma/client'

export class OrdemServicoModel {
  static evidencia({
    cn_evidencia,
    an_nome,
    an_descr,
    ca_mime,
    an_imagem_base64,
  }: {
    cn_evidencia: bigint
    an_nome: string
    an_descr: string
    ca_mime: string
    an_imagem_base64: string
  }) {
    return {
      cn_evidencia: cn_evidencia.toString(),
      an_nome,
      an_descr,
      ca_mime,
      an_imagem_base64,
    }
  }

  static responsavel(
    pessoa: Pick<CadPessoa, 'cn_pessoa' | 'an_nome' | 'an_razao_social' | 'an_cargo'>,
  ) {
    return {
      cn_pessoa: pessoa.cn_pessoa.toString(),
      an_nome: pessoa.an_nome ?? pessoa.an_razao_social ?? '',
      an_cargo: pessoa.an_cargo ?? '',
    }
  }
  static classification(status: OrdClassificacaoOs) {
    return {
      cn_classificacao_os: status.cn_classificacao_os.toString(),
      an_descr: status.an_descr,
      ca_cor: status.ca_cor,
    }
  }

  static item(item: OrdItemOs) {
    return {
      cn_item: item.cn_item.toString(),
      ca_tipo: item.ca_tipo,
      cn_produto: item.cn_produto,
      cn_servico: item.cn_servico,
      an_descr: item.an_descr,
      ca_unidade: item.ca_unidade,
      qt_quantidade: Number(item.qt_quantidade),
      vl_unitario: Number(item.vl_unitario),
      vl_total: Number(item.vl_total),
    }
  }

  static paraResposta(
    ordem: OrdOrdemServico & {
      pessoa: CadPessoa
      itens: OrdItemOs[]
      responsaveis: { pessoa: Parameters<typeof OrdemServicoModel.responsavel>[0] }[]
      venda?: { cn_venda: bigint; ca_status: string } | null
    },
  ) {
    const { pessoa, itens, venda, responsaveis } = ordem
    return {
      nm_numero: ordem.nm_numero,
      ca_status: ordem.ca_status,
      an_motivo_cancelamento: ordem.an_motivo_cancelamento,
      dt_inicio: ordem.dt_inicio,
      dt_entrada: ordem.dt_entrada,
      dt_previsao: ordem.dt_previsao,
      an_responsavel: ordem.an_responsavel,
      an_placa: ordem.an_placa,
      an_marca: ordem.an_marca,
      an_modelo: ordem.an_modelo,
      nm_ano: ordem.nm_ano,
      an_cor: ordem.an_cor,
      qt_quilometragem: ordem.qt_quilometragem,
      an_solicitacao: ordem.an_solicitacao,
      an_obs: ordem.an_obs,
      cn_ordem: ordem.cn_ordem.toString(),
      cn_pessoa: ordem.cn_pessoa.toString(),
      responsaveis: responsaveis.map(({ pessoa }) => OrdemServicoModel.responsavel(pessoa)),
      cn_classificacao_os: ordem.cn_classificacao_os?.toString() ?? null,
      an_cliente: pessoa.an_nome ?? pessoa.an_razao_social ?? '',
      cn_venda: venda?.cn_venda.toString() ?? null,
      bo_pode_reabrir:
        ordem.ca_status === 'FINALIZADO' && (!venda || venda.ca_status === 'CANCELADA'),
      itens: itens.map(OrdemServicoModel.item),
    }
  }
}
