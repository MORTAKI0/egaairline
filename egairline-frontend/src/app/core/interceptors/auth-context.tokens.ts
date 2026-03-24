import { HttpContextToken } from '@angular/common/http';

export const AUTH_REDIRECT_ON_401 = new HttpContextToken<boolean>(() => true);
