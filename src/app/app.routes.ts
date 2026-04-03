import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { LoginPageComponent } from './features/auth/login-page.component';
import { CategoriasPageComponent } from './features/categorias/categorias-page.component';
import { DespesasPageComponent } from './features/despesas/despesas-page.component';
import { ItensPageComponent } from './features/itens/itens-page.component';
import { DashboardLayoutComponent } from './features/layout/dashboard-layout.component';

export const routes: Routes = [
	{
		path: 'login',
		component: LoginPageComponent
	},
	{
		path: '',
		component: DashboardLayoutComponent,
		canActivate: [authGuard],
		children: [
			{
				path: '',
				pathMatch: 'full',
				redirectTo: 'categorias'
			},
			{
				path: 'categorias',
				component: CategoriasPageComponent
			},
			{
				path: 'itens',
				component: ItensPageComponent
			},
			{
				path: 'despesas',
				component: DespesasPageComponent
			}
		]
	},
	{
		path: '**',
		redirectTo: ''
	}
];
