import type { FastifyRequest } from 'fastify'
import type { FaturamentoService } from '../services/faturamento.service.js'
import { FaturamentoValidator } from '../validators/faturamento.validator.js'
import { PaginationValidator } from '../validators/pagination.validator.js'
import { DataValidator } from '../validators/data.validator.js'
import { ApiError } from '../interfaces/error.js'

export class FaturamentoController {
  constructor(private readonly service: FaturamentoService) {}

  view = (request: FastifyRequest) => {
    const { page, limit, search } = PaginationValidator.parse(request.body)
    return this.service.view(page, limit, search, FaturamentoValidator.relatorio(request.body))
  }

  viewResumo = (request: FastifyRequest) =>
    this.service.viewResumo(FaturamentoValidator.relatorio(request.body))

  viewRelatorio = (request: FastifyRequest) => {
    const { page, limit } = PaginationValidator.parse(request.body)
    const filtros = FaturamentoValidator.relatorio(request.body)
    if (!Object.keys(filtros).length) throw new ApiError(400, 'Informe pelo menos um filtro.')
    return this.service.viewRelatorio(page, limit, filtros)
  }

  paramRelatorio = () => this.service.paramRelatorio()

  viewRanking = (request: FastifyRequest) => {
    const filtros = FaturamentoValidator.ranking(request.body)
    if (!Object.keys(filtros).length) throw new ApiError(400, 'Informe pelo menos um filtro.')
    return this.service.viewRanking(filtros)
  }

  detalhar = (request: FastifyRequest) =>
    this.service.detalhar(DataValidator.id(DataValidator.object(request.body).cn_venda))

  manutInc = (request: FastifyRequest) => {
    if (!request.firebaseUser?.uid) throw new ApiError(401, 'Usuário não autenticado.')
    return this.service.manutInc(
      FaturamentoValidator.manut(request.body),
      request.firebaseUser.uid,
      FaturamentoValidator.chave(request.body),
    )
  }
  manutFaturar = (request: FastifyRequest) =>
    this.service.manutFaturar(this.id(request), FaturamentoValidator.manut(request.body))

  manutCancelar = (request: FastifyRequest) => this.service.manutCancelar(this.id(request))

  manutEstornar = (request: FastifyRequest) => this.service.manutEstornar(this.id(request))

  private id(request: FastifyRequest) {
    return DataValidator.id(DataValidator.object(request.body).cn_venda)
  }
}
