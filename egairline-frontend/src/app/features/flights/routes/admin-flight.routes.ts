import { Routes } from '@angular/router';

import { adminGuard } from '../../../core/guards/admin.guard';
import { AdminFlightCreatePageComponent } from '../pages/admin-flight-create-page.component';
import { AdminFlightEditPageComponent } from '../pages/admin-flight-edit-page.component';
import { AdminFlightManagementPageComponent } from '../pages/admin-flight-management-page.component';

const adminFlightRoutes: Routes = [
  {
    path: 'admin/flights',
    canActivate: [adminGuard],
    children: [
      {
        path: '',
        component: AdminFlightManagementPageComponent
      },
      {
        path: 'new',
        component: AdminFlightCreatePageComponent
      },
      {
        path: ':id/edit',
        component: AdminFlightEditPageComponent
      }
    ]
  }
];

export default adminFlightRoutes;
