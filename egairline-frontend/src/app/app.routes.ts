import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { AppShellComponent } from './core/layout/app-shell.component';
import { ProtectedHomePageComponent } from './features/home/pages/protected-home-page.component';
import { PublicHomePageComponent } from './features/home/pages/public-home-page.component';

export const routes: Routes = [
  {
    path: '',
    component: PublicHomePageComponent
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/pages/login-page.component').then((m) => m.LoginPageComponent)
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/pages/register-page.component').then((m) => m.RegisterPageComponent)
  },
  {
    path: 'flights',
    loadChildren: () => import('./features/flights/routes/public-flight.routes')
  },
  {
    path: 'app',
    component: AppShellComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        component: ProtectedHomePageComponent
      },
      {
        path: '',
        loadChildren: () => import('./features/booking/routes/booking.routes')
      },
      {
        path: '',
        loadChildren: () => import('./features/flights/routes/admin-flight.routes')
      }
    ]
  },
  {
    path: '**',
    redirectTo: ''
  }
];
