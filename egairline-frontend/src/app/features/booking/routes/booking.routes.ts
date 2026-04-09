import { Routes } from '@angular/router';

import { adminGuard } from '../../../core/guards/admin.guard';
import { AdminBookingManagementPageComponent } from '../pages/admin-booking-management-page.component';
import { BookingDetailsPageComponent } from '../pages/booking-details-page.component';
import { BookingListPageComponent } from '../pages/booking-list-page.component';

const bookingRoutes: Routes = [
  {
    path: 'bookings',
    children: [
      {
        path: '',
        component: BookingListPageComponent
      },
      {
        path: ':id',
        component: BookingDetailsPageComponent
      }
    ]
  },
  {
    path: 'admin/bookings',
    canActivate: [adminGuard],
    component: AdminBookingManagementPageComponent
  }
];

export default bookingRoutes;
