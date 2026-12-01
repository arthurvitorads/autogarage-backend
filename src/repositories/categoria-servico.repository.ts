import { Prisma, type PrismaClient } from '@prisma/client'
import { ApiError } from '../interfaces/error.js'
import type { IManutCategoriaServico } from '../interfaces/categoria-servico.js'

export class CategoriaServicoRepository {
  constructor(private readonly db: PrismaClient) {}

  private readonly campos = { cn_categ_serv: true, an_descr: true }

  view() {
    return this.db.cadCategoriaServico.findMany({
      select: this.campos,
      orderBy: { an_descr: 'asc' },
    })
  }

  manutInc(values: IManutCategoriaServico) {
    return this.db.cadCategoriaServico.create({ data: values, select: this.campos })
  }

  manutAlt(id: number, values: IManutCategoriaServico) {
    return this.db.$transaction(
      async (transaction) => {
        const where = { cn_categ_serv: id }
        const previous = await transaction.cadCategoriaServico.findUnique({ where })
        if (!previous) throw new ApiError(404, 'Cadastro não encontrado.')

        const updatedAt = new Date()
        const record = await transaction.cadCategoriaServico.update({
          where,
          data: { ...values, dt_alt: updatedAt },
          select: this.campos,
        })
        if (previous.an_descr !== record.an_descr) {
          await transaction.cadServico.updateMany({
            where: { an_categoria: previous.an_descr },
            data: { an_categoria: record.an_descr, dt_alt: updatedAt },
          })
        }
        return record
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    )
  }
}
