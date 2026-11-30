import type { PrismaClient } from '@prisma/client'

export class EnderecoRepository {
  constructor(private readonly db: PrismaClient) {}

  domain() {
    return this.db.endEstado.findMany({
      where: { ca_pais: 'BR' },
      select: { cn_estado: true, an_descr: true, ca_uf: true },
      orderBy: { ca_uf: 'asc' },
    })
  }
}
