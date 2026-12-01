import { Prisma, type PrismaClient } from '@prisma/client'
import { ApiError } from '../interfaces/error.js'
import type { IManutUnidade } from '../interfaces/unidade.js'

export class UnidadeRepository {
  constructor(private readonly db: PrismaClient) {}

  private readonly campos = { cn_unidade: true, an_descr: true, ca_sigla: true, bo_padrao: true }

  view() {
    return this.db.cadUnidade.findMany({ select: this.campos, orderBy: { an_descr: 'asc' } })
  }

  manutInc(values: IManutUnidade) {
    return this.db.$transaction(
      async (transaction) => {
        if (values.bo_padrao) {
          await transaction.cadUnidade.updateMany({
            where: { bo_padrao: true },
            data: { bo_padrao: false, dt_alt: new Date() },
          })
        }
        return transaction.cadUnidade.create({ data: values, select: this.campos })
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    )
  }

  manutAlt(id: number, values: IManutUnidade) {
    return this.db.$transaction(
      async (transaction) => {
        const where = { cn_unidade: id }
        const previous = await transaction.cadUnidade.findUnique({ where })
        if (!previous) throw new ApiError(404, 'Cadastro não encontrado.')

        const updatedAt = new Date()
        if (values.bo_padrao) {
          await transaction.cadUnidade.updateMany({
            where: { bo_padrao: true, cn_unidade: { not: id } },
            data: { bo_padrao: false, dt_alt: updatedAt },
          })
        }
        const record = await transaction.cadUnidade.update({
          where,
          data: { ...values, dt_alt: updatedAt },
          select: this.campos,
        })
        if (previous.ca_sigla !== record.ca_sigla) {
          await transaction.cadProduto.updateMany({
            where: { ca_unidade: previous.ca_sigla },
            data: { ca_unidade: record.ca_sigla, dt_alt: updatedAt },
          })
        }
        return record
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    )
  }
}
