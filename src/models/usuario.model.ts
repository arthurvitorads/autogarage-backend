import type { AdmUsuario, AdmPerfil, AdmPerfilAcesso } from '@prisma/client'
import { moduleAccess } from '../interfaces/access.js'

export class UsuarioModel {
  static paraResposta(user: AdmUsuario & { perfil?: Pick<AdmPerfil, 'an_descr'> | null }) {
    return {
      an_email: user.an_email,
      an_nome: user.an_nome,
      bo_sts_reg: user.bo_sts_reg,
      dt_inc: user.dt_inc,
      dt_alt: user.dt_alt,
      cn_usuario: user.cn_usuario.toString(),
      cn_perfil: user.cn_perfil?.toString(),
      an_perfil: user.perfil?.an_descr ?? null,
    }
  }

  static paraSessao(
    user: AdmUsuario & {
      perfil: (Pick<AdmPerfil, 'an_descr' | 'bo_sts_reg'> & { acessos: AdmPerfilAcesso[] }) | null
    },
  ) {
    return {
      cn_usuario: user.cn_usuario.toString(),
      an_email: user.an_email,
      an_nome: user.an_nome,
      an_perfil: user.perfil?.an_descr,
      cn_perfil: user.cn_perfil?.toString(),
      acessos: moduleAccess(user.perfil?.bo_sts_reg ? user.perfil.acessos : []),
    }
  }
}
