import type { AdmPerfil } from '@prisma/client'

export class PerfilModel {
  static paraResposta(perfil: AdmPerfil) {
    return {
      an_descr: perfil.an_descr,
      bo_sts_reg: perfil.bo_sts_reg,
      dt_inc: perfil.dt_inc,
      dt_alt: perfil.dt_alt,
      cn_perfil: perfil.cn_perfil.toString(),
    }
  }

  static paraParam(perfil: { cn_perfil: bigint; an_descr: string }) {
    return {
      id: perfil.cn_perfil.toString(),
      an_descr: perfil.an_descr,
    }
  }
}
