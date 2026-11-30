import type { CadEndereco, CadPessoa } from '@prisma/client'

export class PessoaModel {
  static paraResposta(
    pessoa: CadPessoa & {
      endereco?: CadEndereco | null
    },
  ) {
    return {
      ca_tipo: pessoa.ca_tipo,
      an_nome: pessoa.an_nome,
      ca_cpf: pessoa.ca_cpf,
      ca_cnpj: pessoa.ca_cnpj,
      an_razao_social: pessoa.an_razao_social,
      an_nome_fantasia: pessoa.an_nome_fantasia,
      an_email: pessoa.an_email,
      an_telefone: pessoa.an_telefone,
      bo_categ_cliente: pessoa.bo_categ_cliente,
      bo_categ_func: pessoa.bo_categ_func,
      an_cargo: pessoa.an_cargo,
      bo_sts_reg: pessoa.bo_sts_reg,
      dt_inc: pessoa.dt_inc,
      dt_alt: pessoa.dt_alt,
      cn_pessoa: pessoa.cn_pessoa.toString(),
      nm_comissao_func: Number(pessoa.nm_comissao_func ?? 0),
      endereco: pessoa.endereco
        ? {
            ca_cep: pessoa.endereco.ca_cep,
            an_logradouro: pessoa.endereco.an_logradouro,
            an_numero: pessoa.endereco.an_numero,
            an_complemento: pessoa.endereco.an_complemento,
            an_bairro: pessoa.endereco.an_bairro,
            an_cidade: pessoa.endereco.an_cidade,
            cn_estado: pessoa.endereco.cn_estado?.toString() ?? null,
          }
        : null,
    }
  }
}
