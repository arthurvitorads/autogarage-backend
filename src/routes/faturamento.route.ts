import type { ApiRouter } from '../http/api-router.js'
import type { FaturamentoController } from '../controllers/faturamento.controller.js'

export class FaturamentoRoutes {
  constructor(private readonly controller: FaturamentoController) {}

  register(router: ApiRouter) {
    const relatorios = [['RELATORIOS', 2]] as const
    router.post('/relatorios/vendas/view', this.controller.viewRelatorio, relatorios, 200)
    router.post('/relatorios/vendas/param', this.controller.paramRelatorio, relatorios, 200)
    router.post('/relatorios/itensVendidos/view', this.controller.viewRanking, relatorios, 200)
    router.post('/faturamento/vendas/view', this.controller.view, [['FATURAMENTO', 2]], 200)
    router.post(
      '/faturamento/vendas/resumo/view',
      this.controller.viewResumo,
      [['FATURAMENTO', 2]],
      200,
    )
    router.post('/faturamento/vendas/detalhar', this.controller.detalhar, [['FATURAMENTO', 2]], 200)
    const acesso = [['FATURAMENTO', 1]] as const
    router.post('/faturamento/vendas/manut', this.controller.manutInc, acesso)
    router.post('/faturamento/vendas/faturar/manut', this.controller.manutFaturar, acesso, 200)
    router.post('/faturamento/vendas/cancelar/manut', this.controller.manutCancelar, acesso, 200)
    router.post('/faturamento/vendas/estornar/manut', this.controller.manutEstornar, acesso, 200)
  }
}
