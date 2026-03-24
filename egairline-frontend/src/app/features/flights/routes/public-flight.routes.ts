import { Routes } from '@angular/router';

import { FlightCatalogPageComponent } from '../pages/flight-catalog-page.component';
import { FlightDetailsPageComponent } from '../pages/flight-details-page.component';

const publicFlightRoutes: Routes = [
  {
    path: '',
    component: FlightCatalogPageComponent
  },
  {
    path: ':id',
    component: FlightDetailsPageComponent
  }
];

export default publicFlightRoutes;
