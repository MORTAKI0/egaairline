import { Routes } from '@angular/router';

import { LoginPageComponent } from '../pages/login-page.component';

const authRoutes: Routes = [
  {
    path: '',
    component: LoginPageComponent
  }
];

export default authRoutes;
